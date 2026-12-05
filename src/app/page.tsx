
"use client";

import { useEffect, useState } from "react";

const TARGET = 1_000_000;
const STARTING_STREAMS = 980_016;

const PHOTO =
  "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR4c9DQhDL0cAMvBbDGiDY1UniHb4j1AFi14WrqHgc6sw&s=10";

export default function Home() {
  const [streams, setStreams] = useState<number>(STARTING_STREAMS);
  const [status, setStatus] = useState("AWAITING SOUNDCLOUD CONNECTION");

  useEffect(() => {
    async function getStreams() {
      try {
        const response = await fetch("/api/streams", {
          cache: "no-store",
        });

        if (!response.ok) throw new Error("Stream endpoint unavailable");

        const data = await response.json();

        if (typeof data.streams === "number") {
          setStreams(data.streams);
          setStatus("LIVE STREAM COUNT");
        }
      } catch {
        setStatus("AWAITING SOUNDCLOUD CONNECTION");
      }
    }

    getStreams();
    const interval = setInterval(getStreams, 60_000);

    return () => clearInterval(interval);
  }, []);

  const progress = Math.min((streams / TARGET) * 100, 100);
  const remaining = Math.max(TARGET - streams, 0);

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#080707] text-[#f2eeee]">
      <div className="pointer-events-none absolute inset-0 opacity-[0.06] bg-[radial-gradient(#ffffff_0.6px,transparent_0.6px)] [background-size:5px_5px]" />

      <div className="pointer-events-none absolute left-1/2 top-[-260px] h-[600px] w-[900px] -translate-x-1/2 rounded-full bg-red-950/30 blur-[150px]" />

      <div className="relative mx-auto flex min-h-screen max-w-6xl flex-col px-6 py-8 sm:px-10">
        <header className="flex items-center justify-between border-b border-white/10 pb-6">
          <a
            href="https://soundcloud.com/twinnjrr"
            target="_blank"
            rel="noreferrer"
            className="text-lg font-black tracking-[0.2em]"
          >
            TWINNJRR<span className="text-red-600">!</span>
          </a>

          <a
            href="https://www.instagram.com/fcktwinjrr/"
            target="_blank"
            rel="noreferrer"
            className="text-[10px] tracking-[0.2em] text-zinc-400 transition hover:text-red-500"
          >
            INSTAGRAM ↗
          </a>
        </header>

        <section className="flex flex-1 flex-col items-center justify-center py-20 text-center">
          <div className="mb-10 flex items-center gap-3 text-[10px] font-semibold tracking-[0.3em] text-red-500">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-red-600" />
            {status}
          </div>

          <p className="mb-6 text-xs tracking-[0.5em] text-zinc-500">
            THE ROAD TO
          </p>

          <h1 className="text-[clamp(3.8rem,14vw,10rem)] font-black leading-[0.85] tracking-[-0.09em]">
            1,000,000
          </h1>

          <p className="mt-8 text-xs tracking-[0.4em] text-zinc-400 sm:text-sm">
            SOUNDCLOUD STREAMS
          </p>

          <div className="mt-20 w-full max-w-2xl">
            <div className="mb-5 flex items-end justify-between gap-4 text-left">
              <div>
                <p className="text-[10px] tracking-[0.3em] text-zinc-500">
                  ALL-TIME PLAYS
                </p>
                <p className="mt-3 text-4xl font-bold tabular-nums sm:text-6xl">
                  {streams.toLocaleString("en-US")}
                </p>
              </div>

              <p className="pb-2 text-sm font-semibold text-red-500">
                {progress.toFixed(3)}%
              </p>
            </div>

            <div className="h-[4px] w-full overflow-hidden bg-white/10">
              <div
                className="h-full bg-red-700 transition-all duration-1000"
                style={{ width: `${progress}%` }}
              />
            </div>

            <div className="mt-4 flex justify-between text-[10px] tracking-[0.2em] text-zinc-600">
              <span>0</span>
              <span>1,000,000</span>
            </div>
          </div>

          <div className="mt-16 grid w-full max-w-2xl grid-cols-2 gap-4">
            <div className="border border-white/10 bg-white/[0.02] p-6 text-left">
              <p className="text-[10px] tracking-[0.25em] text-zinc-500">
                STREAMS TO GO
              </p>
              <p className="mt-3 text-3xl font-bold tabular-nums">
                {remaining.toLocaleString("en-US")}
              </p>
            </div>

            <div className="border border-white/10 bg-white/[0.02] p-6 text-left">
              <p className="text-[10px] tracking-[0.25em] text-zinc-500">
                THE GOAL
              </p>
              <p className="mt-3 text-3xl font-bold">1 MILLION</p>
            </div>
          </div>

          <a
            href="https://soundcloud.com/twinnjrr"
            target="_blank"
            rel="noreferrer"
            className="mt-14 border border-red-900/70 px-8 py-4 text-[10px] font-bold tracking-[0.3em] transition hover:bg-red-950/40"
          >
            LISTEN ON SOUNDCLOUD ↗
          </a>
        </section>

        <section className="border-t border-white/10 py-20">
          <div className="mx-auto max-w-3xl">
            <div className="mb-12 text-center">
              <p className="text-[10px] tracking-[0.45em] text-red-600">
                A MOMENT WE'RE BUILDING TOGETHER
              </p>
              <h2 className="mt-5 text-3xl font-black tracking-[-0.04em] sm:text-5xl">
                TO EVERYONE WHO GOT ME HERE.
              </h2>
            </div>

            <div className="mb-12 overflow-hidden border border-white/10">
              <img
                src={PHOTO}
                alt="twinnjrr!"
                className="max-h-[650px] w-full object-cover object-center grayscale"
                loading="lazy"
              />
            </div>

            <div className="space-y-6 text-sm leading-8 text-zinc-400 sm:text-base sm:leading-9">
              <p>
                I honestly don't even know where to begin. The fact that we're
                getting this close to one million plays is something I don't
                take lightly. When I first started putting music out, I had no
                idea where any of this would take me. I was just creating,
                experimenting, figuring myself out, and hoping that somewhere
                out there somebody would connect with what I was making.
              </p>

              <p>
                Every single listen has helped get me closer to this moment.
                Whether you've been listening since the beginning, found me
                through one song, came across a repost, or just recently
                discovered my music, I appreciate you being here. Every
                stream, repost, comment, message, recommendation, and bit of
                support means more than you probably realize.
              </p>

              <p>
                I know a number on a screen might not mean much to everybody,
                but to me it represents all the time, work, late nights,
                memories, ideas, and people that have become part of this
                journey. Music has given me a way to express things I couldn't
                always put into words, and knowing that people are actually
                listening makes everything worth continuing.
              </p>

              <p>
                I don't want this to be the end goal. I want this to be one of
                the first of many milestones. There's so much more music I
                want to share, so many things I want to accomplish, and so
                many places I want to take this. If you've supported me in any
                way, just know you're part of something that's still being
                built.
              </p>

              <p>
                And when we finally reach one million plays, we're celebrating
                together. I'm doing a special one-million-stream livestream
                to celebrate the milestone with everybody who's been part of
                getting us here. I want to be able to share that moment with
                the people who helped make it happen.
              </p>

              <p>
                Seriously, thank you for listening. Thank you for believing
                in me, showing love, and giving my music a chance. Whether
                you've been here for years or five minutes, you're appreciated.
                I wouldn't be approaching this milestone without you.
              </p>

              <p className="pt-4 font-bold text-white">
                ONE MILLION IS THE GOAL. THIS IS ONLY THE BEGINNING.
              </p>
            </div>

            <div className="mt-12 border-l-2 border-red-700 pl-6">
              <p className="text-2xl font-black tracking-tight text-white">
                I LOVE Y'ALL.
              </p>
              <p className="mt-2 text-sm tracking-[0.2em] text-red-600">
                — TWINNJRR!
              </p>
            </div>

            <div className="mt-16 border border-red-900/60 bg-red-950/10 px-6 py-10 text-center sm:px-12">
              <p className="text-[10px] font-bold tracking-[0.4em] text-red-500">
                WHEN WE HIT 1,000,000
              </p>

              <h3 className="mt-5 text-3xl font-black tracking-[-0.04em] sm:text-5xl">
                ONE MILLION STREAMS.
                <br />
                ONE SPECIAL LIVESTREAM.
              </h3>

              <p className="mx-auto mt-5 max-w-lg text-sm leading-7 text-zinc-400">
                We're celebrating this milestone together. Join me for a
                special livestream when we reach one million SoundCloud plays.
                More details will be announced on my Instagram.
              </p>

              <a
                href="https://www.instagram.com/fcktwinjrr/"
                target="_blank"
                rel="noreferrer"
                className="mt-8 inline-block border border-red-700 px-8 py-4 text-[10px] font-bold tracking-[0.3em] transition hover:bg-red-900/30"
              >
                FOLLOW @FCKTWINJRR ↗
              </a>
            </div>
          </div>
        </section>

        <footer className="flex flex-col items-center justify-between gap-3 border-t border-white/10 py-6 text-[9px] tracking-[0.25em] text-zinc-600 sm:flex-row">
          <span>TWINNJRR! — THE ROAD TO ONE MILLION</span>
          <a
            href="https://www.instagram.com/fcktwinjrr/"
            target="_blank"
            rel="noreferrer"
            className="transition hover:text-red-500"
          >
            INSTAGRAM ↗
          </a>
        </footer>
      </div>
    </main>
  );
}
