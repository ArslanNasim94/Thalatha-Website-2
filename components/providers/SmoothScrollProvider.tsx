"use client";

/**
 * SmoothScrollProvider
 * ────────────────────
 * Boots Lenis via `initLenis` so GSAP's ticker drives `lenis.raf` and
 * ScrollTrigger stays in sync. Stays stopped until `boot:complete`.
 */

import { useEffect, useRef } from "react";
import type Lenis from "lenis";
import { initLenis } from "@/lib/lenis-config";

export function SmoothScrollProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const disposeRef = useRef<(() => void) | null>(null);
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    const { lenis, dispose } = initLenis();
    lenisRef.current = lenis;
    disposeRef.current = dispose;

    lenis.stop();

    (window as unknown as { __lenis?: Lenis }).__lenis = lenis;

    const onBoot = () => lenis.start();
    window.addEventListener("boot:complete", onBoot);

    return () => {
      window.removeEventListener("boot:complete", onBoot);
      dispose();
      lenisRef.current = null;
      disposeRef.current = null;
      delete (window as unknown as { __lenis?: Lenis }).__lenis;
    };
  }, []);

  return <>{children}</>;
}
