import { CalendarDays, Clock, ExternalLink, Play, Radio } from "lucide-react";
import { getSummitStatus } from "@/components/motion/countdown";
import {
  useLiveBroadcast,
  youtubeChannelLiveUrl,
} from "@/lib/youtube-live";
import { site, summit, youtubePlaylistEmbed } from "@/lib/site";

/**
 * Watch-live player — works with NO YouTube API key.
 * When a broadcast is confirmed live we embed that video; otherwise we
 * embed the channel uploads playlist (always playable) so visitors never
 * see a broken "video unavailable" frame. Exact LIVE detection upgrades
 * automatically when the Data API key is configured.
 */
export function WatchLiveCard({
  testId = "card-watch-live",
  compact = false,
}: {
  testId?: string;
  compact?: boolean;
}) {
  const { isLive, title, embedUrl, watchUrl, isConfigured } = useLiveBroadcast();
  const summitStatus = getSummitStatus();

  // Only claim LIVE when YouTube confirms an actual live broadcast.
  // The `live_stream?channel=` embed shows "This video is unavailable"
  // when the channel is offline, so when nothing is live we fall back
  // to the uploads playlist (always playable) instead of a broken frame.
  const showLiveBadge = isLive;
  const src = isLive && embedUrl ? embedUrl : youtubePlaylistEmbed;
  const outUrl = watchUrl ?? youtubeChannelLiveUrl;
  const heading = isLive && title
    ? title
    : summitStatus === "live"
      ? `${summit.name} ${summit.year} — happening now`
      : "Join us live online";
  const sub = isLive
    ? "Streaming live now — right here on our website"
    : summitStatus === "live"
      ? `We're live daily ${summit.time} — between sessions the latest replays play below, and the live stream appears here automatically`
      : isConfigured
        ? "Sundays 7:45 AM & 9:00 AM · Summit 9:00 AM – 9:00 PM — the player goes live automatically"
        : "Sundays 7:45 AM & 9:00 AM · Summit 9:00 AM – 9:00 PM — the player goes live automatically when we stream";

  return (
    <div
      data-testid={testId}
      className="relative overflow-hidden rounded-[1.75rem] border border-red-500/40 bg-black/40 shadow-2xl backdrop-blur"
    >
      <div className={`relative aspect-video w-full bg-black ${compact ? "" : ""}`}>
        <iframe
          key={src}
          src={src}
          title={heading}
          className="h-full w-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          data-testid="video-live-player"
        />
        {showLiveBadge && (
          <span
            className="absolute left-4 top-4 z-10 inline-flex items-center gap-2 rounded-full bg-red-600 px-4 py-1.5 text-xs font-black uppercase tracking-[0.2em] text-white shadow-xl"
            data-testid="badge-live-now"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-white" />
            </span>
            Live now
          </span>
        )}
      </div>
      <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="min-w-0">
          <p className="flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.25em] text-red-400">
            <Radio size={13} />
            {isLive
              ? "Live event"
              : summitStatus === "live"
                ? `${summit.name} · Between sessions`
                : "Live event"}
          </p>
          <h3 className="mt-1 truncate font-serif text-xl font-bold text-white">{heading}</h3>
          <p className="mt-0.5 text-sm text-white/60">{sub}</p>
          {!isLive && (
            <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold text-white/50">
              <span className="inline-flex items-center gap-1.5"><CalendarDays size={13} className="text-accent" /> {summitStatus === "live" ? summit.dates : site.services[1].label}</span>
              <span className="inline-flex items-center gap-1.5"><Clock size={13} className="text-accent" /> {summitStatus === "live" ? `${summit.time} daily` : site.services[1].time}</span>
            </p>
          )}
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <a
            href={outUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-red-600 px-5 py-2.5 text-sm font-black text-white shadow-lg transition-transform hover:scale-105 hover:bg-red-500"
            data-testid="button-watch-live-youtube"
          >
            <Play size={15} className="fill-current" /> {isLive ? "Watch live" : "Watch replays"}
          </a>
          <a
            href={outUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/25 px-5 py-2.5 text-sm font-bold text-white/85 transition-colors hover:border-white/60 hover:text-white"
          >
            Open YouTube <ExternalLink size={14} />
          </a>
        </div>
      </div>
    </div>
  );
}
