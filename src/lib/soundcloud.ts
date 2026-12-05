
type SoundCloudTokens = {
  access_token: string;
  refresh_token: string;
  expires_at: number;
  scope?: string;
};

const REDIS_URL = process.env.KV_REST_API_URL!;
const REDIS_TOKEN = process.env.KV_REST_API_TOKEN!;

async function redisCommand(command: string[]) {
  const response = await fetch(REDIS_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${REDIS_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(command),
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Database request failed.");
  }

  const result = await response.json();

  if (result.error) {
    throw new Error("Database command failed.");
  }

  return result.result;
}

export async function getSoundCloudAccessToken(): Promise<string> {
  if (!REDIS_URL || !REDIS_TOKEN) {
    throw new Error("Database environment variables are missing.");
  }

  const saved = await redisCommand(["GET", "soundcloud:tokens"]);

  if (!saved) {
    throw new Error("SoundCloud is not connected yet.");
  }

  const tokens: SoundCloudTokens =
    typeof saved === "string" ? JSON.parse(saved) : saved;

  // Reuse the current token while it is still valid
  if (tokens.expires_at > Date.now() + 5 * 60 * 1000) {
    return tokens.access_token;
  }

  const clientId = process.env.SOUNDCLOUD_CLIENT_ID;
  const clientSecret = process.env.SOUNDCLOUD_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error("SoundCloud credentials are missing.");
  }

  // Refresh tokens are single-use, so save the replacement immediately
  const refreshResponse = await fetch(
    "https://secure.soundcloud.com/oauth/token",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Accept: "application/json",
      },
      body: new URLSearchParams({
        grant_type: "refresh_token",
        client_id: clientId,
        client_secret: clientSecret,
        refresh_token: tokens.refresh_token,
      }),
      cache: "no-store",
    }
  );

  if (!refreshResponse.ok) {
    throw new Error("SoundCloud token refresh failed. Reconnect required.");
  }

  const refreshed = await refreshResponse.json();

  if (!refreshed.access_token || !refreshed.refresh_token) {
    throw new Error("SoundCloud returned incomplete refresh credentials.");
  }

  const updatedTokens: SoundCloudTokens = {
    access_token: refreshed.access_token,
    refresh_token: refreshed.refresh_token,
    expires_at: Date.now() + refreshed.expires_in * 1000,
    scope: refreshed.scope,
  };

  await redisCommand([
    "SET",
    "soundcloud:tokens",
    JSON.stringify(updatedTokens),
  ]);

  return updatedTokens.access_token;
}
