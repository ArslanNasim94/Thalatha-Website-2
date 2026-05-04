"use client";

import dynamic from "next/dynamic";
import { useReducedMotion } from "framer-motion";
import { useLayoutEffect, useRef, useState } from "react";

const RefractionPhonesCanvas = dynamic(
  () =>
    import("@/components/webgl/RefractionPhones").then((m) => m.RefractionPhones),
  { ssr: false, loading: () => <div style={{ height: 700, width: "100%" }} aria-hidden /> }
);

function AppStoreBadge() {
  return (
    <a
      href="https://apps.apple.com/"
      target="_blank"
      rel="noopener noreferrer"
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 10,
        padding: "12px 20px",
        borderRadius: 14,
        border: "1px solid rgba(139,92,246,0.25)",
        background: "rgba(21,15,40,0.65)",
        color: "var(--t-text-1)",
        transition: "border-color 0.25s var(--ease-signature), transform 0.25s var(--ease-signature)",
      }}
    >
      <svg width={22} height={22} viewBox="0 0 24 24" aria-hidden>
        <path
          fill="currentColor"
          d="M16.1 12.9c-.1-1.1 1-1.7 1.1-1.8-.6-.9-1.5-1-1.8-1-1.5-.1-2.9.9-3.6.9-.8 0-1.9-.4-2.5-.4-1.3 0-2.5.8-3.1 2-.9 1.6-.2 4 .6 5.3.4.7 1 1.5 1.7 1.5.7 0 .9-.4 1.7-.4s1 .4 1.7.4c.7 0 1.2-.6 1.7-1.2.5-.7 1-1.5 1.3-2.3-2.3-.9-2.4-4.3-2.4-4.6zM13.3 5.2c.8-1 1.3-2.3 1.2-3.6-1.1 0-2.5.7-3.3 1.6-.7.8-1.4 2.1-1.2 3.4 1.3.1 2.5-.6 3.3-1.4z"
        />
      </svg>
      <span style={{ textAlign: "left" }}>
        <span
          style={{
            display: "block",
            fontFamily: "var(--font-body)",
            fontSize: 11,
            letterSpacing: "0.04em",
            color: "var(--t-text-3)",
          }}
        >
          Download on the
        </span>
        <span
          style={{
            display: "block",
            fontFamily: '"Cabinet Grotesk", var(--font-display)',
            fontWeight: 700,
            fontSize: 16,
            marginTop: 2,
          }}
        >
          App Store
        </span>
      </span>
    </a>
  );
}

function PlayStoreBadge() {
  return (
    <a
      href="https://play.google.com/store"
      target="_blank"
      rel="noopener noreferrer"
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 10,
        padding: "12px 20px",
        borderRadius: 14,
        border: "1px solid rgba(139,92,246,0.25)",
        background: "rgba(21,15,40,0.65)",
        color: "var(--t-text-1)",
        transition: "border-color 0.25s var(--ease-signature), transform 0.25s var(--ease-signature)",
      }}
    >
      <svg width={22} height={22} viewBox="0 0 24 24" aria-hidden>
        <path fill="#EA4335" d="M2.5 3.2 12 12.5 12 11.3 2.5 2.1z" />
        <path fill="#FBBC04" d="M2.5 20.9 12 12.7v-1.2L2.5 2.1z" />
        <path fill="#34A853" d="M12 12.7l9.5 8.2-9.5-5.5z" />
        <path fill="#4285F4" d="M12 11.3l9.5-8.1L12 6.8z" />
      </svg>
      <span style={{ textAlign: "left" }}>
        <span
          style={{
            display: "block",
            fontFamily: "var(--font-body)",
            fontSize: 11,
            letterSpacing: "0.04em",
            color: "var(--t-text-3)",
          }}
        >
          Get it on
        </span>
        <span
          style={{
            display: "block",
            fontFamily: '"Cabinet Grotesk", var(--font-display)',
            fontWeight: 700,
            fontSize: 16,
            marginTop: 2,
          }}
        >
          Google Play
        </span>
      </span>
    </a>
  );
}

export default function AppShowcaseSection() {
  const reduce = useReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);
  const [scrollEl, setScrollEl] = useState<HTMLElement | null>(null);

  useLayoutEffect(() => {
    setScrollEl(sectionRef.current);
  }, []);

  return (
    <section
      id="app"
      ref={sectionRef}
      style={{
        position: "relative",
        width: "100%",
        padding: "var(--t-section-pad) var(--t-gutter)",
        background: "var(--t-void)",
      }}
    >
      <div style={{ maxWidth: "var(--t-max)", margin: "0 auto" }}>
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
          Live screenshots
        </p>
        <h2
          style={{
            margin: "14px 0 0",
            fontSize: "clamp(32px, 5vw, 56px)",
            color: "var(--t-text-1)",
            maxWidth: 900,
          }}
        >
          The app that speaks for itself
        </h2>

        <div style={{ marginTop: 40, width: "100%" }}>
          <RefractionPhonesCanvas reducedMotion={!!reduce} scrollTriggerEl={scrollEl} />
        </div>

        <div
          style={{
            marginTop: 32,
            display: "flex",
            flexWrap: "wrap",
            gap: 16,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <AppStoreBadge />
          <PlayStoreBadge />
        </div>
      </div>
    </section>
  );
}
