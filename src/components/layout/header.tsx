import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowRight, BookOpen, CalendarDays, ChevronDown, Church, Compass, Heart, Home, MapPin, Menu, Newspaper, Play, Radio, Users, X } from "lucide-react";
import LiveBanner from "@/components/live/live-banner";
import { useLiveBroadcast } from "@/lib/youtube-live";
import { getSummitStatus } from "@/components/motion/countdown";
import { mapsDir } from "@/lib/site";

export const aboutSubItems = [
  { label: "About the Church", desc: "Our story, values & impact", path: "/about", icon: Church },
  { label: "Mission & Vision", desc: "Why we exist — see it up top", path: "/#mission-vision", icon: Compass },
  { label: "Leadership", desc: "Bishop JB Tajeu & pastors", path: "/about/leadership", icon: Users },
  { label: "What We Believe", desc: "Our statement of faith", path: "/about/beliefs", icon: BookOpen },
  { label: "Our Branches", desc: "Nakuru & Narok locations", path: "/branches", icon: MapPin },
];

/** Media hub — Ruach-style: live experience vs on-demand archive live side by side. */
export const mediaSubItems = [
  { label: "Watch Live", desc: "Sunday services & summit — live now", path: "/live", icon: Radio },
  { label: "Sermons", desc: "Messages to watch any time", path: "/sermons", icon: Play },
  { label: "Stories", desc: "News & testimonies", path: "/blog", icon: Newspaper },
  { label: "Events", desc: "Gatherings & conventions", path: "/events", icon: CalendarDays },
];

export default function Header() {
  const [location, navigate] = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [mobileOpenSection, setMobileOpenSection] = useState<string | null>(null);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 26, mass: 0.4 });
  const { isLive } = useLiveBroadcast();
  const summitLive = getSummitStatus() === "live";
  const watchLive = isLive || summitLive;

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 24);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setIsMenuOpen(false);
    setOpenMenu(null);
    setMobileOpenSection(null);
  }, [location]);

  useEffect(() => {
    document.body.style.overflow = isMenuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMenuOpen]);

  type NavItem = { label: string; path: string; children?: typeof aboutSubItems };
  const navigationItems: NavItem[] = [
    { label: "About", path: "/about", children: aboutSubItems },
    { label: "Ministries", path: "/ministries" },
    { label: "Media", path: "/live", children: mediaSubItems },
    { label: "Contact", path: "/contact" },
  ];

  const isActive = (path: string) => {
    if (path === "/" && location === "/") return true;
    if (path !== "/" && location.startsWith(path)) return true;
    return false;
  };

  const isAboutActive =
    location === "/about" || location.startsWith("/about/") || location.startsWith("/branches");

  const isMediaActive =
    location.startsWith("/live") ||
    location.startsWith("/sermons") ||
    location.startsWith("/blog") ||
    location.startsWith("/events");

  const sectionActive = (label: string) =>
    label === "About" ? isAboutActive : label === "Media" ? isMediaActive : false;

  /** Jump to the Mission & Vision section at the top of the home page. */
  const goToMissionVision = () => {
    setIsMenuOpen(false);
    setOpenMenu(null);
    setMobileOpenSection(null);
    const scroll = () => {
      requestAnimationFrame(() => {
        document
          .getElementById("mission-vision")
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    };
    if (location !== "/") {
      navigate("/");
      // Wait for the home page transition to render before scrolling.
      setTimeout(scroll, 500);
    } else {
      scroll();
    }
  };

  return (
    <>
      {/* Service strip — Ruach-style: service times + venue always on top */}
      <div className="bg-black/90 text-white">
        <div className="container mx-auto flex flex-wrap items-center justify-center gap-x-4 gap-y-1 px-4 py-1.5 text-center text-[12px] font-medium">
          <span className="font-semibold text-white/90">Join us Sundays · Youth 7:45 AM · Main 9:00 AM</span>
          <span className="hidden sm:inline text-white/25">|</span>
          <span className="hidden sm:inline-flex items-center gap-1 text-white/75">
            <MapPin size={12} className="text-accent" /> Mawanga Kwa Budaa, Nakuru
          </span>
          <a
            href={mapsDir("Beautiful Courts Christian Church, Mawanga, Kwa Buda, Nakuru, Kenya")}
            target="_blank"
            rel="noreferrer"
            className="font-bold text-accent hover:underline"
            data-testid="link-topstrip-directions"
          >
            Get directions
          </a>
        </div>
      </div>
      {/* Live-now notice — visible on every page while the channel is live */}
      <LiveBanner />
      {/* Main nav */}
      <motion.header
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        className={`sticky top-0 z-50 transition-all duration-300 ${
          isScrolled
            ? "bg-primary/85 backdrop-blur-xl shadow-2xl shadow-primary/30 ring-1 ring-white/10"
            : "bg-primary shadow-lg"
        }`}
      >
        {/* Scroll progress */}
        <motion.div
          style={{ scaleX: progress }}
          className="absolute inset-x-0 top-0 h-[3px] origin-left gold-surface"
        />
        <div className="container mx-auto px-4">
          <div className={`flex items-center justify-between gap-4 transition-all duration-300 ${isScrolled ? "py-2" : "py-3"}`}>
            <Link href="/" data-testid="link-home-logo">
              <motion.div
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                className="flex items-center gap-3"
              >
                <motion.img
                  src="/logo-icon.svg"
                  alt="BCCC logo"
                  className="rounded-full bg-white object-contain p-0.5 shadow-md ring-2 ring-accent/60"
                  width={48}
                  height={48}
                  animate={{ width: isScrolled ? 40 : 48, height: isScrolled ? 40 : 48 }}
                  transition={{ duration: 0.3 }}
                />
                <div className="leading-none">
                  <p className="font-serif text-[19px] font-black text-white">
                    Beautiful Courts
                  </p>
                  <p className="mt-1 text-[10px] font-black uppercase tracking-[0.32em] text-accent">
                    Christian Church
                  </p>
                </div>
              </motion.div>
            </Link>

            {/* Desktop nav — pill container */}
            <nav className="hidden lg:flex items-center gap-0.5 rounded-[10px] border border-white/15 bg-white/[0.07] px-1.5 py-1 backdrop-blur" aria-label="Primary">
              <Link href="/" data-testid="link-nav-home">
                <span
                  className={`nav-link relative rounded-full px-4 py-2 text-sm font-semibold transition-colors hover:bg-white/10 ${
                    isActive("/") ? "text-primary hover:text-primary" : "text-primary-foreground/85"
                  }`}
                >
                  {isActive("/") && (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute inset-0 rounded-full bg-accent"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    />
                  )}
                  <span className="relative">Home</span>
                </span>
              </Link>
              {navigationItems.map((item) =>
                item.children ? (
                  <div
                    key={item.label}
                    className="relative"
                    onMouseEnter={() => setOpenMenu(item.label)}
                    onMouseLeave={() => setOpenMenu(null)}
                  >
                    <Link href={item.path} data-testid={`link-nav-${item.label.toLowerCase()}`}>
                      <span
                        className={`nav-link relative flex items-center gap-1 rounded-full px-4 py-2 text-sm font-semibold transition-colors hover:bg-white/10 ${
                          sectionActive(item.label) ? "text-primary hover:text-primary" : "text-primary-foreground/85"
                        }`}
                      >
                        {sectionActive(item.label) && (
                          <motion.span
                            layoutId="nav-pill"
                            className="absolute inset-0 rounded-full bg-accent"
                            transition={{ type: "spring", stiffness: 420, damping: 34 }}
                          />
                        )}
                        <span className="relative">{item.label}</span>
                        <ChevronDown
                          size={14}
                          className={`relative transition-transform duration-300 ${openMenu === item.label ? "rotate-180" : ""}`}
                        />
                      </span>
                    </Link>
                    <AnimatePresence>
                      {openMenu === item.label && (
                        <motion.div
                          initial={{ opacity: 0, y: 10, scale: 0.98 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 8, scale: 0.98 }}
                          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                          className="absolute left-1/2 top-full z-50 w-80 -translate-x-1/2 pt-3"
                        >
                          <div className="overflow-hidden rounded-2xl border border-white/10 bg-primary p-2 shadow-2xl shadow-black/40">
                            {item.children.map((sub, i) => (
                              <motion.div
                                key={sub.path}
                                initial={{ opacity: 0, x: -14 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.04 * i, duration: 0.22 }}
                              >
                                {sub.path.includes("#") ? (
                                  <button
                                    onClick={goToMissionVision}
                                    data-testid={`link-nav-${sub.label.toLowerCase().replace(/\s+/g, "-")}`}
                                    className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left transition-colors hover:bg-white/10"
                                  >
                                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent/15 text-accent">
                                      <sub.icon size={18} />
                                    </span>
                                    <span>
                                      <span className="block text-sm font-bold text-white">{sub.label}</span>
                                      <span className="block text-xs text-primary-foreground/60">{sub.desc}</span>
                                    </span>
                                  </button>
                                ) : (
                                <Link href={sub.path} data-testid={`link-nav-${sub.label.toLowerCase().replace(/\s+/g, "-")}`}>
                                  <span
                                    className={`flex items-center gap-3 rounded-xl px-4 py-3 transition-colors ${
                                      isActive(sub.path) && sub.path !== "/branches"
                                        ? "bg-accent/15"
                                        : "hover:bg-white/10"
                                    }`}
                                  >
                                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent/15 text-accent">
                                      <sub.icon size={18} />
                                    </span>
                                    <span>
                                      <span className="block text-sm font-bold text-white">{sub.label}</span>
                                      <span className="block text-xs text-primary-foreground/60">{sub.desc}</span>
                                    </span>
                                  </span>
                                </Link>
                                )}
                              </motion.div>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ) : (
                  <Link key={item.path} href={item.path} data-testid={`link-nav-${item.label.toLowerCase()}`}>
                    <span
                      className={`nav-link relative rounded-full px-4 py-2 text-sm font-semibold transition-colors hover:bg-white/10 ${
                        isActive(item.path) ? "text-primary hover:text-primary" : "text-primary-foreground/85"
                      }`}
                    >
                      {isActive(item.path) && (
                        <motion.span
                          layoutId="nav-pill"
                          className="absolute inset-0 rounded-full bg-accent"
                          transition={{ type: "spring", stiffness: 420, damping: 34 }}
                        />
                      )}
                      <span className="relative">{item.label}</span>
                    </span>
                  </Link>
                )
              )}
            </nav>

            <div className="hidden lg:flex items-center gap-3">
              <Link href="/giving">
                <Button className="btn-shine rounded-[10px] bg-accent px-6 font-semibold text-accent-foreground hover:bg-accent/90" data-testid="button-header-give">
                  Give Now <ArrowRight size={16} className="ml-1" />
                </Button>
              </Link>
              <Link href="/live" data-testid="button-header-watch-online">
                <span className={`inline-flex items-center gap-2 rounded-[10px] px-5 py-2.5 text-sm font-black transition-all hover:scale-[1.03] ${
                  isLive ? "bg-red-600 text-white shadow-lg shadow-red-900/40" : "bg-white/10 text-white ring-1 ring-white/25 hover:bg-white/20"
                }`}>
                  <span className="relative flex h-2 w-2">
                    <span className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${isLive ? "bg-white" : "bg-red-500"}`} />
                    <span className={`relative inline-flex h-2 w-2 rounded-full ${isLive ? "bg-white" : "bg-red-500"}`} />
                  </span>
                  {isLive ? "Watch Live" : "Watch Online"}
                </span>
              </Link>
            </div>

            <div className="flex lg:hidden items-center gap-2">
              <Link href="/giving">
                <Button
                  size="sm"
                  className="rounded-[10px] bg-accent px-4 py-2 font-bold text-accent-foreground hover:bg-accent/90"
                  data-testid="button-header-give-mobile"
                >
                  <Heart size={15} className="mr-1" /> Give
                </Button>
              </Link>
              <Button
                variant="ghost"
                size="icon"
                className="text-primary-foreground hover:text-accent hover:bg-white/10 rounded-full"
                onClick={() => setIsMenuOpen(true)}
                data-testid="button-mobile-menu"
                aria-label="Open menu"
              >
                <Menu size={26} />
              </Button>
            </div>
          </div>
        </div>
      </motion.header>

      {/* Mobile full-screen drawer from the right */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[70] bg-primary/60 backdrop-blur-sm lg:hidden"
            onClick={() => setIsMenuOpen(false)}
          >
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 300, damping: 34 }}
              className="absolute right-0 top-0 flex h-full w-[86%] max-w-sm flex-col bg-primary text-primary-foreground shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between px-6 py-5 border-b border-white/10">
                <div className="flex items-center gap-3">
                  <img src="/logo-icon.svg" alt="BCCC logo" className="h-10 w-10 rounded-full bg-white p-0.5 ring-2 ring-accent/60" />
                  <div className="leading-none">
                    <p className="font-serif font-black text-white">
                      Beautiful Courts
                    </p>
                    <p className="mt-1 text-[10px] uppercase tracking-[0.32em] text-accent font-bold">Christian Church</p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="rounded-full text-primary-foreground hover:text-accent hover:bg-white/10"
                  onClick={() => setIsMenuOpen(false)}
                  aria-label="Close menu"
                >
                  <X size={24} />
                </Button>
              </div>

              <nav className="flex-1 overflow-y-auto px-6 py-6" aria-label="Mobile">
                <div className="space-y-1.5">
                  {[{ label: "Home", path: "/" }, ...navigationItems].map((item, i) => (
                    <motion.div
                      key={item.label}
                      initial={{ opacity: 0, x: 48 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.06 * i + 0.1, duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    >
                      {item.children ? (
                        <div
                          className={`rounded-2xl transition-colors ${
                            sectionActive(item.label) ? "bg-accent/10" : ""
                          }`}
                        >
                          <button
                            onClick={() => setMobileOpenSection((v) => (v === item.label ? null : item.label))}
                            className={`drawer-link flex w-full items-center justify-between rounded-2xl px-5 py-4 text-lg font-bold ${
                              sectionActive(item.label)
                                ? "text-accent"
                                : "text-primary-foreground"
                            }`}
                            aria-expanded={mobileOpenSection === item.label}
                          >
                            {item.label}
                            <ChevronDown
                              size={20}
                              className={`transition-transform duration-300 ${mobileOpenSection === item.label ? "rotate-180 text-accent" : "text-accent"}`}
                            />
                          </button>
                          <AnimatePresence initial={false}>
                            {mobileOpenSection === item.label && (
                              <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: "auto", opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                                className="overflow-hidden"
                              >
                                <div className="space-y-1 px-2 pb-3">
                                  {item.children.map((sub) =>
                                    sub.path.includes("#") ? (
                                      <button
                                        key={sub.path}
                                        onClick={goToMissionVision}
                                        data-testid={`link-mobile-nav-${sub.label.toLowerCase().replace(/\s+/g, "-")}`}
                                        className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-primary-foreground hover:bg-white/10 transition-colors"
                                      >
                                        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent/15 text-accent">
                                          <sub.icon size={16} />
                                        </span>
                                        <span className="text-[15px] font-bold">{sub.label}</span>
                                      </button>
                                    ) : (
                                    <Link key={sub.path} href={sub.path} data-testid={`link-mobile-nav-${sub.label.toLowerCase().replace(/\s+/g, "-")}`}>
                                      <span className="flex items-center gap-3 rounded-xl px-4 py-3 text-primary-foreground hover:bg-white/10 transition-colors">
                                        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent/15 text-accent">
                                          <sub.icon size={16} />
                                        </span>
                                        <span className="text-[15px] font-bold">{sub.label}</span>
                                      </span>
                                    </Link>
                                    )
                                  )}
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      ) : (
                        <Link href={item.path} data-testid={`link-mobile-nav-${item.label.toLowerCase()}`}>
                          <span
                            className={`drawer-link flex items-center justify-between rounded-2xl px-5 py-4 text-lg font-bold ${
                              isActive(item.path)
                                ? "bg-accent text-primary"
                                : "text-primary-foreground"
                            }`}
                          >
                            {item.label}
                            <ArrowRight size={18} className={`drawer-arrow ${isActive(item.path) ? "text-primary" : "text-accent"}`} />
                          </span>
                        </Link>
                      )}
                    </motion.div>
                  ))}
                </div>
              </nav>

              <p className="px-6 pb-6 text-xs text-primary-foreground/50">
                Beautiful Courts Christian Church — Raising Kingdom Champions.
              </p>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile bottom tab bar — Ruach-style: Home · Live · Sermons · Events */}
      <nav
        className="fixed inset-x-0 bottom-0 z-50 border-t border-white/10 bg-primary/95 backdrop-blur-xl lg:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
        aria-label="Mobile quick nav"
      >
        <div className="grid grid-cols-5">
          {[
            { label: "Home", path: "/", icon: Home },
            { label: "Sermons", path: "/sermons", icon: Play },
            { label: "Live", path: "/live", icon: Radio, live: true },
            { label: "Events", path: "/events", icon: CalendarDays },
            { label: "Give", path: "/giving", icon: Heart },
          ].map((t) => {
            const active = t.path === "/" ? location === "/" : location.startsWith(t.path);
            const showDot = t.live && watchLive;
            return (
              <Link key={t.label} href={t.path} data-testid={`link-tab-${t.label.toLowerCase()}`}>
                <span className={`relative flex flex-col items-center gap-0.5 py-2.5 text-[10px] font-black uppercase tracking-[0.14em] transition-colors ${active ? "text-accent" : "text-white/60"}`}>
                  <span className="relative">
                    <t.icon size={20} />
                    {showDot && (
                      <span className="absolute -right-1.5 -top-1.5 flex h-2.5 w-2.5">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-500 opacity-75" />
                        <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-primary" />
                      </span>
                    )}
                  </span>
                  {t.label}
                  {active && <span className="absolute top-0 h-0.5 w-8 rounded-full bg-accent" />}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
