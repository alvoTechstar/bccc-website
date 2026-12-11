import { Link, useParams } from "wouter";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, CalendarDays, Check, Clock, Heart, Mail, UserCheck, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHero } from "@/components/motion/page-hero";
import { Reveal } from "@/components/motion/reveal";
import { getMinistry, ministries } from "@/lib/ministries";
import NotFound from "@/views/pages/not-found";

export default function MinistryDetail() {
  const params = useParams<{ slug: string }>();
  const ministry = getMinistry(params.slug ?? "");
  const [activeImg, setActiveImg] = useState(ministry?.image ?? "");
  useEffect(() => {
    setActiveImg(ministry?.image ?? "");
  }, [ministry?.image, ministry?.slug]);
  if (!ministry) return <NotFound />;

  const Icon = ministry.icon;
  const others = ministries.filter((m) => m.slug !== ministry.slug).slice(0, 3);
  const photos = [ministry.image, ...ministry.gallery].slice(0, 4);
  const joinSteps = [
    { title: "Show up", text: `Join us ${ministry.meetingTime} — no sign-up needed for your first visit.` },
    { title: `Meet ${ministry.leader}`, text: "Introduce yourself after the session and share where you'd like to serve." },
    { title: "Start serving", text: `Get plugged into the rota, training and team groups via ${ministry.contact}.` },
  ];

  return (
    <div>
      <PageHero
        title={<>{ministry.title}</>}
        description={ministry.tagline}
      />

      <section className="py-14 lg:py-20 bg-background">
        <div className="container mx-auto px-4 max-w-6xl">
          <Reveal from="up">
            <Link href="/ministries">
              <span className="inline-flex cursor-pointer items-center gap-2 font-bold text-primary hover:text-royal transition-colors" data-testid="link-ministry-back">
                <ArrowLeft size={18} /> All ministries
              </span>
            </Link>
          </Reveal>

          {/* Banner + gallery */}
          <Reveal from="blur" delay={0.05}>
            <div className="relative mt-5 overflow-hidden rounded-[2rem] shadow-2xl">
              <img
                key={activeImg}
                src={activeImg}
                alt={ministry.title}
                className="h-64 w-full object-cover sm:h-80"
              />
              <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-primary via-primary/60 to-transparent" />
              <span className="absolute left-5 top-5 rounded-full bg-white/15 border border-white/30 backdrop-blur px-3.5 py-1.5 text-[11px] font-black uppercase tracking-widest text-white">
                {ministry.meetingTime}
              </span>
              <div className="absolute bottom-0 left-0 right-0 flex items-center gap-4 p-6 sm:p-8">
                <span className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${ministry.color} text-white shadow-xl`}>
                  <Icon size={26} />
                </span>
                <div>
                  <h1 className="font-serif text-3xl sm:text-4xl font-black text-white leading-tight" data-testid="text-ministry-detail-title">
                    {ministry.title}
                  </h1>
                  <p className="mt-1 text-sm text-white/75">{ministry.tagline}</p>
                </div>
              </div>
            </div>
            <div className="mt-3 grid grid-cols-4 gap-3" data-testid="ministry-gallery">
              {photos.map((p) => (
                <button
                  key={p}
                  onClick={() => setActiveImg(p)}
                  aria-label="View photo"
                  className={`overflow-hidden rounded-2xl ring-2 transition ${activeImg === p ? "ring-accent" : "ring-transparent hover:ring-accent/50"}`}
                >
                  <img src={p} alt="" loading="lazy" className="h-16 w-full object-cover sm:h-20" />
                </button>
              ))}
            </div>
          </Reveal>

          {/* Info cards */}
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {[
              { icon: UserCheck, label: "Led by", value: ministry.leader, testId: "text-ministry-detail-leader" },
              { icon: Clock, label: "Meets", value: ministry.meetingTime, testId: "text-ministry-detail-time" },
              { icon: Mail, label: "Contact", value: ministry.contact, testId: "text-ministry-detail-contact" },
            ].map((c, i) => (
              <Reveal key={c.label} delay={i * 0.07} y={14}>
                <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent/15 text-primary">
                    <c.icon size={20} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-400">{c.label}</p>
                    <p className="truncate text-[15px] font-bold text-slate-800" data-testid={c.testId}>{c.value}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>

          {/* About + what to expect */}
          <div className="mt-6">
            <Reveal from="left">
              <div className="rounded-[2rem] bg-white p-7 sm:p-8 shadow-xl ring-1 ring-slate-100">
                <p className="eyebrow text-accent mb-3">About this ministry</p>
                <p className="text-[15px] leading-relaxed text-slate-600" data-testid="text-ministry-detail-description">
                  {ministry.description}
                </p>
                <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
                  {ministry.extended}
                </p>
                <p className="mt-4 flex items-start gap-2 rounded-2xl bg-accent/10 px-4 py-3 text-sm font-semibold text-primary">
                  <Users size={16} className="mt-0.5 shrink-0" /> {ministry.audience}
                </p>
                <h2 className="mt-7 font-serif text-xl font-black text-primary">What to expect</h2>
                <ul className="mt-3 space-y-2.5">
                  {ministry.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2.5 text-[15px] text-slate-700">
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent/15 text-primary">
                        <Check size={14} strokeWidth={3} />
                      </span>
                      {h}
                    </li>
                  ))}
                </ul>
                <div className="mt-8 flex flex-col sm:flex-row gap-3">
                  <Link href="/contact">
                    <Button size="lg" className="btn-shine w-full sm:w-auto justify-center bg-accent font-black text-primary hover:bg-accent/90 rounded-full" data-testid="button-ministry-detail-join">
                      <Heart className="mr-2" size={18} /> Join this ministry
                    </Button>
                  </Link>
                  <a href={`mailto:${ministry.contact}?subject=Joining ${encodeURIComponent(ministry.title)}`}>
                    <Button size="lg" variant="outline" className="w-full sm:w-auto justify-center rounded-full font-bold" data-testid="button-ministry-detail-email">
                      <Mail className="mr-2" size={18} /> Email the team
                    </Button>
                  </a>
                </div>
                <p className="mt-4 flex items-center gap-2 text-[13px] text-slate-500">
                  <CalendarDays size={14} className="text-accent" /> {ministry.meetingTime} — come as you are.
                </p>
              </div>
            </Reveal>
          </div>

          {/* How to join */}
          <Reveal delay={0.05}>
            <div className="mt-5 rounded-[2rem] bg-white p-7 sm:p-8 shadow-xl ring-1 ring-slate-100">
              <p className="eyebrow text-accent mb-1">Three simple steps</p>
              <h2 className="font-serif text-2xl font-black text-primary">How to join {ministry.title}</h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-3">
                {joinSteps.map((s, i) => (
                  <div key={s.title} className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent font-serif text-lg font-black text-primary">
                      {i + 1}
                    </span>
                    <h3 className="mt-3 font-bold text-slate-800">{s.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600">{s.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>

          {/* Other ministries */}
          <Reveal delay={0.05}>
            <div className="mt-5 rounded-[2rem] bg-primary p-6 sm:p-8 text-white shadow-xl african-pattern relative overflow-hidden">
              <p className="eyebrow text-accent mb-1">Keep exploring</p>
              <h2 className="font-serif text-2xl font-black">Other ministries</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-3">
                {others.map((m) => (
                  <Link key={m.slug} href={`/ministries/${m.slug}`}>
                    <span className="group block cursor-pointer overflow-hidden rounded-2xl border border-white/15 bg-white/[0.06] transition-colors hover:border-accent/60" data-testid={`link-ministry-other-${m.slug}`}>
                      <img src={m.image} alt="" loading="lazy" className="h-32 w-full object-cover" />
                      <span className="block p-4">
                        <span className="block truncate text-[15px] font-bold group-hover:text-accent transition-colors">{m.title}</span>
                        <span className="mt-0.5 block text-xs text-white/55">{m.meetingTime}</span>
                        <span className="mt-2 inline-flex items-center gap-1 text-[13px] font-black text-accent">
                          View <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
                        </span>
                      </span>
                    </span>
                  </Link>
                ))}
              </div>
              <Link href="/ministries">
                <span className="mx-auto mt-5 block max-w-xs cursor-pointer rounded-full border border-white/25 py-2.5 text-center text-[11px] font-black uppercase tracking-widest text-white/80 hover:border-accent hover:text-accent transition-colors">
                  View all ministries
                </span>
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
