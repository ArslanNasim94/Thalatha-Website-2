"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import type Lenis from "lenis";
import { gsap, registerGsap, ScrollTrigger } from "@/lib/gsap-config";

const wordSpring = { type: "spring" as const, stiffness: 120, damping: 14 };

const FEATURES = [
  {
    id: "video",
    title: "Video Requests",
    desc: "Show what's broken. Skip the explaining.",
  },
  {
    id: "location",
    title: "Smart Location",
    desc: "Only pros near you. GPS-matched in seconds.",
  },
  {
    id: "quotes",
    title: "Instant Quotes",
    desc: "Multiple bids arrive while you make coffee.",
  },
  {
    id: "verified",
    title: "Verified Only",
    desc: "Every pro is ID-checked, rated, and insured.",
  },
  {
    id: "whatsapp",
    title: "WhatsApp Native",
    desc: "Accept → chat directly. Zero friction.",
  },
  {
    id: "global",
    title: "Across the Gulf",
    desc: "Kuwait today. The region tomorrow.",
  },
] as const;

type FeatureId = (typeof FEATURES)[number]["id"];

const LINE_PATHS: {
  id: string;
  d: string;
  /** Pulse speeds up when any of these feature nodes is hovered */
  boostOn: FeatureId[];
}[] = [
  { id: "line-v-l", d: "M 180 112 L 500 84", boostOn: ["video", "location"] },
  { id: "line-l-q", d: "M 500 84 L 820 112", boostOn: ["location", "quotes"] },
  { id: "line-v-ver", d: "M 180 112 L 300 336", boostOn: ["video", "verified"] },
  {
    id: "line-l-hub",
    d: "M 500 84 L 500 336",
    boostOn: ["location", "verified", "whatsapp"],
  },
  {
    id: "line-hub-ver",
    d: "M 500 336 L 300 336",
    boostOn: ["location", "verified", "whatsapp"],
  },
  {
    id: "line-hub-w",
    d: "M 500 336 L 700 336",
    boostOn: ["location", "verified", "whatsapp"],
  },
  { id: "line-q-w", d: "M 820 112 L 700 336", boostOn: ["quotes", "whatsapp"] },
  {
    id: "line-ver-w",
    d: "M 300 336 L 700 336",
    boostOn: ["verified", "whatsapp"],
  },
  {
    id: "line-ver-g",
    d: "M 300 336 L 500 546",
    boostOn: ["verified", "global"],
  },
  {
    id: "line-w-g",
    d: "M 700 336 L 500 546",
    boostOn: ["whatsapp", "global"],
  },
];

const NODE_LAYOUT: Record<
  FeatureId,
  { left: string; top: string }
> = {
  video: { left: "18%", top: "16%" },
  location: { left: "50%", top: "12%" },
  quotes: { left: "82%", top: "16%" },
  verified: { left: "30%", top: "48%" },
  whatsapp: { left: "70%", top: "48%" },
  global: { left: "50%", top: "78%" },
};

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
          reduced
            ? { y: "0%", rotateX: 0, opacity: 1 }
            : { y: "-110%", rotateX: 90, opacity: 0 }
        }
        animate={
          reveal || reduced
            ? { y: "0%", rotateX: 0, opacity: 1 }
            : { y: "-110%", rotateX: 90, opacity: 0 }
        }
        transition={
          reduced
            ? { duration: 0 }
            : !reveal
              ? { duration: 0 }
              : { ...wordSpring, delay: index * 0.1 }
        }
      >
        {children}
      </motion.span>
    </span>
  );
}

function IconGlow({
  children,
  hovered,
}: {
  children: React.ReactNode;
  hovered: boolean;
}) {
  return (
    <div
      style={{
        width: 48,
        height: 48,
        borderRadius: "50%",
        display: "grid",
        placeItems: "center",
        marginBottom: 14,
        background: hovered
          ? "rgba(139,92,246,0.25)"
          : "rgba(139,92,246,0.1)",
        transition: "background 0.3s var(--ease-arrive)",
      }}
    >
      {children}
    </div>
  );
}

function IconVideo() {
  return (
    <svg width={28} height={28} viewBox="0 0 24 24" aria-hidden>
      <path
        fill="var(--t-purple)"
        d="M4 7a3 3 0 013-3h7a3 3 0 013 3v10a3 3 0 01-3 3H7a3 3 0 01-3-3V7zm14 2.2l3.6-2.4A1 1 0 0123 7.8v8.4a1 1 0 01-1.6.8L18 14.6V9.2z"
      />
    </svg>
  );
}

function IconLocation({ active }: { active: boolean }) {
  return (
    <svg width={28} height={28} viewBox="0 0 24 24" aria-hidden>
      {active ? (
        <>
          <circle
            cx={12}
            cy={10}
            r={7}
            fill="none"
            stroke="var(--t-glow)"
            strokeWidth={1}
            opacity={0.45}
            style={{
              transformOrigin: "12px 10px",
              animation: "featPinRing 1.4s ease-out infinite",
            }}
          />
          <circle
            cx={12}
            cy={10}
            r={4}
            fill="none"
            stroke="var(--t-pale)"
            strokeWidth={1}
            opacity={0.35}
            style={{
              transformOrigin: "12px 10px",
              animation: "featPinRing 1.4s ease-out 0.35s infinite",
            }}
          />
        </>
      ) : null}
      <path
        fill="var(--t-purple)"
        d="M12 2C8.7 2 6 4.6 6 7.8c0 4.2 4.5 9.4 5.3 10.3a1 1 0 001.4 0C13.5 17.2 18 12 18 7.8 18 4.6 15.3 2 12 2zm0 9.5a2.2 2.2 0 110-4.4 2.2 2.2 0 010 4.4z"
      />
    </svg>
  );
}

function IconQuote() {
  return (
    <svg width={26} height={26} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M13 3L4 14h6l-1 7 10-12h-6l1-6z"
        stroke="var(--t-gold)"
        strokeWidth={1.6}
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconShield({ active }: { active: boolean }) {
  const pathRef = useRef<SVGPathElement>(null);
  const lenRef = useRef(0);

  useEffect(() => {
    const p = pathRef.current;
    if (!p) return;
    const len = p.getTotalLength();
    lenRef.current = len;
    p.style.strokeDasharray = `${len}`;
    p.style.strokeDashoffset = active ? "0" : `${len}`;
  }, [active]);

  return (
    <svg width={28} height={28} viewBox="0 0 24 24" aria-hidden>
      <path
        fill="rgba(91,63,191,0.35)"
        stroke="var(--t-glow)"
        strokeWidth={1.2}
        d="M12 2l8 3v6c0 5-3.4 9.4-8 10.5C7.4 20.4 4 16 4 11V5l8-3z"
      />
      <path
        ref={pathRef}
        fill="none"
        stroke="var(--t-gold)"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M8.5 12.2l2.4 2.4 5.1-5.2"
        style={{
          transition: "stroke-dashoffset 0.55s cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      />
    </svg>
  );
}

function IconChat() {
  return (
    <svg width={28} height={28} viewBox="0 0 24 24" aria-hidden>
      <path
        fill="var(--t-purple)"
        d="M4 5a2 2 0 012-2h10a2 2 0 012 2v8a2 2 0 01-2 2H9l-4 3v-3H6a2 2 0 01-2-2V5z"
      />
      <path
        stroke="var(--t-gold)"
        strokeWidth={1.4}
        strokeLinecap="round"
        fill="none"
        d="M9.2 12.4l1.4 1.3 2.8-2.7"
      />
    </svg>
  );
}

function IconGlobe() {
  return (
    <svg width={28} height={28} viewBox="0 0 24 24" aria-hidden>
      <circle
        cx={12}
        cy={12}
        r={9}
        fill="none"
        stroke="rgba(139,92,246,0.35)"
        strokeWidth={1.2}
      />
      <path
        fill="none"
        stroke="var(--t-gold)"
        strokeWidth={1.6}
        strokeDasharray="3 5"
        strokeLinecap="round"
        d="M3 12h18"
        style={{
          transformOrigin: "12px 12px",
          animation: "featGlobeArc 8s linear infinite",
        }}
      />
      <path
        fill="var(--t-purple)"
        d="M12 3c-2.2 3.4-3.5 7-3.5 9s1.3 5.6 3.5 9c2.2-3.4 3.5-7 3.5-9s-1.3-5.6-3.5-9z"
        opacity={0.35}
      />
    </svg>
  );
}

function FeatureIcon({
  id,
  hovered,
}: {
  id: FeatureId;
  hovered: boolean;
}) {
  switch (id) {
    case "video":
      return (
        <IconGlow hovered={hovered}>
          <IconVideo />
        </IconGlow>
      );
    case "location":
      return (
        <IconGlow hovered={hovered}>
          <IconLocation active={hovered} />
        </IconGlow>
      );
    case "quotes":
      return (
        <IconGlow hovered={hovered}>
          <IconQuote />
        </IconGlow>
      );
    case "verified":
      return (
        <IconGlow hovered={hovered}>
          <IconShield active={hovered} />
        </IconGlow>
      );
    case "whatsapp":
      return (
        <IconGlow hovered={hovered}>
          <IconChat />
        </IconGlow>
      );
    case "global":
      return (
        <IconGlow hovered={hovered}>
          <IconGlobe />
        </IconGlow>
      );
    default:
      return null;
  }
}

export default function FeaturesSection() {
  const reduce = useReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);
  const graphRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const pulseGroupRef = useRef<SVGGElement | null>(null);
  const titleRef = useRef<HTMLHeadingElement | null>(null);
  const [headlineReveal, setHeadlineReveal] = useState(!!reduce);
  const [hoveredId, setHoveredId] = useState<FeatureId | null>(null);
  const lineTweensRef = useRef<gsap.core.Tween[]>([]);
  const velocityBoostRef = useRef(1);
  const lastScrollRef = useRef({ y: 0, t: 0 });

  const headlineWords = ["Six", "reasons", "this", "feels", "different"];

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
      start: "top 75%",
      once: true,
      onEnter: () => setHeadlineReveal(true),
    });
    return () => st.kill();
  }, [reduce]);

  useEffect(() => {
    const killList = lineTweensRef.current;
    killList.forEach((t) => t.kill());
    killList.length = 0;

    if (!pulseGroupRef.current || reduce) return;

    registerGsap();
    const g = pulseGroupRef.current;

    LINE_PATHS.forEach((line) => {
      for (let i = 0; i < 2; i++) {
        const dot = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        dot.setAttribute("r", "3");
        dot.setAttribute("fill", "var(--t-gold)");
        dot.setAttribute("opacity", "0.9");
        g.appendChild(dot);

        const tw = gsap.to(dot, {
          motionPath: {
            path: `#${line.id}`,
            align: `#${line.id}`,
            alignOrigin: [0.5, 0.5],
            autoRotate: false,
          },
          duration: 1.8,
          repeat: -1,
          repeatDelay: 2,
          ease: "none",
          delay: i * 0.9 + Math.random() * 0.4,
        });
        (tw as gsap.core.Tween & { __lineMeta?: (typeof LINE_PATHS)[number] }).__lineMeta =
          line;
        killList.push(tw);
      }
    });

    return () => {
      killList.forEach((t) => t.kill());
      killList.length = 0;
      while (g.firstChild) g.removeChild(g.firstChild);
    };
  }, [reduce]);

  useEffect(() => {
    if (reduce) return;
    const tick = () => {
      const now = performance.now();
      const y = getScrollY();
      const { y: ly, t: lt } = lastScrollRef.current;
      const dt = Math.max(1, now - lt);
      const vy = Math.abs(y - ly) / dt;
      lastScrollRef.current = { y, t: now };
      const boost = 1 + Math.min(2.2, vy * 18);
      velocityBoostRef.current = boost;
    };
    return subscribeScroll(tick);
  }, [reduce]);

  useEffect(() => {
    if (reduce) return;
    let rafId = 0;
    const tick = () => {
      const v = velocityBoostRef.current;
      lineTweensRef.current.forEach((tw) => {
        const line = (tw as gsap.core.Tween & { __lineMeta?: (typeof LINE_PATHS)[number] })
          .__lineMeta;
        const edge =
          !!hoveredId && !!line && line.boostOn.includes(hoveredId);
        const hoverMul = edge ? 2.5 : 1;
        tw.timeScale(v * hoverMul);
      });
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [reduce, hoveredId]);

  useEffect(() => {
    const section = sectionRef.current;
    const graph = graphRef.current;
    const svg = svgRef.current;
    if (!section || !graph || !svg) return;

    if (reduce) {
      gsap.set(graph, { opacity: 1, scale: 1 });
      return;
    }

    registerGsap();
    const paths = svg.querySelectorAll<SVGPathElement>(".feat-line");
    const nodes = graph.querySelectorAll<HTMLElement>(".feat-node");

    gsap.set(graph, { opacity: 0, scale: 0.92 });
    paths.forEach((p) => {
      const len = p.getTotalLength();
      p.style.strokeDasharray = `${len}`;
      p.style.strokeDashoffset = `${len}`;
    });
    gsap.set(nodes, { y: 30, opacity: 0 });

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: section,
        start: "top 75%",
        end: "+=40%",
        toggleActions: "play none none none",
      },
    });

    tl.to(graph, {
      opacity: 1,
      scale: 1,
      duration: 1.2,
      ease: "power3.out",
    });
    tl.to(
      nodes,
      { y: 0, opacity: 1, duration: 0.75, ease: "power3.out", stagger: 0.08 },
      0.15
    );
    tl.to(
      paths,
      {
        strokeDashoffset: 0,
        duration: 1.1,
        ease: "power2.inOut",
        stagger: 0.05,
      },
      0.1
    );

    return () => {
      tl.scrollTrigger?.kill();
      tl.kill();
    };
  }, [reduce]);

  let wi = 0;

  return (
    <section
      id="pricing"
      ref={sectionRef}
      className="features03"
      style={{
        position: "relative",
        width: "100%",
        padding: "var(--t-section-pad) var(--t-gutter)",
        background: "var(--t-void)",
      }}
    >
      <style>{`
        @keyframes featPinRing {
          0% { transform: scale(0.6); opacity: 0.9; }
          100% { transform: scale(1.45); opacity: 0; }
        }
        @keyframes featGlobeArc {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .features03Head {
          font-size: clamp(32px, 4.5vw, 72px);
        }
        @media (max-width: 900px) {
          .features03Graph {
            height: 900px !important;
          }
          .feat-node {
            width: min(200px, 42vw) !important;
          }
        }
      `}</style>

      <div
        style={{
          maxWidth: "var(--t-max)",
          margin: "0 auto",
          textAlign: "center",
        }}
      >
        <p
          style={{
            fontFamily: "var(--font-body)",
            fontSize: 12,
            letterSpacing: "0.28em",
            textTransform: "uppercase",
            color: "var(--t-text-3)",
            marginBottom: 16,
          }}
        >
          Why Thalatha
        </p>
        <h2
          ref={titleRef}
          className="features03Head"
          style={{
            margin: 0,
            color: "var(--t-text-1)",
            fontFamily: '"Cabinet Grotesk", var(--font-display)',
            fontWeight: 700,
          }}
        >
          {headlineWords.map((w) => (
            <span key={w} style={{ marginRight: "0.22em" }}>
              <WordDrop
                reduced={!!reduce}
                reveal={headlineReveal}
                index={wi++}
              >
                {w}
              </WordDrop>
            </span>
          ))}
        </h2>
      </div>

      <div
        ref={graphRef}
        className="features03Graph"
        style={{
          position: "relative",
          width: "100%",
          height: 700,
          marginTop: 56,
          maxWidth: "var(--t-max)",
          marginLeft: "auto",
          marginRight: "auto",
        }}
      >
        <svg
          ref={svgRef}
          className="feat-svg"
          viewBox="0 0 1000 700"
          preserveAspectRatio="xMidYMid meet"
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 0,
            width: "100%",
            height: "100%",
            pointerEvents: "none",
            overflow: "visible",
          }}
          aria-hidden
        >
          <defs>
            <filter id="featGlow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="1.2" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          {LINE_PATHS.map((line) => (
            <path
              key={line.id}
              id={line.id}
              className="feat-line"
              d={line.d}
              fill="none"
              stroke="#5B3FBF"
              strokeWidth={1}
              strokeDasharray="4 6"
              opacity={0.35}
              vectorEffect="non-scaling-stroke"
            />
          ))}
          <g ref={pulseGroupRef} filter="url(#featGlow)" />
        </svg>

        {FEATURES.map((f) => {
          const pos = NODE_LAYOUT[f.id];
          const hovered = hoveredId === f.id;
          return (
            <motion.article
              key={f.id}
              className="feat-node"
              role="group"
              aria-label={f.title}
              onHoverStart={() => setHoveredId(f.id)}
              onHoverEnd={() =>
                setHoveredId((cur) => (cur === f.id ? null : cur))
              }
              style={{
                position: "absolute",
                zIndex: 1,
                left: pos.left,
                top: pos.top,
                width: 200,
                transform: "translate(-50%, -50%)",
                padding: "28px 24px",
                borderRadius: 20,
                background: "rgba(21,15,40,0.9)",
                border: hovered
                  ? "1px solid rgba(139,92,246,0.7)"
                  : "1px solid rgba(139,92,246,0.25)",
                backdropFilter: "blur(16px)",
                WebkitBackdropFilter: "blur(16px)",
                boxShadow: hovered
                  ? "0 0 40px rgba(139,92,246,0.2)"
                  : "0 12px 40px rgba(0,0,0,0.25)",
              }}
              initial={false}
              whileHover={
                reduce
                  ? {}
                  : {
                      y: -6,
                      scale: 1.03,
                      backgroundColor: "rgba(91,63,191,0.15)",
                    }
              }
              transition={
                reduce
                  ? {}
                  : { type: "spring", stiffness: 400, damping: 28, mass: 0.85 }
              }
            >
              <FeatureIcon id={f.id} hovered={hovered} />
              <h3
                style={{
                  margin: 0,
                  fontFamily: '"Cabinet Grotesk", var(--font-display)',
                  fontWeight: 600,
                  fontSize: 16,
                  color: "var(--t-text-1)",
                  lineHeight: 1.2,
                }}
              >
                {f.title}
              </h3>
              <p
                style={{
                  margin: "10px 0 0",
                  fontFamily: "var(--font-body)",
                  fontSize: 14,
                  lineHeight: 1.6,
                  color: "var(--t-text-2)",
                  display: "-webkit-box",
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: "vertical" as const,
                  overflow: "hidden",
                }}
              >
                {f.desc}
              </p>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
}
