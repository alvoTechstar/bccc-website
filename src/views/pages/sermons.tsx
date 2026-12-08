import { useEffect, useMemo, useState } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowRight, Play, Radio, Search, Youtube } from "lucide-react";
import { PageHero } from "@/components/motion/page-hero";
import { Reveal, SectionHeading } from "@/components/motion/reveal";
import { staggerContainer, staggerDir } from "@/lib/animations";
import {
  sermonVideos,
  youtubeChannelId,
  youtubeChannelUrl,
  youtubePlaylistEmbed,
} from "@/lib/site";
import { useLiveBroadcast } from "@/lib/youtube-live";

type FeedVideo = { id: string; title: string; thumb: string; date: string };

function idFromLink(link: string): string {
  const m = link.match(/[?&]v=([^&#]+)/);
  return m ? m[1] : "";
}

/** Ruach-style series: message grouping derived from the title ("Series: Title"). */
function seriesOf(title: string): string {
  const parts = title.split(/[:|–—]/);
  if (parts.length > 1 && parts[0].trim().length >= 3 && parts[0].trim().length <= 48) {
    return parts[0].trim();
  }
  const dash = title.split(" - ");
  if (dash.length > 1 && dash[0].trim().length >= 3 && dash[0].trim().length <= 48) {
    return dash[0].trim();
  }
  return "Kingdom Messages";
}

export default function Sermons() {
  const [active, setActive] = useState(sermonVideos[0]?.id ?? "");
  const [feed, setFeed] = useState<FeedVideo[]>([]);
  const [feedLoading, setFeedLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [series, setSeries] = useState("All");

  // Latest uploads straight from the channel feed (thumbnails included).
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const rss = encodeURIComponent(
          `https://www.youtube.com/feeds/videos.xml?channel_id=${youtubeChannelId}`
        );
        const res = await fetch(`https://api.rss2json.com/v1/api.json?rss_url=${rss}&count=12`);
        if (!res.ok) throw new Error("feed failed");
        const data = await res.json();
        const items: FeedVideo[] = (data.items ?? [])
          .map((it: { link: string; title: string; thumbnail?: string; pubDate?: string }) => {
            const id = idFromLink(it.link ?? "");
            return id
              ? {
                  id,
                  title: it.title ?? "Sermon",
                  thumb: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
                  date: it.pubDate ?? "",
                }
              : null;
          })
          .filter(Boolean) as FeedVideo[];
        if (!cancelled) setFeed(items.slice(0, 12));
      } catch {
        if (!cancelled) setFeed([]);
      } finally {
        if (!cancelled) setFeedLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // /sermons is the on-demand ARCHIVE — /live is the live event.
  // Only surface the live stream here as a slim banner sending people to /live.
  const { isLive, title: liveTitle } = useLiveBroadcast();
  const curated = sermonVideos.find((v) => v.id === active);
  const picked = feed.find((v) => v.id === active);

  const seriesList = useMemo(() => {
    const set = new Map<string, number>();
    feed.forEach((v) => set.set(seriesOf(v.title), (set.get(seriesOf(v.title)) ?? 0) + 1));
    return [...set.entries()].sort((a, b) => b[1] - a[1]);
  }, [feed]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return feed.filter((v) => {
      if (series !== "All" && seriesOf(v.title) !== series) return false;
      if (q && !v.title.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [feed, query, series]);

  const grouped = useMemo(() => {
    const map = new Map<string, FeedVideo[]>();
    filtered.forEach((v) => {
      const s = seriesOf(v.title);
      if (!map.has(s)) map.set(s, []);
      map.get(s)!.push(v);
    });
    return [...map.entries()];
  }, [filtered]);

  const featured = feed[0];
  const topTitle = curated?.title ?? picked?.title ?? featured?.title ?? "Latest from our channel";
  const topSub =
    curated?.preacher ?? (picked || featured ? "From our YouTube channel" : "Auto-updated — newest uploads play first");
  const topSrc = active
    ? `https://www.youtube.com/embed/${active}?rel=0`
    : youtubePlaylistEmbed;

  const choose = (id: string) => {
    setActive(id);
    document
      .querySelector('[data-testid="video-featured-player"]')
      ?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const fmtDate = (d: string) => {
    if (!d) return "";
    try {
      return new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    } catch {
      return "";
    }
  };

  return (
    <div>
      <PageHero
        title={<>Watch <span className="gold-accent">Sermons</span></>}
        description="Sunday messages from Beautiful Courts Christian Church — on-demand, to watch any time. For the live service, head to Church Online."
      />

      {/* Live redirect — keeps /sermons (archive) and /live (event) clearly separate */}
      {isLive && (
        <div className="bg-red-600 text-white">
          <div className="container mx-auto flex flex-wrap items-center justify-center gap-x-4 gap-y-2 px-4 py-2.5 text-center">
            <span className="inline-flex items-center gap-2 text-sm font-black uppercase tracking-[0.18em]">
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-white" />
              </span>
              <Radio size={15} />
              Live now{liveTitle ? ` — ${liveTitle}` : ""}
            </span>
            <Link href="/live">
              <span
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-sm font-bold text-red-700 transition-transform hover:scale-105"
                data-testid="button-sermons-go-live"
              >
                <Play size={14} className="fill-current" /> Join Church Online
              </span>
            </Link>
          </div>
        </div>
      )}

      {/* Featured message — Ruach-style hero */}
      <section className="py-14 bg-primary relative overflow-hidden african-pattern">
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="animate-blob absolute -top-20 right-1/4 h-72 w-72 rounded-full bg-accent/20 blur-3xl" />
        </div>
        <div className="relative container mx-auto px-4 max-w-5xl">
          <Reveal from="scale">
            <div className="relative overflow-hidden rounded-3xl shadow-2xl ring-1 ring-white/20">
              <div className="aspect-video w-full bg-black">
                <iframe
                  key={topSrc}
                  src={topSrc}
                  title={topTitle}
                  className="h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  data-testid="video-featured-player"
                />
              </div>
            </div>
          </Reveal>
          <div className="mt-5 flex flex-col sm:flex-row sm:items-end gap-3 justify-between">
            <div>
              {featured && (
                <p className="text-[11px] font-black uppercase tracking-[0.25em] text-accent">
                  {seriesOf(featured.title)} · {fmtDate(featured.date)}
                </p>
              )}
              <h2 className="mt-1 font-serif text-2xl lg:text-3xl font-bold text-white" data-testid="text-featured-sermon-title">
                {topTitle}
              </h2>
              <p className="text-accent font-semibold mt-1">{topSub}</p>
            </div>
            <div className="flex shrink-0 gap-2.5">
              {featured && (
                <Button onClick={() => choose(featured.id)} className="rounded-full bg-accent text-primary font-bold" data-testid="button-watch-now">
                  <Play size={16} className="mr-2" /> Watch Now
                </Button>
              )}
              <a href="#recent-messages">
                <Button variant="outline" className="rounded-full border-white/30 text-white hover:bg-white/10">
                  Browse all
                </Button>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Series + search — Ruach-style filters */}
      <section id="recent-messages" className="py-16 bg-muted scroll-mt-24">
        <div className="container mx-auto px-4">
          <SectionHeading
            eyebrow="Sermon Series"
            title={<>Recent <span className="gold-accent">messages.</span></>}
            description="Browse by series or search — tap any message to play it in the player above. Live right now? Join us on Church Online instead."
          />
          <div className="mb-6 flex flex-col sm:flex-row gap-3 sm:items-center">
            <label className="relative flex-1 max-w-md">
              <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search messages…"
                className="w-full rounded-full border border-slate-200 bg-white py-2.5 pl-11 pr-4 text-sm shadow-sm focus:border-accent focus:outline-none"
                data-testid="input-sermon-search"
              />
            </label>
            <Link href="/live">
              <span className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-red-600 px-4 py-2 text-xs font-black uppercase tracking-widest text-white hover:bg-red-500 transition-colors">
                <Radio size={13} /> Church Online
              </span>
            </Link>
          </div>
          {seriesList.length > 0 && (
            <div className="mb-8 flex flex-wrap gap-2" data-testid="row-series-filters">
              {["All", ...seriesList.map(([s]) => s)].map((s) => {
                const count = s === "All" ? feed.length : (seriesList.find(([name]) => name === s)?.[1] ?? 0);
                return (
                  <button
                    key={s}
                    onClick={() => setSeries(s)}
                    data-testid={`chip-series-${s === "All" ? "all" : s.slice(0, 24).replace(/[^a-z0-9]+/gi, "-").toLowerCase()}`}
                    className={`rounded-full px-4 py-2 text-xs font-black uppercase tracking-widest transition-colors ${
                      series === s ? "bg-primary text-white" : "bg-white text-slate-600 border border-slate-200 hover:border-primary"
                    }`}
                  >
                    {s} · {count}
                  </button>
                );
              })}
            </div>
          )}

          {feedLoading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="overflow-hidden rounded-3xl">
                  <Skeleton className="h-[220px] w-full" />
                </div>
              ))}
            </div>
          ) : filtered.length > 0 ? (
            <div className="space-y-12">
              {grouped.map(([s, videos]) => (
                <div key={s}>
                  <div className="mb-4 flex items-center gap-3">
                    <h3 className="font-serif text-2xl font-black text-slate-900">{s}</h3>
                    <span className="rounded-full bg-accent/20 px-3 py-1 text-[11px] font-black uppercase tracking-widest text-primary">
                      {videos.length} episode{videos.length === 1 ? "" : "s"}
                    </span>
                    <span className="h-px flex-1 bg-slate-200" />
                  </div>
                  <motion.div
                    variants={staggerContainer}
                    initial="initial"
                    whileInView="animate"
                    viewport={{ once: false, margin: "-60px" }}
                    className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5"
                  >
                    {videos.map((v, i) => (
                      <motion.button
                        key={v.id}
                        variants={staggerDir(i)}
                        onClick={() => choose(v.id)}
                        className={`media-card group h-[240px] text-left w-full ${active === v.id ? "ring-2 ring-accent" : ""}`}
                        data-testid={`card-sermon-${v.id}`}
                      >
                        <img
                          src={v.thumb}
                          alt={v.title}
                          loading="lazy"
                          className="absolute inset-0 h-full w-full object-cover"
                        />
                        <span className="absolute left-5 top-5 z-[2] max-w-[70%] truncate rounded-full bg-accent px-3.5 py-1.5 text-[11px] font-black uppercase tracking-widest text-primary">
                          {s}
                        </span>
                        <span className="absolute inset-0 z-[1] flex items-center justify-center">
                          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-accent/95 text-primary shadow-xl transition-transform group-hover:scale-110">
                            <Play size={22} className="ml-0.5" />
                          </span>
                        </span>
                        <div className="media-card-body p-5">
                          <h3 className="font-serif text-lg font-bold text-white leading-snug line-clamp-2">{v.title}</h3>
                          {v.date && <p className="text-white/60 text-xs font-semibold mt-1">{fmtDate(v.date)}</p>}
                        </div>
                      </motion.button>
                    ))}
                  </motion.div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-3xl border border-slate-200 bg-white px-6 py-12 text-center">
              <p className="font-serif text-2xl font-bold text-slate-800">No messages found.</p>
              <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
                Try a different search — or watch everything on our YouTube channel.
              </p>
              <button onClick={() => { setQuery(""); setSeries("All"); }} className="mt-4 rounded-full bg-primary px-6 py-2.5 text-sm font-bold text-white">
                Clear filters
              </button>
            </div>
          )}

          {/* Slim YouTube link */}
          <Reveal from="up" delay={0.1} className="mt-10">
            <a
              href={youtubeChannelUrl}
              target="_blank"
              rel="noreferrer"
              className="group flex items-center justify-between gap-4 rounded-2xl border border-accent/30 bg-primary px-6 py-4 hover:border-accent/60 transition-colors"
              data-testid="link-youtube-all"
            >
              <span className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent text-primary shrink-0">
                  <Youtube size={20} />
                </span>
                <span className="font-bold text-white">Watch everything on our YouTube channel</span>
              </span>
              <ArrowRight size={20} className="text-accent shrink-0 transition-transform group-hover:translate-x-1.5" />
            </a>
          </Reveal>
        </div>
      </section>

      {/* CTA — Ruach: experience it in person + watch live */}
      <section className="py-20 bg-gradient-to-br from-primary via-primary to-royal relative overflow-hidden">
        <div className="relative container mx-auto px-4 text-center max-w-3xl">
          <Reveal>
            <p className="eyebrow text-accent justify-center mb-4">Every Sunday · 2 Services</p>
            <h2 className="display-section text-white">
              Experience it <span className="gold-accent">in person.</span>
            </h2>
            <p className="mt-3 text-white/70">Watching online is great — but there is something special about being in the room.</p>
          </Reveal>
          <Reveal delay={0.12}>
            <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/contact">
                <Button size="lg" className="btn-shine bg-accent text-accent-foreground hover:bg-accent/90 rounded-full px-8" data-testid="button-plan-visit-sermons">
                  Plan Your Visit <ArrowRight size={18} className="ml-2" />
                </Button>
              </Link>
              <Link href="/live">
                <Button size="lg" variant="outline" className="glass-pill text-white rounded-full px-8 border-white/30" data-testid="button-sermons-watch-live">
                  <Radio size={18} className="mr-2" /> Watch Live
                </Button>
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
