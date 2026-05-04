"use client";

/**
 * 01-Navbar — “The floating membrane”
 * Transparent until 60px scroll; then glass panel + border.
 */

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { gsap } from "gsap";
import { useCallback, useEffect, useRef, useState } from "react";
import type Lenis from "lenis";
import { BRAND } from "@/lib/brand";
import { registerGsap } from "@/lib/gsap-config";

const LINKS = [
  { href: "#how-it-works", label: "How it works" },
  { href: "#services", label: "Services" },
  { href: "#pricing", label: "Pricing" },
  { href: "#app", label: "App" },
] as const;

const SECTION_IDS = ["hero", ...LINKS.map((l) => l.href.slice(1))] as const;

function getScrollY(): number {
  if (typeof window === "undefined") return 0;
  const lenis = (window as unknown as { __lenis?: Lenis }).__lenis;
  if (lenis && typeof lenis.animatedScroll === "number") {
    return lenis.animatedScroll;
  }
  return window.scrollY || document.documentElement.scrollTop;
}

function ThalathaMark({
  markRef,
}: {
  markRef: React.RefObject<SVGSVGElement | null>;
}) {
  return (
    <svg
      ref={markRef}
      width="28"
      height="28"
      viewBox="0 0 28 28"
      aria-hidden
      style={{ flexShrink: 0 }}
    >
      <line
        x1="14"
        y1="5"
        x2="6"
        y2="20"
        stroke="var(--t-glow)"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <line
        x1="14"
        y1="5"
        x2="22"
        y2="20"
        stroke="var(--t-glow)"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <line
        x1="6"
        y1="20"
        x2="22"
        y2="20"
        stroke="var(--t-glow)"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <circle cx="14" cy="5" r="2.4" fill="var(--t-glow)" />
      <circle cx="6" cy="20" r="2.4" fill="var(--t-glow)" />
      <circle cx="22" cy="20" r="2.4" fill="var(--t-glow)" />
    </svg>
  );
}

export default function Navbar() {
  const [membrane, setMembrane] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeId, setActiveId] = useState<string>("hero");
  const orbitTween = useRef<ReturnType<typeof gsap.to> | null>(null);
  const markRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    registerGsap();
  }, []);

  const refreshScroll = useCallback(() => {
    setMembrane(getScrollY() > 60);

    const y = getScrollY() + 140;
    let current = "hero";
    for (const id of SECTION_IDS) {
      const el = document.getElementById(id);
      if (!el) continue;
      const top = el.getBoundingClientRect().top + getScrollY();
      if (top <= y) current = id;
    }
    setActiveId(current);
  }, []);

  useEffect(() => {
    let lenisOff: (() => void) | undefined;
    const attachLenis = () => {
      lenisOff?.();
      const lenis = (window as unknown as { __lenis?: Lenis }).__lenis;
      lenisOff = lenis?.on?.("scroll", refreshScroll);
    };

    attachLenis();
    const onBoot = () => attachLenis();
    window.addEventListener("boot:complete", onBoot);
    window.addEventListener("scroll", refreshScroll, { passive: true });
    refreshScroll();

    return () => {
      window.removeEventListener("boot:complete", onBoot);
      window.removeEventListener("scroll", refreshScroll);
      lenisOff?.();
    };
  }, [refreshScroll]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const onLogoHover = () => {
    const el = markRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    orbitTween.current?.kill();
    gsap.set(el, { rotation: 0, transformOrigin: "50% 50%" });
    orbitTween.current = gsap.to(el, {
      rotation: 360,
      duration: 0.6,
      ease: "power2.inOut",
      onComplete: () => {
        gsap.set(el, { rotation: 0 });
      },
    });
  };

  const lineTransition = { duration: 0.32, ease: [0.16, 1, 0.3, 1] as const };

  return (
    <>
      <header
        className="nav01"
        data-membrane={membrane ? "on" : "off"}
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 170,
          transition:
            "background 400ms cubic-bezier(0.16, 1, 0.3, 1), backdrop-filter 400ms cubic-bezier(0.16, 1, 0.3, 1), border-color 400ms cubic-bezier(0.16, 1, 0.3, 1)",
        }}
      >
        <div
          className="nav01__inner"
          style={{
            maxWidth: "var(--t-max)",
            margin: "0 auto",
            padding: "16px var(--t-gutter)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 24,
          }}
        >
          <Link
            href="#hero"
            className="nav01__logo"
            onMouseEnter={onLogoHover}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 10,
              color: "var(--t-text-1)",
            }}
          >
            <ThalathaMark markRef={markRef} />
            <span
              style={{
                fontFamily: "var(--font-logo)",
                fontWeight: 700,
                fontSize: "1.35rem",
                letterSpacing: "-0.02em",
              }}
            >
              {BRAND.name}
            </span>
          </Link>

          <nav
            aria-label="Primary"
            className="nav01__desktop"
            style={{
              display: "none",
              alignItems: "center",
              gap: 28,
            }}
          >
            {LINKS.map((item) => {
              const id = item.href.slice(1);
              const active = activeId === id;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  style={{
                    position: "relative",
                    fontFamily: "var(--font-body)",
                    fontSize: 14,
                    fontWeight: 500,
                    color: active ? "var(--t-text-1)" : "var(--t-text-2)",
                    transition: "color 200ms ease",
                  }}
                  onMouseEnter={(e) => {
                    if (!active) e.currentTarget.style.color = "var(--t-pale)";
                  }}
                  onMouseLeave={(e) => {
                    if (!active) e.currentTarget.style.color = "var(--t-text-2)";
                  }}
                >
                  {item.label}
                  <span
                    aria-hidden
                    style={{
                      position: "absolute",
                      left: 0,
                      right: 0,
                      bottom: -6,
                      height: 2,
                      borderRadius: 1,
                      background: "var(--t-glow)",
                      transform: active ? "scaleX(1)" : "scaleX(0)",
                      transformOrigin: "left center",
                      transition:
                        "transform 320ms cubic-bezier(0.16, 1, 0.3, 1)",
                    }}
                  />
                </Link>
              );
            })}
            <Link
              href="#app"
              style={{
                marginLeft: 8,
                background: "var(--t-purple)",
                color: "#fff",
                borderRadius: 10,
                padding: "8px 20px",
                fontFamily: "var(--font-body)",
                fontSize: 14,
                fontWeight: 600,
                transition: "background 200ms ease, transform 200ms ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "var(--t-violet)";
                e.currentTarget.style.transform = "scale(1.02)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "var(--t-purple)";
                e.currentTarget.style.transform = "scale(1)";
              }}
            >
              Get the app
            </Link>
          </nav>

          <button
            type="button"
            className="nav01__burger"
            aria-expanded={menuOpen}
            aria-controls="nav01-mobile"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMenuOpen((o) => !o)}
            style={{
              display: "flex",
              width: 44,
              height: 44,
              alignItems: "center",
              justifyContent: "center",
              borderRadius: 10,
              background: membrane ? "rgba(139,92,246,0.12)" : "transparent",
            }}
          >
            <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden>
              <motion.line
                x1="4"
                y1="7"
                x2="20"
                y2="7"
                stroke="var(--t-text-1)"
                strokeWidth="1.8"
                strokeLinecap="round"
                animate={
                  menuOpen
                    ? { x1: 5, y1: 5, x2: 19, y2: 19 }
                    : { x1: 4, y1: 7, x2: 20, y2: 7 }
                }
                transition={lineTransition}
              />
              <motion.line
                x1="4"
                y1="12"
                x2="20"
                y2="12"
                stroke="var(--t-text-1)"
                strokeWidth="1.8"
                strokeLinecap="round"
                animate={{ opacity: menuOpen ? 0 : 1 }}
                transition={lineTransition}
              />
              <motion.line
                x1="4"
                y1="17"
                x2="20"
                y2="17"
                stroke="var(--t-text-1)"
                strokeWidth="1.8"
                strokeLinecap="round"
                animate={
                  menuOpen
                    ? { x1: 5, y1: 19, x2: 19, y2: 5 }
                    : { x1: 4, y1: 17, x2: 20, y2: 17 }
                }
                transition={lineTransition}
              />
            </svg>
          </button>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="nav01-mobile"
            key="mobile-nav"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28 }}
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 100,
              background: "#06040F",
              display: "flex",
              flexDirection: "column",
              padding: "100px var(--t-gutter) 40px",
            }}
          >
            {LINKS.map((item, i) => (
              <motion.div
                key={item.href}
                initial={{ x: -28, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -16, opacity: 0 }}
                transition={{
                  type: "spring",
                  stiffness: 380,
                  damping: 28,
                  delay: i * 0.04,
                }}
              >
                <Link
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  style={{
                    display: "block",
                    fontFamily: "var(--font-body)",
                    fontSize: 22,
                    fontWeight: 600,
                    color: "var(--t-text-1)",
                    padding: "14px 0",
                    borderBottom: "1px solid rgba(139,92,246,0.12)",
                  }}
                >
                  {item.label}
                </Link>
              </motion.div>
            ))}
            <motion.div
              initial={{ x: -28, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -16, opacity: 0 }}
              transition={{
                type: "spring",
                stiffness: 380,
                damping: 28,
                delay: LINKS.length * 0.04,
              }}
              style={{ marginTop: 24 }}
            >
              <Link
                href="#app"
                onClick={() => setMenuOpen(false)}
                style={{
                  display: "inline-flex",
                  background: "var(--t-purple)",
                  color: "#fff",
                  borderRadius: 10,
                  padding: "12px 24px",
                  fontWeight: 600,
                }}
              >
                Get the app
              </Link>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <style jsx global>{`
        .nav01[data-membrane="on"] {
          background: rgba(6, 4, 15, 0.75);
          backdrop-filter: blur(24px) saturate(160%);
          -webkit-backdrop-filter: blur(24px) saturate(160%);
          border-bottom: 1px solid rgba(139, 92, 246, 0.15);
        }
        @media (min-width: 768px) {
          .nav01__desktop {
            display: flex !important;
          }
          .nav01__burger {
            display: none !important;
          }
        }
      `}</style>
    </>
  );
}
