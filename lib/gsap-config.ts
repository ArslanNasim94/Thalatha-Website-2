"use client";

/**
 * Centralised GSAP setup. Importing this module from any client component
 * registers plugins exactly once and pins our default eases / durations.
 *
 * Sections should never call `gsap.registerPlugin` themselves.
 */

import { gsap } from "gsap";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { GSAP_EASE, DURATION } from "@/lib/brand";

let registered = false;

export function registerGsap(): typeof gsap {
  if (registered || typeof window === "undefined") return gsap;
  registered = true;

  gsap.registerPlugin(ScrollTrigger, MotionPathPlugin);

  gsap.defaults({
    ease: GSAP_EASE.signature,
    duration: DURATION.base,
  });

  // ScrollTrigger should respect the user's reduced-motion preference.
  ScrollTrigger.config({
    ignoreMobileResize: true,
  });

  return gsap;
}

export { gsap, ScrollTrigger, GSAP_EASE, DURATION };
