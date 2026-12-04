import { motion, useInView, useMotionValue, useSpring } from "framer-motion";
import { useEffect, useRef, type ReactNode } from "react";
import { EASE_OUT } from "@/lib/animations";
import { cn } from "@/lib/utils";

export type RevealFrom = "up" | "down" | "left" | "right" | "scale" | "blur" | "rotate-l" | "rotate-r";

const OFFSETS: Record<RevealFrom, { x: number; y: number; scale: number; blur: string; rotate: number }> = {
  up: { x: 0, y: 36, scale: 1, blur: "blur(0px)", rotate: 0 },
  down: { x: 0, y: -36, scale: 1, blur: "blur(0px)", rotate: 0 },
  left: { x: -56, y: 0, scale: 1, blur: "blur(0px)", rotate: 0 },
  right: { x: 56, y: 0, scale: 1, blur: "blur(0px)", rotate: 0 },
  scale: { x: 0, y: 12, scale: 0.92, blur: "blur(0px)", rotate: 0 },
  blur: { x: 0, y: 0, scale: 1.04, blur: "blur(10px)", rotate: 0 },
  "rotate-l": { x: 0, y: 28, scale: 1, blur: "blur(0px)", rotate: -2.5 },
  "rotate-r": { x: 0, y: 28, scale: 1, blur: "blur(0px)", rotate: 2.5 },
};

type RevealProps = {
  children: ReactNode;
  delay?: number;
  from?: RevealFrom;
  y?: number;
  className?: string;
  once?: boolean;
};

/**
 * Scroll-triggered entrance from ANY direction — reverses when scrolled
 * back up (once=false default) so motion plays in both directions.
 */
export function Reveal({ children, delay = 0, from = "up", y, className, once = false }: RevealProps) {
  const o = OFFSETS[from];
  const iy = y ?? o.y;
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, x: o.x, y: iy, scale: o.scale, filter: o.blur, rotate: o.rotate }}
      whileInView={{ opacity: 1, x: 0, y: 0, scale: 1, filter: "blur(0px)", rotate: 0 }}
      viewport={{ once, margin: "-70px", amount: 0.3 }}
      transition={{ duration: 0.6, delay, ease: EASE_OUT }}
    >
      {children}
    </motion.div>
  );
}

/**
 * Word-by-word text entrance — splits text into words that rise + fade
 * with a stagger, and reverses on scroll back (once=false).
 */
export function TextReveal({
  text,
  delay = 0,
  className,
  once = false,
  as: Tag = "span",
}: {
  text: string;
  delay?: number;
  className?: string;
  once?: boolean;
  as?: "span" | "p" | "h1" | "h2" | "h3";
}) {
  const words = text.split(" ");
  const MotionTag = (motion as any)[Tag] ?? motion.span;
  return (
    <MotionTag
      className={className}
      initial="initial"
      whileInView="animate"
      viewport={{ once, margin: "-60px", amount: 0.4 }}
      variants={{
        initial: {},
        animate: { transition: { staggerChildren: 0.035, delayChildren: delay } },
      }}
      aria-label={text}
    >
      {words.map((w, i) => (
        <motion.span
          key={i}
          className="inline-block"
          variants={{
            initial: { opacity: 0, y: 14, filter: "blur(4px)" },
            animate: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.45, ease: EASE_OUT } },
          }}
        >
          {w}
          {i < words.length - 1 ? " " : ""}
        </motion.span>
      ))}
    </MotionTag>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
  from = "blur",
}: {
  eyebrow: string;
  title: ReactNode;
  description?: string;
  align?: "center" | "left";
  from?: RevealFrom;
}) {
  return (
    <div className={cn("mb-14", align === "center" ? "text-center" : "text-left")}>
      <Reveal from="down">
        <span className="inline-flex items-center gap-2 rounded-full border border-accent/40 bg-accent/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-accent-foreground">
          <span className="h-1.5 w-1.5 rounded-full bg-accent animate-pulse-soft" />
          {eyebrow}
        </span>
      </Reveal>
      <Reveal from={from} delay={0.08}>
        <h2 className="display-section mt-5 text-primary">{title}</h2>
      </Reveal>
      {description && (
        <TextReveal
          as="p"
          text={description}
          delay={0.16}
          className="mt-3 text-base text-muted-foreground max-w-2xl leading-relaxed mx-auto"
        />
      )}
    </div>
  );
}

/** Animated number that counts up when scrolled into view. */
export function Counter({ to, suffix = "", duration = 1600 }: { to: number; suffix?: string; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const mv = useMotionValue(0);
  const spring = useSpring(mv, { duration, bounce: 0 });

  useEffect(() => {
    if (inView) mv.set(to);
  }, [inView, mv, to]);

  useEffect(() => {
    const unsub = spring.on("change", (v) => {
      if (ref.current) ref.current.textContent = `${Math.round(v).toLocaleString()}${suffix}`;
    });
    return unsub;
  }, [spring, suffix]);

  return <span ref={ref}>0{suffix}</span>;
}

/** Infinite marquee strip for values / verses. */
export function Marquee({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("marquee overflow-hidden", className)}>
      <div className="marquee-track flex w-max items-center gap-10 pr-10">{children}</div>
    </div>
  );
}
