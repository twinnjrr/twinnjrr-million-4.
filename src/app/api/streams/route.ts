
import { NextResponse } from "next/server";
import { getSoundCloudAccessToken } from "@/lib/soundcloud";

type SoundCloudTrack = {
  playback_count?: number;
  title?: string;
};

type SoundCloudPage = {
  collection: SoundCloudTrack[];
  next_href?: string;
};

async function redisCommand(command: string[]) {
  const url = process.env.KV_REST_API_URL!;
  const token = process.env.KV_REST_API_TOKEN!;

  const response = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(command),
    cache: "no-store",
  });

  if (!response.ok) throw new Error("Database request failed.");

  const result = await response.json();
  if (result.error) throw new Error("Database command failed.");

  return result.result;
}

export async function GET() {
  try {
    // Reuse a recent total to avoid unnecessary API requests
    const cached = await redisCommand(["GET", "soundcloud:streams:cache"]);

    if (cached) {
      const data = typeof cached === "string" ? JSON.parse(cached) : cached;

      if (Date.now() - data.updatedAt < 60_000) {
        return NextResponse.json(data);
      }
    }

    const accessToken = await getSoundCloudAccessToken();

    let nextUrl: string | null =
      "https://api.soundcloud.com/me/tracks?linked_partitioning=true&limit=200";

    let totalStreams = 0;
    let trackCount = 0;
    let pages = 0;
    let hasPlaybackCounts = false;

    // Follow SoundCloud's pagination links
    while (nextUrl && pages < 100) {
      const url = new URL(nextUrl);

      if (url.hostname !== "api.soundcloud.com") {
        throw new Error("Unexpected SoundCloud pagination URL.");
      }

      const response = await fetch(url.toString(), {
        headers: {
          Accept: "application/json; charset=utf-8",
          Authorization: `OAuth ${accessToken}`,
        },
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error(`SoundCloud API returned ${response.status}.`);
      }

      const page: SoundCloudPage = await response.json();

      if (!Array.isArray(page.collection)) {
        throw new Error("Unexpected SoundCloud track response.");
      }

      for (const track of page.collection) {
        if (typeof track.playback_count === "number") {
          hasPlaybackCounts = true;
          totalStreams += track.playback_count;
        }

        trackCount++;
      }

      nextUrl = page.next_href ?? null;
      pages++;
    }

    if (nextUrl) {
      throw new Error("Catalog exceeds the current pagination limit.");
    }

    if (trackCount > 0 && !hasPlaybackCounts) {
      throw new Error("SoundCloud did not return playback counts.");
    }

    const historicalStreams = Number(
  process.env.SOUNDCLOUD_HISTORICAL_PLAYS ?? "0"
);

const combinedStreams = totalStreams + historicalStreams;

const result = {
  streams: combinedStreams,
  totalStreams: combinedStreams,
  activeTrackStreams: totalStreams,
  historicalStreams,
  trackCount,
  updatedAt: Date.now(),
};

    await redisCommand([
      "SET",
      "soundcloud:streams:cache",
      JSON.stringify(result),
      "EX",
      "60",
    ]);

    return NextResponse.json(result);
  } catch (error) {
    console.error("SoundCloud streams error:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Could not retrieve SoundCloud streams.",
      },
      { status: 502 }
    );
  }
}
