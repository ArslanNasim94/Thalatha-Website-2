"use client";

import dynamic from "next/dynamic";
import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { registerGsap, ScrollTrigger } from "@/lib/gsap-config";
import { SERVICES_ORBIT_LIST } from "@/components/webgl/services-orbit-data";

const ServicesOrbitCanvas = dynamic(
  () =>
    import("@/components/webgl/ServicesOrbit").then((m) => m.ServicesOrbit),
  { ssr: false, loading: () => <div style={{ height: 600, width: "100%" }} aria-hidden /> }
);

const wordSpring = { type: "spring" as const, stiffness: 120, damping: 14 };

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
              : { ...wordSpring, delay: index * 0.1 }
        }
      >
        {children}
      </motion.span>
    </span>
  );
}

export default function ServicesOrbitSection() {
  const reduce = useReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);
  const titleRef = useRef<HTMLHeadingElement | null>(null);
  const [headlineReveal, setHeadlineReveal] = useState(!!reduce);

  const titleWords = ["Every", "home", "need.", "One", "app."];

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

  return (
    <section
      id="services"
      ref={sectionRef}
      style={{
        position: "relative",
        width: "100%",
        padding: "var(--t-section-pad) var(--t-gutter)",
        background: "var(--t-void)",
      }}
    >
      <div
        style={{
          maxWidth: "var(--t-max)",
          margin: "0 auto",
        }}
      >
        <p
          style={{
            margin: 0,
            fontFamily: '"Cabinet Grotesk", var(--font-display)',
            fontWeight: 600,
            fontSize: 13,
            letterSpacing: "0.22em",
            textTransform: "uppercase",
            color: "var(--t-text-3)",
          }}
        >
          What we fix
        </p>
        <h2
          ref={titleRef}
          style={{
            margin: "14px 0 0",
            fontSize: "clamp(32px, 5vw, 56px)",
            color: "var(--t-text-1)",
            maxWidth: 900,
          }}
        >
          {titleWords.map((w, i) => (
            <span key={`${w}-${i}`} style={{ marginRight: "0.22em" }}>
              <WordDrop index={i} reduced={!!reduce} reveal={headlineReveal}>
                {w}
              </WordDrop>
            </span>
          ))}
        </h2>

        <div style={{ marginTop: 36 }}>
          <ServicesOrbitCanvas reducedMotion={!!reduce} />
        </div>

        <div
          className="svc05-pills"
          style={{
            marginTop: 20,
            display: "none",
            gap: 10,
            overflowX: "auto",
            paddingBottom: 6,
            WebkitOverflowScrolling: "touch",
            scrollbarWidth: "none",
            msOverflowStyle: "none",
          }}
        >
          <style>{`
            @media (max-width: 900px) {
              .svc05-pills { display: flex !important; }
            }
            .svc05-pills::-webkit-scrollbar { display: none; }
          `}</style>
          {SERVICES_ORBIT_LIST.map((s) => (
            <span
              key={s.id}
              style={{
                flex: "0 0 auto",
                padding: "10px 16px",
                borderRadius: 999,
                border: "1px solid rgba(139,92,246,0.22)",
                background: "rgba(21,15,40,0.55)",
                fontFamily: "var(--font-body)",
                fontSize: 13,
                fontWeight: 600,
                color: "var(--t-text-2)",
              }}
            >
              {s.name}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
