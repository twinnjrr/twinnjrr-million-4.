
import { randomBytes, createHash } from "crypto";
import { NextResponse } from "next/server";

const REDIRECT_URI =
  "https://twinnjrr-million.vercel.app/api/soundcloud/callback";

export async function GET() {
  const clientId = process.env.SOUNDCLOUD_CLIENT_ID;

  if (!clientId) {
    return NextResponse.json(
      { error: "SoundCloud Client ID is missing." },
      { status: 500 }
    );
  }

  // Generate secure OAuth state and PKCE verifier
  const state = randomBytes(32).toString("hex");
  const verifier = randomBytes(32).toString("base64url");

  const challenge = createHash("sha256")
    .update(verifier)
    .digest("base64url");

  // Build SoundCloud authorization URL
  const authUrl = new URL(
    "https://secure.soundcloud.com/authorize"
  );

  authUrl.searchParams.set("client_id", clientId);
  authUrl.searchParams.set("redirect_uri", REDIRECT_URI);
  authUrl.searchParams.set("response_type", "code");
  authUrl.searchParams.set("code_challenge", challenge);
  authUrl.searchParams.set("code_challenge_method", "S256");
  authUrl.searchParams.set("state", state);

  const response = NextResponse.redirect(authUrl);

  // Store temporary security values in protected cookies
  const cookieOptions = {
    httpOnly: true,
    secure: true,
    sameSite: "lax" as const,
    path: "/api/soundcloud/callback",
    maxAge: 600,
  };

  response.cookies.set("sc_oauth_state", state, cookieOptions);
  response.cookies.set("sc_code_verifier", verifier, cookieOptions);

  return response;
}
