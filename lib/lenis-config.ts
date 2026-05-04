import type { LenisOptions } from "lenis";
import Lenis from "lenis";
import { SCROLL } from "@/lib/brand";
import { gsap, registerGsap, ScrollTrigger } from "@/lib/gsap-config";

/**
 * Lenis options — tuned for a heavy, premium glide.
 * Reduced-motion users get instant scroll (handled in the provider).
 */
export const lenisOptions: LenisOptions = {
  duration: SCROLL.duration,
  lerp: SCROLL.lerp,
  wheelMultiplier: SCROLL.wheelMultiplier,
  touchMultiplier: SCROLL.touchMultiplier,
  smoothWheel: true,
  syncTouch: false,
  easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
};

export type LenisController = {
  lenis: Lenis;
  /** Remove GSAP ticker hook, ScrollTrigger bridge, and destroy Lenis. */
  dispose: () => void;
};

/**
 * Boots Lenis and syncs it with GSAP's ticker so ScrollTrigger reads the same
 * smooth scroll clock (no jitter between Lenis and ScrollTrigger).
 */
export function initLenis(overrides?: Partial<LenisOptions>): LenisController {
  registerGsap();

  const lenis = new Lenis({ ...lenisOptions, ...overrides });

  const tick = (time: number) => {
    lenis.raf(time * 1000);
  };

  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);

  lenis.on("scroll", ScrollTrigger.update);

  const dispose = () => {
    gsap.ticker.remove(tick);
    lenis.off("scroll", ScrollTrigger.update);
    lenis.destroy();
  };

  return { lenis, dispose };
}
