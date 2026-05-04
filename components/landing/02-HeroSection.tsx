"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import type Lenis from "lenis";
import { ParticleCity } from "@/components/webgl/ParticleCity";
import { gsap, registerGsap, ScrollTrigger } from "@/lib/gsap-config";

const SCREENSHOT =
  "https://is1-ssl.mzstatic.com/image/thumb/PurpleSource221/v4/56/a1/77/56a17766-dbef-23b5-ff9a-873cb6f7ce0f/1290_x_3190.jpg/600x1300bb.jpg";

const APPLE_PATH =
  "M15.6 6.9c-1.1-.1-2.1.6-2.6.6-.6 0-1.5-.6-2.5-.5-1.3 0-2.5.8-3.1 2-1.3 2.3-.3 5.7 1 7.5.6.9 1.4 1.9 2.4 1.9.9 0 1.3-.6 2.4-.6 1.1 0 1.4.6 2.4.6 1 0 1.7-1 2.3-1.9.7-1 1-2 1-2-.1 0-1.9-.7-1.9-2.8 0-1.8 1.4-2.6 1.5-2.7-.8-1.2-2.1-1.4-2.5-1.4zm-2.3-2.1c.5-.6.9-1.5.8-2.4-.8 0-1.7.5-2.2 1.1-.5.5-.9 1.4-.8 2.3.9.1 1.7-.4 2.2-1z";

function getScrollY(): number {
  if (typeof window === "undefined") return 0;
  const lenis = (window as unknown as { __lenis?: Lenis }).__lenis;
  if (lenis && typeof lenis.animatedScroll === "number") {
    return lenis.animatedScroll;
  }
  return window.scrollY || document.documentElement.scrollTop;
}

function subscribeScroll(cb: () => void) {
  const lenis = (window as unknown as { __lenis?: Lenis }).__lenis;
  const unsubLenis = lenis?.on?.("scroll", cb);
  window.addEventListener("scroll", cb, { passive: true });
  return () => {
    window.removeEventListener("scroll", cb);
    unsubLenis?.();
  };
}

const wordSpring = { type: "spring" as const, stiffness: 120, damping: 14 };

function WordDrop({
  children,
  index,
  reduced,
}: {
  children: string;
  index: number;
  reduced: boolean;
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
          fontFamily: "var(--font-display)",
          fontWeight: 800,
          letterSpacing: "-0.04em",
          lineHeight: 1.02,
        }}
        initial={
          reduced
            ? { y: "0%", rotateX: 0, opacity: 1 }
            : { y: "-110%", rotateX: 90, opacity: 0 }
        }
        animate={{ y: "0%", rotateX: 0, opacity: 1 }}
        transition={
          reduced
            ? { duration: 0 }
            : { ...wordSpring, delay: 2.4 + index * 0.12 }
        }
      >
        {children}
      </motion.span>
    </span>
  );
}

function StoreHoverParticles({ variant }: { variant: "gold" | "purple" }) {
  const spreads = [-22, 8, 18, -12, 26, -28];
  return (
    <span className="heroStoreParticles" aria-hidden>
      {spreads.map((tx, i) => (
        <span
          key={i}
          className={`heroStoreParticle heroStoreParticle--${variant}`}
          style={{ "--tx": `${tx}px` } as React.CSSProperties}
        />
      ))}
    </span>
  );
}

export default function HeroSection() {
  const reduce = useReducedMotion();
  const phoneWrapRef = useRef<HTMLDivElement | null>(null);
  const phoneInnerRef = useRef<HTMLDivElement | null>(null);
  const shadowRef = useRef<HTMLDivElement | null>(null);
  const statsRef = useRef<HTMLDivElement | null>(null);
  const statNumsRef = useRef<(HTMLSpanElement | null)[]>([]);
  const [scrollHide, setScrollHide] = useState(false);

  const words = ["Home", "fixed.", "Nothing", "else."];
  let wi = 0;

  useEffect(() => {
    const onScroll = () => setScrollHide(getScrollY() > 80);
    onScroll();
    return subscribeScroll(onScroll);
  }, []);

  useEffect(() => {
    const wrap = phoneWrapRef.current;
    const inner = phoneInnerRef.current;
    const shadow = shadowRef.current;
    if (!wrap || !inner || !shadow) return;

    if (reduce) {
      gsap.set(inner, { y: 0, rotateX: 0, rotateY: 0, opacity: 1 });
      gsap.set(shadow, { scale: 1 });
      return;
    }

    registerGsap();
    gsap.set(wrap, { transformPerspective: 1200 });
    gsap.set(shadow, { scale: 1.05, transformOrigin: "50% 50%" });

    let floatTl: gsap.core.Timeline | null = null;
    const entrance = gsap.fromTo(
      inner,
      { y: 120, rotateX: 30, rotateY: -15, opacity: 0 },
      {
        y: 0,
        rotateX: 0,
        rotateY: 0,
        opacity: 1,
        duration: 1.4,
        ease: "power4.out",
        delay: 2.6,
        transformPerspective: 1200,
        onComplete: () => {
          floatTl = gsap.timeline({ repeat: -1, yoyo: true });
          floatTl.to(inner, {
            y: -18,
            duration: 3.2,
            ease: "sine.inOut",
          });
          floatTl.to(
            shadow,
            {
              scale: 0.85,
              duration: 3.2,
              ease: "sine.inOut",
              transformOrigin: "50% 50%",
            },
            0
          );
        },
      }
    );

    return () => {
      entrance.kill();
      floatTl?.kill();
      gsap.killTweensOf(inner);
      gsap.killTweensOf(shadow);
    };
  }, [reduce]);

  useEffect(() => {
    const root = statsRef.current;
    if (!root) return;

    const nums = statNumsRef.current;
    const setFinal = () => {
      if (nums[0]) nums[0].textContent = "50K+";
      if (nums[1]) nums[1].textContent = "10K+";
      if (nums[2]) nums[2].textContent = "4.9★";
    };

    if (reduce) {
      setFinal();
      return;
    }

    registerGsap();
    const objs = [{ v: 0 }, { v: 0 }, { v: 0 }];

    const st = ScrollTrigger.create({
      trigger: root,
      start: "top 88%",
      once: true,
      onEnter: () => {
        gsap.to(objs[0]!, {
          v: 50,
          duration: 2.1,
          ease: "power2.out",
          onUpdate: () => {
            const el = nums[0];
            if (el) el.textContent = `${Math.round(objs[0]!.v)}K+`;
          },
        });
        gsap.to(objs[1]!, {
          v: 10,
          duration: 2.1,
          ease: "power2.out",
          onUpdate: () => {
            const el = nums[1];
            if (el) el.textContent = `${Math.round(objs[1]!.v)}K+`;
          },
        });
        gsap.to(objs[2]!, {
          v: 4.9,
          duration: 2.2,
          ease: "power2.out",
          onUpdate: () => {
            const el = nums[2];
            if (el) el.textContent = `${objs[2]!.v.toFixed(1)}★`;
          },
        });
      },
    });

    return () => st.kill();
  }, [reduce]);

  return (
    <section
      id="hero"
      className="hero02"
      style={{
        position: "relative",
        minHeight: "100vh",
        height: "100vh",
        overflow: "hidden",
        width: "100%",
      }}
    >
      <style>{`
        .hero02 {
          --head: clamp(40px, 14vw, 118px);
        }
        @media (min-width: 768px) {
          .hero02 { --head: clamp(48px, 11vw, 104px); }
        }
        @media (min-width: 1200px) {
          .hero02 { --head: 7.5vw; }
        }

        .heroStoreParticles {
          pointer-events: none;
          position: absolute;
          left: 50%;
          top: 50%;
          width: 0;
          height: 0;
          z-index: 2;
        }
        .heroStoreParticle {
          position: absolute;
          width: 4px;
          height: 4px;
          border-radius: 50%;
          left: 0;
          top: 0;
          opacity: 0;
          transform: translate(-50%, -50%);
        }
        .heroStoreParticle--gold {
          background: radial-gradient(circle, #fff6d2 0%, var(--t-gold) 55%, rgba(232,201,122,0) 100%);
        }
        .heroStoreParticle--purple {
          background: radial-gradient(circle, #ede9fe 0%, var(--t-glow) 55%, rgba(139,92,246,0) 100%);
        }

        .heroStoreBtn:hover .heroStoreParticle {
          animation: heroParticleRise 0.8s ease-out forwards;
        }
        .heroStoreBtn:hover .heroStoreParticle:nth-child(1) { animation-delay: 0ms; }
        .heroStoreBtn:hover .heroStoreParticle:nth-child(2) { animation-delay: 35ms; }
        .heroStoreBtn:hover .heroStoreParticle:nth-child(3) { animation-delay: 70ms; }
        .heroStoreBtn:hover .heroStoreParticle:nth-child(4) { animation-delay: 20ms; }
        .heroStoreBtn:hover .heroStoreParticle:nth-child(5) { animation-delay: 55ms; }
        .heroStoreBtn:hover .heroStoreParticle:nth-child(6) { animation-delay: 90ms; }

        @keyframes heroParticleRise {
          0% {
            transform: translate(calc(-50% + var(--tx, 0px)), -50%) scale(1);
            opacity: 0.95;
          }
          100% {
            transform: translate(calc(-50% + var(--tx, 0px)), -58px) scale(0.35);
            opacity: 0;
          }
        }

        .heroBadgeDot {
          animation: heroBadgePulse 2.4s ease-in-out infinite;
        }
        @keyframes heroBadgePulse {
          0%, 100% { transform: scale(1); color: var(--t-purple); }
          50% { transform: scale(1.25); color: var(--t-glow); }
        }

        .heroScrollLine {
          width: 1px;
          height: 60px;
          background: linear-gradient(to bottom, transparent, rgba(167,139,250,0.55), transparent);
          animation: heroScrollBeat 1.6s ease-in-out infinite;
          transform-origin: 50% 0%;
        }
        @keyframes heroScrollBeat {
          0%, 100% { transform: scaleY(1) translateY(0); opacity: 0.55; }
          35% { transform: scaleY(1.15) translateY(6px); opacity: 1; }
          55% { transform: scaleY(0.92) translateY(2px); opacity: 0.75; }
        }

        .heroPhoneScreen::after {
          content: '';
          position: absolute;
          top: 0;
          left: 15%;
          width: 35px;
          height: 100%;
          background: linear-gradient(
            105deg,
            transparent 0%,
            rgba(255,255,255,0.06) 45%,
            transparent 100%
          );
          pointer-events: none;
          transform: translateX(-100%);
        }
        .heroPhoneScreen.heroPhoneScreen--shimmer::after {
          animation: heroShimmer 0.8s ease-out 3.5s forwards;
        }
        @keyframes heroShimmer {
          from { transform: translateX(-100%); }
          to { transform: translateX(200%); }
        }

        @media (max-width: 1023px) {
          .heroPhoneCol { display: none; }
        }
      `}</style>

      <ParticleCity />

      <div
        aria-hidden
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 1,
          pointerEvents: "none",
          background:
            "linear-gradient(to bottom, transparent 0%, transparent 40%, #06040F 100%)",
        }}
      />

      <div
        style={{
          position: "relative",
          zIndex: 2,
          height: "100%",
          padding: "0 8vw",
          paddingTop: "22vh",
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-start",
          maxWidth: "var(--t-max)",
        }}
      >
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: reduce ? 0 : 2.2, ease: [0.22, 1, 0.36, 1] }}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            alignSelf: "flex-start",
            padding: "6px 14px",
            borderRadius: 999,
            border: "1px solid rgba(167,139,250,0.3)",
            background: "rgba(91,63,191,0.12)",
            backdropFilter: "blur(12px)",
            WebkitBackdropFilter: "blur(12px)",
            fontFamily: "var(--font-body)",
            fontSize: 12,
            color: "var(--t-pale)",
            marginBottom: 28,
          }}
        >
          <span
            className="heroBadgeDot"
            style={{
              width: 6,
              height: 6,
              borderRadius: "50%",
              background: "currentColor",
              flexShrink: 0,
            }}
          />
          Live in Kuwait · 50,000+ Users
        </motion.div>

        <div
          style={{
            marginTop: 4,
            padding: "22px 26px 24px",
            maxWidth: "min(960px, 94vw)",
            marginLeft: "-26px",
            borderRadius: 28,
            background: "rgba(6, 4, 15, 0.42)",
            border: "1px solid rgba(139, 92, 246, 0.12)",
            backdropFilter: "blur(18px)",
            WebkitBackdropFilter: "blur(18px)",
            transformStyle: "preserve-3d",
            perspective: 1200,
          }}
        >
          <h1
            style={{
              margin: 0,
              fontSize: "var(--head)",
              color: "var(--t-text-1)",
              transformStyle: "preserve-3d",
            }}
          >
            <span style={{ display: "block" }}>
              <WordDrop reduced={!!reduce} index={wi++}>
                {words[0]!}
              </WordDrop>{" "}
              <WordDrop reduced={!!reduce} index={wi++}>
                {words[1]!}
              </WordDrop>
            </span>
            <span style={{ display: "block", marginTop: "0.06em" }}>
              <WordDrop reduced={!!reduce} index={wi++}>
                {words[2]!}
              </WordDrop>{" "}
              <WordDrop reduced={!!reduce} index={wi++}>
                {words[3]!}
              </WordDrop>
            </span>
          </h1>
        </div>

        <motion.p
          initial={reduce ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            delay: reduce ? 0 : 3.0,
            duration: reduce ? 0 : 0.9,
            ease: [0.22, 1, 0.36, 1],
          }}
          style={{
            marginTop: 24,
            fontFamily: "var(--font-body)",
            fontSize: 18,
            lineHeight: 1.55,
            color: "var(--t-text-2)",
            maxWidth: 480,
            whiteSpace: "pre-line",
          }}
        >
          {`Show us your problem on video. Get quotes from verified\nprofessionals in Kuwait. Hire. Done.`}
        </motion.p>

        <motion.div
          initial={reduce ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: reduce ? 0 : 3.15, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 14,
            marginTop: 32,
          }}
        >
          <a
            className="heroStoreBtn heroStoreBtn--ios"
            href="https://apps.apple.com/"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              position: "relative",
              display: "flex",
              alignItems: "center",
              gap: 14,
              padding: "14px 28px",
              borderRadius: 14,
              cursor: "pointer",
              background: "var(--t-gold)",
              color: "#0D0818",
              textDecoration: "none",
              transition: "transform 0.25s var(--ease-signature)",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "scale(1.03)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "scale(1)";
            }}
          >
            <StoreHoverParticles variant="gold" />
            <svg width={22} height={26} viewBox="0 0 24 28" aria-hidden style={{ flexShrink: 0 }}>
              <path fill="currentColor" d={APPLE_PATH} />
            </svg>
            <span style={{ textAlign: "left" }}>
              <span
                style={{
                  display: "block",
                  fontFamily: "var(--font-body)",
                  fontWeight: 700,
                  fontSize: 14,
                }}
              >
                App Store
              </span>
              <span style={{ display: "block", fontSize: 11, opacity: 0.85 }}>
                iPhone &amp; iPad
              </span>
            </span>
          </a>

          <a
            className="heroStoreBtn heroStoreBtn--android"
            href="https://play.google.com/store"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              position: "relative",
              display: "flex",
              alignItems: "center",
              gap: 14,
              padding: "14px 28px",
              borderRadius: 14,
              cursor: "pointer",
              background: "transparent",
              border: "1px solid rgba(139,92,246,0.5)",
              color: "var(--t-pale)",
              textDecoration: "none",
              transition: "transform 0.25s var(--ease-signature)",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "scale(1.03)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "scale(1)";
            }}
          >
            <StoreHoverParticles variant="purple" />
            <svg width={22} height={22} viewBox="0 0 24 24" aria-hidden style={{ flexShrink: 0 }}>
              <path
                fill="currentColor"
                d="M3.6 2.2v19.6L14.4 12 3.6 2.2zm2.4 3.2 6.6 6.6-6.6 6.6V5.4zm9.1 6.6 8.3-4.8c.6-.35.6-1.25 0-1.6l-8.3-4.8v11.2z"
              />
            </svg>
            <span style={{ textAlign: "left" }}>
              <span
                style={{
                  display: "block",
                  fontFamily: "var(--font-body)",
                  fontWeight: 700,
                  fontSize: 14,
                }}
              >
                Play Store
              </span>
              <span style={{ display: "block", fontSize: 11, opacity: 0.85 }}>
                Android
              </span>
            </span>
          </a>
        </motion.div>

        <motion.div
          ref={statsRef}
          initial={reduce ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: reduce ? 0 : 3.4, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 0,
            marginTop: 40,
            flexWrap: "wrap",
          }}
        >
          {[
            { label: "Happy Users", i: 0 },
            { label: "Verified Pros", i: 1 },
            { label: "App Rating", i: 2 },
          ].map((row, idx) => (
            <div key={row.label} style={{ display: "flex", alignItems: "center" }}>
              {idx > 0 ? (
                <div
                  aria-hidden
                  style={{
                    width: 1,
                    height: 40,
                    background: "rgba(139,92,246,0.2)",
                    margin: "0 28px",
                  }}
                />
              ) : null}
              <div style={{ display: "grid", gap: 4, minWidth: 120 }}>
                <span
                  ref={(el) => {
                    statNumsRef.current[row.i] = el;
                  }}
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: 32,
                    color: "var(--t-text-1)",
                    lineHeight: 1,
                  }}
                >
                  {row.i === 2 ? "0.0★" : "0K+"}
                </span>
                <span
                  style={{
                    fontFamily: "var(--font-body)",
                    fontSize: 12,
                    color: "var(--t-text-3)",
                  }}
                >
                  {row.label}
                </span>
              </div>
            </div>
          ))}
        </motion.div>
      </div>

      <div
        className="heroPhoneCol"
        style={{
          position: "absolute",
          right: "8vw",
          top: "50%",
          transform: "translateY(-50%)",
          zIndex: 2,
          width: 280,
        }}
      >
        <div ref={phoneWrapRef} style={{ position: "relative", width: 280 }}>
          <div ref={phoneInnerRef} style={{ position: "relative" }}>
            <div
              style={{
                width: 280,
                height: 580,
                borderRadius: 42,
                border: "10px solid #1a0f35",
                boxSizing: "border-box",
                background: "#0d0818",
                overflow: "hidden",
                position: "relative",
              }}
            >
              <div
                className="heroPhoneScreen heroPhoneScreen--shimmer"
                style={{
                  position: "relative",
                  width: "100%",
                  height: "100%",
                  overflow: "hidden",
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={SCREENSHOT}
                  alt="Thalatha on the App Store"
                  width={260}
                  height={560}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    objectPosition: "top center",
                  }}
                />
              </div>
            </div>
            <div
              ref={shadowRef}
              style={{
                position: "absolute",
                bottom: -30,
                left: "50%",
                transform: "translateX(-50%) scale(1.05)",
                width: 200,
                height: 40,
                background:
                  "radial-gradient(ellipse, rgba(91,63,191,0.35) 0%, transparent 70%)",
                pointerEvents: "none",
                zIndex: -1,
              }}
            />
          </div>
        </div>
      </div>

      <div
        aria-hidden
        style={{
          position: "absolute",
          left: "50%",
          bottom: 28,
          transform: "translateX(-50%)",
          zIndex: 3,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 10,
          opacity: scrollHide ? 0 : 1,
          transition: "opacity 0.45s var(--ease-retreat)",
          pointerEvents: "none",
        }}
      >
        <div className="heroScrollLine" />
        <span
          style={{
            fontFamily: "var(--font-body)",
            fontSize: 11,
            letterSpacing: "0.28em",
            textTransform: "uppercase",
            color: "var(--t-text-3)",
          }}
        >
          scroll
        </span>
      </div>
    </section>
  );
}
