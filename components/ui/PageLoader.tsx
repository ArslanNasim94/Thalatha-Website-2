"use client";

/**
 * PageLoader — three-phase boot curtain
 * 1) Logo springs in (0–800ms)
 * 2) Gold progress bar tracks fonts + window load (800–1800ms)
 * 3) Logo + bar scale up and fade; unmount via AnimatePresence + `boot:complete`
 */

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { BRAND } from "@/lib/brand";

const PHASE1_MS = 800;
const PHASE2_END_MS = 1800;

function collectBootPromises(): Promise<unknown>[] {
  const tasks: Promise<unknown>[] = [];

  if (typeof document !== "undefined" && document.fonts?.ready) {
    tasks.push(document.fonts.ready);
  }

  tasks.push(
    new Promise<void>((resolve) => {
      if (document.readyState === "complete") resolve();
      else window.addEventListener("load", () => resolve(), { once: true });
    })
  );

  return tasks;
}

export function PageLoader() {
  const [visible, setVisible] = useState(true);
  const [exiting, setExiting] = useState(false);
  const [showBar, setShowBar] = useState(false);
  const [barRatio, setBarRatio] = useState(0);
  const loadRef = useRef(0);
  const bootStartRef = useRef(0);

  useEffect(() => {
    if (typeof window === "undefined") return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setVisible(false);
      return;
    }

    bootStartRef.current = performance.now();
    document.documentElement.style.overflow = "hidden";

    const promises = collectBootPromises();
    let cancelled = false;
    let settled = 0;

    const bump = () => {
      settled += 1;
      if (cancelled) return;
      loadRef.current = settled / promises.length;
    };

    promises.forEach((p) => {
      void p.then(bump).catch(bump);
    });

    const tBarReveal = window.setTimeout(() => {
      if (cancelled) return;
      setShowBar(true);
    }, PHASE1_MS);

    let raf = 0;
    const phase2EndAbs = bootStartRef.current + PHASE2_END_MS;
    const phase2StartAbs = bootStartRef.current + PHASE1_MS;
    const span = PHASE2_END_MS - PHASE1_MS;

    const barLoop = () => {
      if (cancelled) return;
      const now = performance.now();
      const t = Math.max(0, now - phase2StartAbs);
      const timeEase = Math.min(1, t / span);
      const timeVisual = 1 - Math.pow(1 - timeEase, 1.35);
      const combined = Math.max(timeVisual * 0.9, loadRef.current);
      setBarRatio(Math.min(1, combined));

      if (now < phase2EndAbs) {
        raf = requestAnimationFrame(barLoop);
      }
    };

    const tBarLoop = window.setTimeout(() => {
      if (cancelled) return;
      raf = requestAnimationFrame(barLoop);
    }, PHASE1_MS);

    const tExit = window.setTimeout(() => {
      if (cancelled) return;
      setExiting(true);
    }, PHASE2_END_MS);

    return () => {
      cancelled = true;
      window.clearTimeout(tBarReveal);
      window.clearTimeout(tBarLoop);
      window.clearTimeout(tExit);
      cancelAnimationFrame(raf);
      document.documentElement.style.overflow = "";
    };
  }, []);

  useEffect(() => {
    if (!exiting) return;
    const t = window.setTimeout(() => setVisible(false), 540);
    return () => window.clearTimeout(t);
  }, [exiting]);

  const logoSpring = {
    type: "spring" as const,
    stiffness: 220,
    damping: 18,
    mass: 0.85,
  };

  return (
    <AnimatePresence
      onExitComplete={() => {
        window.dispatchEvent(new CustomEvent("boot:complete"));
        document.documentElement.style.overflow = "";
      }}
    >
      {visible && (
        <motion.div
          key="page-loader"
          role="status"
          aria-live="polite"
          aria-label={`Loading ${BRAND.name}`}
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 10000,
            background: "#000000",
            display: "grid",
            placeContent: "center",
            pointerEvents: exiting ? "none" : "auto",
          }}
        >
          <motion.div
            initial={false}
            animate={
              exiting
                ? { scale: 3, opacity: 0 }
                : { scale: 1, opacity: 1 }
            }
            transition={
              exiting
                ? { duration: 0.5, ease: [0.16, 1, 0.3, 1] }
                : logoSpring
            }
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 28,
              padding: "0 24px",
            }}
          >
            <motion.span
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={logoSpring}
              style={{
                fontFamily:
                  '"Cabinet Grotesk", var(--font-display), system-ui, sans-serif',
                fontWeight: 700,
                fontSize: "clamp(36px, 8vw, 64px)",
                letterSpacing: "-0.03em",
                color: "var(--t-text-1)",
              }}
            >
              {BRAND.name}
            </motion.span>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: showBar ? 1 : 0 }}
              transition={{ duration: 0.22 }}
              style={{
                width: "min(280px, 72vw)",
                height: 3,
                borderRadius: 999,
                background: "rgba(255,255,255,0.08)",
                overflow: "hidden",
              }}
            >
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: barRatio }}
                transition={{ duration: 0.06, ease: "linear" }}
                style={{
                  height: "100%",
                  width: "100%",
                  transformOrigin: "left center",
                  background: "var(--t-gold)",
                }}
              />
            </motion.div>
          </motion.div>

          <span className="sr-only">Loading</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
