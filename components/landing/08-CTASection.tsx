"use client";

import dynamic from "next/dynamic";
import { motion, useReducedMotion } from "framer-motion";
import { useCallback, useRef, useState, type MouseEvent, type ReactNode } from "react";
import type { AuroraRipple } from "@/components/webgl/AuroraBackground";

const AuroraCanvas = dynamic(
  () => import("@/components/webgl/AuroraBackground").then((m) => m.AuroraBackground),
  { ssr: false, loading: () => <div style={{ position: "absolute", inset: 0, background: "#06040f" }} aria-hidden /> }
);

function AppleGlyph() {
  return (
    <svg width={22} height={22} viewBox="0 0 24 24" aria-hidden>
      <path
        fill="currentColor"
        d="M16.1 12.9c-.1-1.1 1-1.7 1.1-1.8-.6-.9-1.5-1-1.8-1-1.5-.1-2.9.9-3.6.9-.8 0-1.9-.4-2.5-.4-1.3 0-2.5.8-3.1 2-.9 1.6-.2 4 .6 5.3.4.7 1 1.5 1.7 1.5.7 0 .9-.4 1.7-.4s1 .4 1.7.4c.7 0 1.2-.6 1.7-1.2.5-.7 1-1.5 1.3-2.3-2.3-.9-2.4-4.3-2.4-4.6zM13.3 5.2c.8-1 1.3-2.3 1.2-3.6-1.1 0-2.5.7-3.3 1.6-.7.8-1.4 2.1-1.2 3.4 1.3.1 2.5-.6 3.3-1.4z"
      />
    </svg>
  );
}

function PlayGlyph() {
  return (
    <svg width={22} height={22} viewBox="0 0 24 24" aria-hidden>
      <path fill="#EA4335" d="M2.5 3.2 12 12.5 12 11.3 2.5 2.1z" />
      <path fill="#FBBC04" d="M2.5 20.9 12 12.7v-1.2L2.5 2.1z" />
      <path fill="#34A853" d="M12 12.7l9.5 8.2-9.5-5.5z" />
      <path fill="#4285F4" d="M12 11.3l9.5-8.1L12 6.8z" />
    </svg>
  );
}

function DownloadButton({
  href,
  variant,
  labelSmall,
  labelLarge,
  icon,
  onRipple,
}: {
  href: string;
  variant: "apple" | "play";
  labelSmall: string;
  labelLarge: string;
  icon: ReactNode;
  onRipple: (clientX: number, clientY: number) => void;
}) {
  const wrapRef = useRef<HTMLAnchorElement | null>(null);
  const [ripples, setRipples] = useState<{ id: number; x: number; y: number }[]>([]);
  const nextId = useRef(0);

  const onClick = useCallback(
    (e: MouseEvent<HTMLAnchorElement>) => {
      const el = wrapRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      onRipple(e.clientX, e.clientY);
      const id = nextId.current++;
      setRipples((prev) => [...prev, { id, x: e.clientX - r.left, y: e.clientY - r.top }]);
      window.setTimeout(() => {
        setRipples((prev) => prev.filter((x) => x.id !== id));
      }, 900);
    },
    [onRipple]
  );

  const hoverBorder =
    variant === "apple" ? "rgba(232,201,122,0.6)" : "rgba(139,92,246,0.55)";
  const hoverBg = variant === "apple" ? "rgba(232,201,122,0.06)" : "rgba(139,92,246,0.08)";

  return (
    <a
      ref={wrapRef}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={onClick}
      style={{
        position: "relative",
        display: "inline-flex",
        alignItems: "center",
        gap: 14,
        padding: "16px 32px",
        borderRadius: 16,
        overflow: "hidden",
        background: "rgba(255,255,255,0.05)",
        border: "1px solid rgba(255,255,255,0.2)",
        backdropFilter: "blur(20px) saturate(180%)",
        WebkitBackdropFilter: "blur(20px) saturate(180%)",
        color: "#fff",
        transition: "border-color 0.25s var(--ease-signature), background 0.25s var(--ease-signature)",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = hoverBorder;
        e.currentTarget.style.background = hoverBg;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = "rgba(255,255,255,0.2)";
        e.currentTarget.style.background = "rgba(255,255,255,0.05)";
      }}
    >
      {ripples.map((r) => (
        <motion.span
          key={r.id}
          initial={{ scale: 0, opacity: 1 }}
          animate={{ scale: 8, opacity: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          style={{
            position: "absolute",
            left: r.x,
            top: r.y,
            width: 48,
            height: 48,
            marginLeft: -24,
            marginTop: -24,
            borderRadius: "50%",
            background: "rgba(232,201,122,0.3)",
            mixBlendMode: "screen",
            pointerEvents: "none",
            zIndex: 1,
          }}
        />
      ))}
      <span style={{ position: "relative", zIndex: 2, display: "inline-flex", alignItems: "center", gap: 14 }}>
        {icon}
        <span style={{ textAlign: "left" }}>
          <span
            style={{
              display: "block",
              fontFamily: "var(--font-body)",
              fontSize: 11,
              letterSpacing: "0.06em",
              color: "rgba(245,243,255,0.65)",
            }}
          >
            {labelSmall}
          </span>
          <span
            style={{
              display: "block",
              fontFamily: '"Cabinet Grotesk", var(--font-display)',
              fontWeight: 700,
              fontSize: 18,
              marginTop: 2,
            }}
          >
            {labelLarge}
          </span>
        </span>
      </span>
    </a>
  );
}

export default function CTASection() {
  const reduce = useReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);
  const [ripples, setRipples] = useState<AuroraRipple[]>([]);

  const pushShaderRipple = useCallback((clientX: number, clientY: number) => {
    const r = sectionRef.current?.getBoundingClientRect();
    if (!r) return;
    const nx = (clientX - r.left) / r.width;
    const ny = (clientY - r.top) / r.height;
    setRipples((prev) => {
      const next = [...prev, { x: nx, y: ny, start: performance.now() }];
      return next.slice(-8);
    });
  }, []);

  return (
    <section
      ref={sectionRef}
      style={{
        position: "relative",
        minHeight: "100vh",
        width: "100%",
        overflow: "hidden",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "clamp(72px, 10vw, 120px) var(--t-gutter)",
      }}
    >
      <AuroraCanvas ripples={ripples} reducedMotion={!!reduce} />

      <div
        style={{
          position: "relative",
          zIndex: 2,
          width: "100%",
          maxWidth: 920,
          margin: "0 auto",
          textAlign: "center",
          pointerEvents: "none",
        }}
      >
        <div style={{ pointerEvents: "auto" }}>
          <p
            style={{
              margin: 0,
              fontFamily: '"Cabinet Grotesk", var(--font-display)',
              fontWeight: 600,
              fontSize: 13,
              letterSpacing: "0.22em",
              textTransform: "uppercase",
              color: "rgba(245,243,255,0.55)",
            }}
          >
            Available now
          </p>

          <h2
            style={{
              margin: "18px 0 0",
              fontFamily: '"Cabinet Grotesk", var(--font-display)',
              fontWeight: 900,
              fontSize: "8vw",
              lineHeight: 0.95,
              letterSpacing: "-0.03em",
              color: "#fff",
            }}
          >
            Your home. Sorted.
          </h2>

          <p
            style={{
              margin: "22px auto 0",
              maxWidth: 500,
              fontFamily: "var(--font-body)",
              fontSize: 18,
              lineHeight: 1.55,
              color: "var(--t-text-2)",
              whiteSpace: "pre-line",
            }}
          >
            {"Join 50,000 Kuwaitis who stopped explaining\nand started showing."}
          </p>

          <div
            style={{
              marginTop: 36,
              display: "flex",
              flexWrap: "wrap",
              gap: 18,
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <DownloadButton
              href="https://apps.apple.com/"
              variant="apple"
              labelSmall="Download on the"
              labelLarge="App Store"
              icon={<AppleGlyph />}
              onRipple={pushShaderRipple}
            />
            <DownloadButton
              href="https://play.google.com/store"
              variant="play"
              labelSmall="Get it on"
              labelLarge="Google Play"
              icon={<PlayGlyph />}
              onRipple={pushShaderRipple}
            />
          </div>

          <p
            style={{
              marginTop: 28,
              fontFamily: "var(--font-body)",
              fontSize: 13,
              color: "var(--t-text-3)",
            }}
          >
            50,000+ Downloads &nbsp;·&nbsp; 4.9/5 Rating &nbsp;·&nbsp; Kuwait&apos;s #1 Home Services App
          </p>
        </div>
      </div>
    </section>
  );
}
