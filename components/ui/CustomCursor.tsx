"use client";

/**
 * CustomCursor (desktop / fine pointer only)
 * ────────────────────────────────────────────
 * • Dot — 8px, tracks pointer 1:1.
 * • Ring — 36px, lerped (0.12), scales / colors on intent.
 * • Interactive targets: dot hides; ring becomes large gold ring.
 * • Canvas (Three.js): ring “blobs” + subtle breathing scale.
 */

import { useEffect, useRef } from "react";

const RING_SIZE = 36;
const DOT_SIZE = 8;
const LERP = 0.12;

type CursorMode = "default" | "interactive" | "webgl";

export function CustomCursor() {
  const ringRef = useRef<HTMLDivElement | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    if (window.matchMedia("(hover: none), (pointer: coarse)").matches) {
      return;
    }

    const ring = ringRef.current;
    const dot = dotRef.current;
    if (!ring || !dot) return;

    const target = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const ringPos = { x: target.x, y: target.y };
    let mode: CursorMode = "default";

    const setMode = (next: CursorMode) => {
      if (mode === next) return;
      mode = next;
      ring.dataset.mode = next;
      dot.dataset.mode = next;
    };

    const resolveModeFromEl = (el: Element | null): CursorMode => {
      if (!el || !(el instanceof HTMLElement)) return "default";
      if (el.closest("canvas")) return "webgl";
      if (
        el.closest(
          "a, button, [data-cursor], [role='button'], input, textarea, select"
        )
      ) {
        return "interactive";
      }
      return "default";
    };

    const onMove = (e: PointerEvent) => {
      target.x = e.clientX;
      target.y = e.clientY;

      const under = document.elementFromPoint(e.clientX, e.clientY);
      setMode(resolveModeFromEl(under));

      const dotScale = mode === "interactive" ? 0 : 1;
      dot.style.transform = `translate3d(${target.x - DOT_SIZE / 2}px, ${
        target.y - DOT_SIZE / 2
      }px, 0) scale(${dotScale})`;
    };

    const onLeaveWindow = () => setMode("default");

    let rafId = 0;
    const tick = () => {
      const now = performance.now() / 1000;

      ringPos.x += (target.x - ringPos.x) * LERP;
      ringPos.y += (target.y - ringPos.y) * LERP;

      let ringScale = 1;
      let borderRadius = "50%";

      if (mode === "interactive") {
        ringScale = 2.2;
      } else if (mode === "webgl") {
        ringScale = 0.95 + (Math.sin(now * 1.65) * 0.5 + 0.5) * 0.1;
        const brX = 42 + Math.sin(now * 2.1) * 10;
        const brY = 58 + Math.cos(now * 1.9) * 12;
        borderRadius = `${brX}% ${100 - brX}% ${brY}% ${100 - brY}% / ${
          58 + Math.sin(now) * 8
        }% ${42 - Math.sin(now) * 8}% ${52 + Math.cos(now * 1.3) * 6}% ${
          48 - Math.cos(now * 1.3) * 6
        }%`;
      }

      ring.style.borderRadius = borderRadius;
      ring.style.transform = `translate3d(${
        ringPos.x - RING_SIZE / 2
      }px, ${ringPos.y - RING_SIZE / 2}px, 0) scale(${ringScale})`;

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerout", onLeaveWindow, { passive: true });
    window.addEventListener("blur", onLeaveWindow);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerout", onLeaveWindow);
      window.removeEventListener("blur", onLeaveWindow);
    };
  }, []);

  return (
    <>
      <div
        ref={ringRef}
        aria-hidden
        className="t-cursor-ring"
        data-mode="default"
      />
      <div ref={dotRef} aria-hidden className="t-cursor-dot" data-mode="default" />

      <style jsx global>{`
        .t-cursor-ring,
        .t-cursor-dot {
          position: fixed;
          top: 0;
          left: 0;
          pointer-events: none;
          z-index: 9999;
          will-change: transform;
        }

        .t-cursor-dot {
          width: ${DOT_SIZE}px;
          height: ${DOT_SIZE}px;
          border-radius: 50%;
          background: var(--t-glow);
        }

        .t-cursor-ring {
          width: ${RING_SIZE}px;
          height: ${RING_SIZE}px;
          border: 1.5px solid rgba(139, 92, 246, 0.6);
          border-radius: 50%;
          box-sizing: border-box;
          transition: border-color 0.2s ease, background 0.2s ease;
        }

        .t-cursor-ring[data-mode="interactive"] {
          border-color: var(--t-gold);
          background: rgba(232, 201, 122, 0.06);
        }

        .t-cursor-ring[data-mode="webgl"] {
          border-color: rgba(139, 92, 246, 0.75);
          background: rgba(91, 63, 191, 0.08);
        }

        @media (hover: none), (pointer: coarse) {
          .t-cursor-ring,
          .t-cursor-dot {
            display: none !important;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .t-cursor-ring,
          .t-cursor-dot {
            display: none !important;
          }
        }
      `}</style>
    </>
  );
}
