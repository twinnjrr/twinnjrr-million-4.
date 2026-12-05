
import { NextRequest, NextResponse } from "next/server";

const REDIRECT_URI =
  "https://twinnjrr-million.vercel.app/api/soundcloud/callback";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);

  const code = searchParams.get("code");
  const returnedState = searchParams.get("state");
  const error = searchParams.get("error");

  const savedState = request.cookies.get("sc_oauth_state")?.value;
  const verifier = request.cookies.get("sc_code_verifier")?.value;

  if (error) {
    return NextResponse.json(
      { error: "SoundCloud authorization was denied." },
      { status: 400 }
    );
  }

  if (
    !code ||
    !returnedState ||
    !savedState ||
    returnedState !== savedState ||
    !verifier
  ) {
    return NextResponse.json(
      { error: "Invalid or expired authorization request." },
      { status: 400 }
    );
  }

  const clientId = process.env.SOUNDCLOUD_CLIENT_ID;
  const clientSecret = process.env.SOUNDCLOUD_CLIENT_SECRET;
  const redisUrl = process.env.KV_REST_API_URL;
  const redisToken = process.env.KV_REST_API_TOKEN;

  if (!clientId || !clientSecret || !redisUrl || !redisToken) {
    return NextResponse.json(
      { error: "Required server configuration is missing." },
      { status: 500 }
    );
  }

  try {
    // Exchange authorization code for SoundCloud tokens
    const tokenResponse = await fetch(
      "https://secure.soundcloud.com/oauth/token",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Accept: "application/json",
        },
        body: new URLSearchParams({
          grant_type: "authorization_code",
          client_id: clientId,
          client_secret: clientSecret,
          redirect_uri: REDIRECT_URI,
          code_verifier: verifier,
          code,
        }),
        cache: "no-store",
      }
    );

    if (!tokenResponse.ok) {
      return NextResponse.json(
        { error: "SoundCloud token exchange failed." },
        { status: 502 }
      );
    }

    const tokens = await tokenResponse.json();

    if (!tokens.access_token || !tokens.refresh_token) {
      return NextResponse.json(
        { error: "SoundCloud did not return valid tokens." },
        { status: 502 }
      );
    }

    // Save tokens securely in Upstash Redis
    const tokenData = {
      access_token: tokens.access_token,
      refresh_token: tokens.refresh_token,
      expires_at: Date.now() + tokens.expires_in * 1000,
      scope: tokens.scope,
    };

    const redisResponse = await fetch(redisUrl, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${redisToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify([
        "SET",
        "soundcloud:tokens",
        JSON.stringify(tokenData),
      ]),
      cache: "no-store",
    });

    if (!redisResponse.ok) {
      throw new Error("Database save failed.");
    }

    const redisResult = await redisResponse.json();

    if (redisResult.error) {
      throw new Error("Database save failed.");
    }

    const response = NextResponse.redirect(
      new URL("/?soundcloud=connected", request.url)
    );

    response.cookies.set("sc_oauth_state", "", {
      path: "/api/soundcloud/callback",
      maxAge: 0,
    });

    response.cookies.set("sc_code_verifier", "", {
      path: "/api/soundcloud/callback",
      maxAge: 0,
    });

    return response;
  } catch {
    return NextResponse.json(
      { error: "Could not securely save SoundCloud authorization." },
      { status: 500 }
    );
  }
}
