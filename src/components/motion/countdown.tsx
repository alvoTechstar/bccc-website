import { useEffect, useState } from "react";
import { summit } from "@/lib/site";

export const SUMMIT_START = new Date("2026-12-07T06:00:00+03:00");
export const SUMMIT_END = new Date("2026-12-13T21:00:00+03:00");

export type SummitStatus = "upcoming" | "live" | "ended";

export function getSummitStatus(now: number = Date.now()): SummitStatus {
  if (now < SUMMIT_START.getTime()) return "upcoming";
  if (now <= SUMMIT_END.getTime()) return "live";
  return "ended";
}

/** @deprecated use SUMMIT_START — kept for backwards compat */
export const SUMMIT_DATE = SUMMIT_START;

export function useCountdown(target: Date = SUMMIT_START) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1_000);
    return () => clearInterval(t);
  }, []);
  const status = getSummitStatus(now);
  // Count down to start when upcoming; count down to close when live.
  const end = status === "live" ? SUMMIT_END.getTime() : target.getTime();
  const diff = Math.max(0, end - now);
  return {
    days: Math.floor(diff / 86_400_000),
    hours: Math.floor((diff / 3_600_000) % 24),
    mins: Math.floor((diff / 60_000) % 60),
    secs: Math.floor((diff / 1_000) % 60),
    live: status === "live",
    status,
    now,
  };
}

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Summit status card — replaces the old always-on countdown.
 * - upcoming: classic countdown to opening day
 * - live: celebratory "Happening now" card (no stuck 00:00:00)
 * - ended: thank-you / recap card
 */
export function SummitCountdown({ compact = false }: { compact?: boolean }) {
  const { days, hours, mins, secs, status } = useCountdown();

  if (status === "live") {
    return (
      <div data-testid="summit-countdown" data-status="live" className="relative overflow-hidden rounded-[1.75rem] border border-red-500/50 bg-gradient-to-br from-red-950/60 via-black/50 to-black/30 backdrop-blur px-5 py-5 sm:px-7 sm:py-6 shadow-2xl">
        <div aria-hidden className="pointer-events-none absolute -top-16 -right-16 h-48 w-48 rounded-full bg-red-600/30 blur-3xl" />
        <p className="flex items-center gap-2.5 text-xs font-black uppercase tracking-[0.3em] text-white">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-500 opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-red-500" />
          </span>
          <span className="rounded-full bg-red-600 px-3 py-1 text-[11px]">Live now</span>
          <span className="text-white/80">{summit.name} {summit.year} is on!</span>
        </p>
        <p className="mt-4 font-serif text-2xl sm:text-3xl font-black text-white leading-tight">
          Seven glorious days — <span className="gold-accent">come prevailing.</span>
        </p>
        <p className="mt-2 text-sm font-medium text-white/70">
          {summit.dates} · {summit.time} daily · {summit.venue}
        </p>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <a
            href="/live"
            data-testid="button-summit-watch-live"
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-red-600 px-6 py-3 text-sm font-black text-white shadow-xl transition-transform hover:scale-105 hover:bg-red-500 sm:w-auto sm:py-2.5"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-white" />
            </span>
            Watch live now
          </a>
          <a
            href="/contact"
            className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/30 px-6 py-3 text-sm font-bold text-white transition-colors hover:border-accent hover:text-accent sm:w-auto sm:py-2.5"
          >
            Join in person
          </a>
        </div>
      </div>
    );
  }

  if (status === "ended") {
    return (
      <div data-testid="summit-countdown" data-status="ended" className="rounded-[1.75rem] border border-accent/35 bg-black/30 backdrop-blur px-5 py-5 sm:px-7 sm:py-6 shadow-2xl">
        <p className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.3em] text-accent mb-3">
          <span className="h-2 w-2 rounded-full bg-accent" />
          {summit.name} {summit.year} — What a week!
        </p>
        <p className="font-serif text-2xl sm:text-3xl font-black text-white leading-tight">
          Thank you for prevailing <span className="gold-accent">with us.</span>
        </p>
        <p className="mt-2 text-sm text-white/70 leading-relaxed">
          Relive the messages, testimonies and worship — full replays are on our YouTube channel and sermons page.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <a
            href="/sermons"
            data-testid="button-summit-watch-replay"
            className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-2.5 text-sm font-black text-primary shadow-xl transition-transform hover:scale-105"
          >
            Watch the replays
          </a>
          <a
            href="/contact"
            className="inline-flex items-center gap-2 rounded-full border border-white/30 px-6 py-2.5 text-sm font-bold text-white transition-colors hover:border-accent hover:text-accent"
          >
            Share your testimony
          </a>
        </div>
      </div>
    );
  }

  const units = [
    { v: String(days), l: "Days" },
    { v: pad(hours), l: "Hours" },
    { v: pad(mins), l: "Minutes" },
    { v: pad(secs), l: "Seconds" },
  ];
  return (
    <div data-testid="summit-countdown" data-status="upcoming" className="rounded-[1.75rem] border border-accent/35 bg-black/30 backdrop-blur px-5 py-5 sm:px-7 sm:py-6 shadow-2xl">
      <p className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.3em] text-accent mb-4">
        <span className="h-2 w-2 rounded-full bg-accent animate-pulse-soft" />
        Countdown to {summit.name} {summit.year}
      </p>
      <div className={`flex gap-2.5 ${compact ? "" : "sm:gap-4"}`}>
        {units.map((u) => (
          <div
            key={u.l}
            className={`flex-1 rounded-2xl border border-accent/25 bg-primary/80 text-center shadow-lg ${
              compact ? "px-2 py-3" : "px-2 py-4 sm:px-4 sm:py-5"
            }`}
          >
            <p className={`font-serif font-black gold-accent tabular-nums leading-none ${compact ? "text-2xl sm:text-3xl" : "text-3xl sm:text-5xl"}`}>
              {u.v}
            </p>
            <p className="mt-2 text-[10px] sm:text-[11px] font-black uppercase tracking-[0.24em] text-white/70">{u.l}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
