"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import type Lenis from "lenis";
import { gsap, registerGsap, ScrollTrigger } from "@/lib/gsap-config";

const wordSpring = { type: "spring" as const, stiffness: 120, damping: 14 };

function getScrollY(): number {
  if (typeof window === "undefined") return 0;
  const lenis = (window as unknown as { __lenis?: Lenis }).__lenis;
  if (lenis && typeof lenis.animatedScroll === "number") {
    return lenis.animatedScroll;
  }
  return window.scrollY || document.documentElement.scrollTop;
}

function subscribeScroll(cb: () => void) {
  const lenis = (window as unknown as { __lenis?: Lenis }).__lenis;
  const unsubLenis = lenis?.on?.("scroll", cb);
  window.addEventListener("scroll", cb, { passive: true });
  return () => {
    window.removeEventListener("scroll", cb);
    unsubLenis?.();
  };
}

function WordDrop({
  children,
  index,
  reduced,
  reveal,
}: {
  children: string;
  index: number;
  reduced: boolean;
  reveal: boolean;
}) {
  return (
    <span
      style={{
        display: "inline-block",
        overflow: "hidden",
        verticalAlign: "top",
        perspective: 1200,
      }}
    >
      <motion.span
        style={{
          display: "inline-block",
          transformOrigin: "50% 100%",
          fontFamily: '"Cabinet Grotesk", var(--font-display)',
          fontWeight: 700,
          letterSpacing: "-0.03em",
          lineHeight: 1.05,
        }}
        initial={
          reduced ? { y: "0%", rotateX: 0, opacity: 1 } : { y: "-110%", rotateX: 90, opacity: 0 }
        }
        animate={
          reveal || reduced ? { y: "0%", rotateX: 0, opacity: 1 } : { y: "-110%", rotateX: 90, opacity: 0 }
        }
        transition={
          reduced
            ? { duration: 0 }
            : !reveal
              ? { duration: 0 }
              : { ...wordSpring, delay: index * 0.08 }
        }
      >
        {children}
      </motion.span>
    </span>
  );
}

const TESTIMONIALS = [
  {
    id: "sj",
    quote:
      "Showed them a video of my leaky pipe at 8pm. Had 3 quotes by 9pm and a plumber booked for morning. This is what apps should do.",
    name: "Sarah Johnson",
    role: "Homeowner",
    initials: "SJ",
  },
  {
    id: "mc",
    quote:
      "As a painting contractor, Thalatha doubled my monthly bookings in 6 weeks. The clients come pre-qualified and know exactly what they want.",
    name: "Mike Chen",
    role: "Business Owner",
    initials: "MC",
  },
  {
    id: "ar",
    quote:
      "Found a trusted electrician in my building within 20 minutes. The WhatsApp handoff is seamless — feels like texting a friend who happens to be an expert.",
    name: "Ahmed Al-Rashid",
    role: "Family Man",
    initials: "AR",
  },
  {
    id: "fs",
    quote:
      "I was nervous about letting strangers in. The ID verification and reviews gave me confidence. My AC is now fixed and I feel completely safe.",
    name: "Fatima Al-Sabah",
    role: "Homeowner",
    initials: "FS",
  },
  {
    id: "oh",
    quote:
      "Manage 12 apartments. Thalatha is now how I handle everything. The video proof feature means no disputes about what was actually requested.",
    name: "Omar Hassan",
    role: "Property Manager",
    initials: "OH",
  },
] as const;

function StarRow() {
  return (
    <div style={{ display: "flex", gap: 3, marginTop: 14 }} aria-hidden>
      {Array.from({ length: 5 }).map((_, i) => (
        <svg key={i} width={16} height={16} viewBox="0 0 24 24">
          <path
            fill="#E8C97A"
            d="M12 2.5l2.8 6.1 6.7.6-5 4.4 1.5 6.5L12 17.2 5.9 19.9l1.5-6.5-5-4.4 6.7-.6L12 2.5z"
          />
        </svg>
      ))}
    </div>
  );
}

function QuoteCard({ item }: { item: (typeof TESTIMONIALS)[number] }) {
  return (
    <div
      className="t06-card"
      style={{
        minWidth: 320,
        flexShrink: 0,
        margin: "0 12px",
        padding: "24px 28px",
        borderRadius: 16,
        background: "rgba(21,15,40,0.6)",
        border: "1px solid rgba(139,92,246,0.2)",
        transformOrigin: "50% 50%",
        willChange: "transform, opacity",
      }}
    >
      <p
        style={{
          margin: 0,
          fontFamily: '"Cabinet Grotesk", var(--font-display)',
          fontWeight: 400,
          fontStyle: "italic",
          fontSize: 18,
          lineHeight: 1.5,
          color: "var(--t-text-1)",
        }}
      >
        “{item.quote}”
      </p>
      <StarRow />
      <div
        style={{
          marginTop: 18,
          display: "flex",
          alignItems: "center",
          gap: 12,
        }}
      >
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: "50%",
            background: "linear-gradient(135deg, var(--t-purple), var(--t-glow))",
            display: "grid",
            placeItems: "center",
            fontFamily: "var(--font-body)",
            fontWeight: 700,
            fontSize: 13,
            color: "var(--t-text-1)",
          }}
        >
          {item.initials}
        </div>
        <div>
          <div
            style={{
              fontFamily: "var(--font-body)",
              fontWeight: 600,
              fontSize: 15,
              color: "var(--t-text-1)",
            }}
          >
            {item.name}
          </div>
          <div
            style={{
              marginTop: 2,
              fontFamily: "var(--font-body)",
              fontSize: 13,
              color: "var(--t-text-3)",
            }}
          >
            {item.role}
          </div>
        </div>
      </div>
    </div>
  );
}

const TRIPLE = [...TESTIMONIALS, ...TESTIMONIALS, ...TESTIMONIALS];

export default function TestimonialsSection() {
  const reduce = useReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const titleRef = useRef<HTMLHeadingElement | null>(null);
  const topTrackRef = useRef<HTMLDivElement | null>(null);
  const midTrackRef = useRef<HTMLDivElement | null>(null);
  const botTrackRef = useRef<HTMLDivElement | null>(null);
  const [headlineReveal, setHeadlineReveal] = useState(!!reduce);

  const headlineWords = ["What", "real", "users", "say"];

  useEffect(() => {
    if (reduce) {
      setHeadlineReveal(true);
      return;
    }
    registerGsap();
    const el = titleRef.current;
    if (!el) return;
    const st = ScrollTrigger.create({
      trigger: el,
      start: "top 78%",
      once: true,
      onEnter: () => setHeadlineReveal(true),
    });
    return () => st.kill();
  }, [reduce]);

  useEffect(() => {
    const top = topTrackRef.current;
    const mid = midTrackRef.current;
    const bot = botTrackRef.current;
    const wrap = wrapRef.current;
    if (!top || !mid || !bot || !wrap) return;

    if (reduce) {
      gsap.set([top, mid, bot], { x: 0 });
      return;
    }

    registerGsap();
    const speeds = { top: 0.4, mid: -0.6, bot: 0.3 };

    const update = () => {
      const y = getScrollY();
      gsap.set(top, { x: y * speeds.top });
      gsap.set(mid, { x: y * speeds.mid });
      gsap.set(bot, { x: y * speeds.bot });

      const cx = window.innerWidth * 0.5;
      const falloff = Math.max(220, window.innerWidth * 0.38);
      const cards = wrap.querySelectorAll<HTMLDivElement>(".t06-card");
      cards.forEach((el) => {
        const r = el.getBoundingClientRect();
        const midX = r.left + r.width * 0.5;
        const d = Math.abs(midX - cx);
        const k = Math.max(0, 1 - d / falloff);
        const scale = 0.82 + 0.18 * k;
        const opacity = 0.3 + 0.7 * k;
        el.style.transform = `scale(${scale})`;
        el.style.opacity = String(opacity);
      });
    };

    update();
    return subscribeScroll(update);
  }, [reduce]);

  return (
    <section
      ref={sectionRef}
      style={{
        position: "relative",
        width: "100%",
        padding: "var(--t-section-pad) var(--t-gutter)",
        background: "var(--t-deep)",
      }}
    >
      <div style={{ maxWidth: "var(--t-max)", margin: "0 auto" }}>
        <h2
          ref={titleRef}
          style={{
            margin: 0,
            fontSize: "clamp(30px, 4.5vw, 48px)",
            color: "var(--t-text-1)",
          }}
        >
          {headlineWords.map((w, i) => (
            <span key={`${w}-${i}`} style={{ marginRight: "0.18em" }}>
              <WordDrop index={i} reduced={!!reduce} reveal={headlineReveal}>
                {w}
              </WordDrop>
            </span>
          ))}
        </h2>
      </div>

      <div
        ref={wrapRef}
        style={{
          marginTop: 40,
          position: "relative",
          width: "100%",
          height: 500,
          overflow: "hidden",
          WebkitMaskImage:
            "radial-gradient(ellipse 60% 100% at 50% 50%, black 0%, transparent 70%)",
          maskImage: "radial-gradient(ellipse 60% 100% at 50% 50%, black 0%, transparent 70%)",
        }}
      >
        <div
          ref={topTrackRef}
          style={{
            position: "absolute",
            left: 0,
            top: "10%",
            display: "flex",
            alignItems: "center",
            willChange: "transform",
          }}
        >
          {TRIPLE.map((item, i) => (
            <QuoteCard key={`top-${item.id}-${i}`} item={item} />
          ))}
        </div>
        <div
          ref={midTrackRef}
          style={{
            position: "absolute",
            left: 0,
            top: "42%",
            display: "flex",
            alignItems: "center",
            willChange: "transform",
          }}
        >
          {TRIPLE.map((item, i) => (
            <QuoteCard key={`mid-${item.id}-${i}`} item={item} />
          ))}
        </div>
        <div
          ref={botTrackRef}
          style={{
            position: "absolute",
            left: 0,
            top: "72%",
            display: "flex",
            alignItems: "center",
            willChange: "transform",
          }}
        >
          {TRIPLE.map((item, i) => (
            <QuoteCard key={`bot-${item.id}-${i}`} item={item} />
          ))}
        </div>
      </div>
    </section>
  );
}
