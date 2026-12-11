import { Link } from "wouter";
import { Play, Radio } from "lucide-react";
import { getSummitStatus } from "@/components/motion/countdown";
import { useLiveBroadcast } from "@/lib/youtube-live";
import { summit } from "@/lib/site";

/**
 * Site-wide "we are live" notice.
 * Shows ONLY while YouTube confirms a live broadcast on the channel
 * (needs VITE_YOUTUBE_API_KEY). Renders nothing otherwise — no
 * date-based guessing, so a quiet week never shows a "join live" bar.
 */
export default function LiveBanner() {
  const { isLive, title } = useLiveBroadcast();
  const summitStatus = getSummitStatus();
  if (!isLive) return null;
  const summitOn = summitStatus === "live";

  return (
    <div
      // Hidden on phones — the hero's Watch Online button covers live entry
      // there, so small screens don't stack three bars above the nav.
      className="hidden bg-red-600 text-white sm:block"
      data-testid="banner-live-now"
    >
      <div className="container mx-auto flex flex-wrap items-center justify-center gap-x-4 gap-y-2 px-4 py-2.5 text-center">
        <span className="inline-flex items-center gap-2 text-sm font-black uppercase tracking-[0.18em]">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-white" />
          </span>
          <Radio size={15} />
          {summitOn ? <>{summit.name} {summit.year} is on — {title ?? "join live"}</> : <>Live now{title ? ` — ${title}` : ""}</>}
        </span>
        <Link href="/live">
          <span
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-sm font-bold text-red-700 transition-transform hover:scale-105"
            data-testid="button-banner-watch-live"
          >
            <Play size={14} className="fill-current" /> Watch live here
          </span>
        </Link>
      </div>
    </div>
  );
}
