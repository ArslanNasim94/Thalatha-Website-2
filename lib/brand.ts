/**
 * THALATHA — Brand source of truth.
 * Sacred. Do not mutate at runtime. Sections import from here only.
 */

export const BRAND = {
  name: "Thalatha",
  arabic: "ثلاثة",
  meaning: "Three",
  origin: "Kuwait City",
  positioning: "The Apple of home services",
  tagline: "Three taps. One home. Effortless.",
} as const;

export const COLOR = {
  void: "#06040F",
  deep: "#0D0818",
  surface: "#150F28",
  border: "rgba(139, 92, 246, 0.18)",
  purple: "#5B3FBF",
  violet: "#7C3AED",
  glow: "#8B5CF6",
  pale: "#A78BFA",
  mist: "#DDD6FE",
  gold: "#E8C97A",
  text1: "#F5F3FF",
  text2: "#A99CC2",
  text3: "#6B5FA0",
} as const;

/**
 * Easings — every motion in the app should resolve to one of these.
 * Inertia is god. Overshoot is soul.
 */
export const EASE = {
  // Primary — silky, signature ease for page-level reveals.
  signature: [0.16, 1, 0.3, 1] as const, // expo.out feel
  // Sharp arrival, soft settle. Use for incoming UI.
  arrive: [0.22, 1, 0.36, 1] as const,
  // Heavy retreat — for elements leaving the viewport.
  retreat: [0.7, 0, 0.84, 0] as const,
  // Soulful overshoot — for hero text, CTAs.
  overshoot: [0.34, 1.56, 0.64, 1] as const,
  // Linear, only for shaders / loops.
  linear: [0, 0, 1, 1] as const,
} as const;

/** GSAP-string equivalents for the same curves. */
export const GSAP_EASE = {
  signature: "expo.out",
  arrive: "power4.out",
  retreat: "power3.in",
  overshoot: "back.out(1.6)",
  linear: "none",
} as const;

export const DURATION = {
  micro: 0.2,
  fast: 0.4,
  base: 0.7,
  slow: 1.2,
  cinematic: 1.8,
} as const;

export const SCROLL = {
  // Lenis lerp + duration. Tuned for a heavy, premium glide.
  lerp: 0.085,
  duration: 1.4,
  wheelMultiplier: 1.0,
  touchMultiplier: 1.6,
} as const;

export const LAYOUT = {
  maxWidth: 1480, // px — generous, never goes edge-to-edge except for media
  gutter: 32, // px
  sectionPad: 160, // px vertical breathing room
} as const;

/**
 * Copy strings — kept here so design and content stay aligned across sections.
 * Sections will pull from here when they're built.
 */
export const COPY = {
  loader: {
    wordmark: "THALATHA",
    sub: "ثلاثة",
  },
  nav: ["How it works", "Services", "Pricing", "App"] as const,
  hero: {
    eyebrow: "KUWAIT  ·  HOME SERVICES, REIMAGINED",
    title: ["Three taps.", "One home.", "Effortless."],
    body:
      "From a quiet AC fix to a full home reset — Thalatha brings vetted craftspeople to your door, on your time, in three taps.",
    cta: "Open the app",
    ctaSecondary: "How it works",
  },
} as const;

export type BrandColor = keyof typeof COLOR;
