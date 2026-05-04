"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { gsap, registerGsap, ScrollTrigger } from "@/lib/gsap-config";

const PURPLE = "#5B3FBF";
const GOLD = "#E8C97A";

function sceneOpacity(scene: 0 | 1 | 2, p: number): number {
  if (scene === 0) {
    if (p < 0.19) return 1;
    if (p < 0.28) return 1 - (p - 0.19) / 0.09;
    return 0;
  }
  if (scene === 1) {
    if (p < 0.19) return 0;
    if (p < 0.28) return (p - 0.19) / 0.09;
    if (p < 0.44) return 1;
    if (p < 0.53) return 1 - (p - 0.44) / 0.09;
    return 0;
  }
  if (p < 0.44) return 0;
  if (p < 0.53) return (p - 0.44) / 0.09;
  return 1;
}

function currentStep(p: number): 1 | 2 | 3 {
  if (p < 0.25) return 1;
  if (p < 0.5) return 2;
  return 3;
}

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
};

function useParticleWipe(
  canvasRef: React.RefObject<HTMLCanvasElement | null>,
  reduce: boolean
) {
  const burstRef = useRef(0);
  const particlesRef = useRef<Particle[]>([]);
  const rafRef = useRef(0);
  const startRef = useRef(0);

  const runBurst = useCallback(() => {
    if (reduce) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const list: Particle[] = [];
    for (let i = 0; i < 1200; i++) {
      const gold = Math.random() < 0.2;
      const angle =
        (Math.random() * 60 - 30) * (Math.PI / 180);
      const speed = 6 + Math.random() * 14;
      list.push({
        x: -20 + Math.random() * 40,
        y: Math.random() * h,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 2 + Math.random() * 6,
        color: gold ? GOLD : PURPLE,
        alpha: 0.85 + Math.random() * 0.15,
      });
    }
    particlesRef.current = list;
    burstRef.current = 1;
    startRef.current = performance.now();

    const tick = (now: number) => {
      const t = (now - startRef.current) / 600;
      ctx.clearRect(0, 0, w, h);
      let alive = 0;
      for (const pt of particlesRef.current) {
        pt.x += pt.vx;
        pt.y += pt.vy * 0.35 + (Math.random() - 0.5) * 0.6;
        pt.alpha *= 0.985;
        if (pt.x < w + 80 && pt.alpha > 0.04) alive++;
        ctx.globalAlpha = Math.max(0, pt.alpha) * (t < 1 ? 1 : 0);
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size * 0.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (t < 1.05 && alive > 0) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        burstRef.current = 0;
        ctx.clearRect(0, 0, w, h);
      }
    };
    cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(tick);
  }, [canvasRef, reduce]);

  useEffect(() => {
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  return { runBurst };
}

function WaveformBars({ color }: { color: string }) {
  const heights = [12, 22, 16, 32, 18, 26, 14, 30, 20, 24, 10, 28];
  return (
    <div
      aria-hidden
      style={{
        display: "flex",
        alignItems: "flex-end",
        gap: 4,
        height: 36,
        marginTop: 18,
      }}
    >
      {heights.map((h, i) => (
        <span
          key={i}
          style={{
            width: 4,
            height: h,
            borderRadius: 2,
            background: color,
            animation: `howWave 0.9s ease-in-out ${i * 0.06}s infinite alternate`,
          }}
        />
      ))}
    </div>
  );
}

function PhoneMockScene1({ reduce }: { reduce: boolean }) {
  return (
    <div
      style={{
        width: 220,
        height: 440,
        borderRadius: 36,
        border: "10px solid #1a0f35",
        background: "#0d0818",
        position: "relative",
        overflow: "hidden",
        boxShadow: "0 40px 100px rgba(0,0,0,0.45)",
      }}
    >
      <div
        style={{
          padding: "20px 16px",
          fontFamily: "var(--font-body)",
          fontSize: 12,
          color: "var(--t-text-3)",
        }}
      >
        New request
      </div>
      <div
        style={{
          position: "absolute",
          left: "50%",
          bottom: 36,
          transform: "translateX(-50%)",
          width: 64,
          height: 64,
          borderRadius: "50%",
          border: "2px solid rgba(232,201,122,0.35)",
          display: "grid",
          placeItems: "center",
        }}
      >
        <span
          style={{
            width: 22,
            height: 22,
            borderRadius: "50%",
            background: "#ef4444",
            boxShadow: "0 0 0 6px rgba(239,68,68,0.25)",
            animation: reduce ? undefined : "howRecPulse 2.4s ease-in-out infinite",
          }}
        />
      </div>
      <div
        aria-hidden
        style={{
          position: "absolute",
          left: 24,
          right: 24,
          bottom: 120,
          display: "flex",
          alignItems: "center",
          gap: 3,
          justifyContent: "center",
        }}
      >
        {Array.from({ length: 24 }).map((_, i) => (
          <span
            key={i}
            style={{
              width: 3,
              height: 8 + (i % 5) * 6,
              borderRadius: 2,
              background: "var(--t-purple)",
              opacity: 0.55,
              animation: reduce
                ? undefined
                : `howPhoneWave 1.1s ease-in-out ${i * 0.04}s infinite alternate`,
            }}
          />
        ))}
      </div>
    </div>
  );
}

const NOTIFICATIONS = [
  { name: "Ahmad Al-Sabah", initials: "AS", price: "45 KD", rating: "4.9" },
  { name: "FixIt Co.", initials: "FI", price: "38 KD", rating: "4.8" },
  { name: "HomeCare KW", initials: "HC", price: "42 KD", rating: "5.0" },
];

function Scene2Content({ reduce, animKey }: { reduce: boolean; animKey: number }) {
  return (
    <div
      key={animKey}
      className="how04scene2grid"
      style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: 48,
        alignItems: "center",
        width: "100%",
        maxWidth: 1100,
        padding: "0 6vw",
      }}
    >
      <div style={{ minWidth: 0 }}>
        <div
          style={{
            fontFamily: '"Cabinet Grotesk", var(--font-display)',
            fontWeight: 900,
            fontSize: "min(20vw, 200px)",
            lineHeight: 0.85,
            color: "rgba(91,63,191,0.15)",
            userSelect: "none",
          }}
        >
          02
        </div>
        <h3
          style={{
            margin: "12px 0 0",
            fontFamily: '"Cabinet Grotesk", var(--font-display)',
            fontWeight: 700,
            fontSize: "clamp(28px, 5vw, 52px)",
            color: "var(--t-text-1)",
          }}
        >
          Quotes arrive instantly
        </h3>
        <p
          style={{
            marginTop: 12,
            fontFamily: "var(--font-body)",
            fontSize: 17,
            color: "var(--t-text-2)",
            maxWidth: 420,
          }}
        >
          Compare transparent bids from vetted professionals — in real time.
        </p>
      </div>
      <div style={{ position: "relative", minHeight: 280 }}>
        {NOTIFICATIONS.map((n, i) => (
          <motion.div
            key={n.name}
            initial={reduce ? false : { x: 120, opacity: 0, rotate: -2 }}
            animate={{ x: 0, opacity: 1, rotate: 0 }}
            transition={
              reduce
                ? {}
                : {
                    type: "spring",
                    stiffness: 260,
                    damping: 22,
                    delay: 0.15 + i * 0.3,
                  }
            }
            whileHover={reduce ? {} : { y: -4 }}
            style={{
              position: "relative",
              marginBottom: 14,
              marginLeft: i % 2 === 1 ? 24 : 0,
              padding: "14px 16px",
              borderRadius: 16,
              background: "rgba(21,15,40,0.92)",
              border: "1px solid rgba(139,92,246,0.22)",
              display: "flex",
              alignItems: "center",
              gap: 12,
              boxShadow: "0 16px 40px rgba(0,0,0,0.35)",
            }}
          >
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: "50%",
                background: "rgba(91,63,191,0.35)",
                display: "grid",
                placeItems: "center",
                fontFamily: "var(--font-body)",
                fontWeight: 700,
                fontSize: 13,
                color: "var(--t-text-1)",
              }}
            >
              {n.initials}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div
                style={{
                  fontFamily: "var(--font-body)",
                  fontWeight: 600,
                  fontSize: 14,
                  color: "var(--t-text-1)",
                }}
              >
                {n.name}
              </div>
              <div
                style={{
                  fontFamily: "var(--font-body)",
                  fontSize: 12,
                  color: "var(--t-text-3)",
                }}
              >
                {n.rating}★ · Verified
              </div>
            </div>
            <span
              style={{
                padding: "6px 10px",
                borderRadius: 10,
                background: "var(--t-gold)",
                color: "#0D0818",
                fontFamily: "var(--font-body)",
                fontWeight: 700,
                fontSize: 13,
              }}
            >
              {n.price}
            </span>
          </motion.div>
        ))}
        <div
          aria-hidden
          style={{
            position: "absolute",
            right: 0,
            bottom: -40,
            display: "flex",
            alignItems: "flex-end",
            gap: 8,
            height: 120,
            opacity: 0.5,
          }}
        >
          {[40, 65, 50, 90, 55, 75].map((h, i) => (
            <span
              key={i}
              style={{
                width: 10,
                height: h,
                borderRadius: 6,
                background: "linear-gradient(to top, var(--t-purple), var(--t-glow))",
                animation: reduce
                  ? undefined
                  : `howBarGrow 1.2s ease-out ${0.2 + i * 0.08}s forwards`,
                transformOrigin: "50% 100%",
                transform: "scaleY(0.2)",
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function Scene3Chat({
  reduce,
  active,
}: {
  reduce: boolean;
  active: boolean;
}) {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    if (!active) {
      setPhase(0);
      return;
    }
    if (reduce) {
      setPhase(4);
      return;
    }
    setPhase(0);
    const t1 = window.setTimeout(() => setPhase(1), 400);
    const t2 = window.setTimeout(() => setPhase(2), 1400);
    const t3 = window.setTimeout(() => setPhase(3), 2600);
    const t4 = window.setTimeout(() => setPhase(4), 4200);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
    };
  }, [active, reduce]);

  return (
    <div
      style={{
        maxWidth: 420,
        width: "100%",
        padding: "20px 18px",
        borderRadius: 20,
        background: "rgba(8,12,10,0.65)",
        border: "1px solid rgba(34,197,94,0.15)",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {phase >= 1 ? (
          <div style={{ alignSelf: "flex-end", maxWidth: "88%" }}>
            <div
              style={{
                padding: "10px 12px",
                borderRadius: "14px 14px 4px 14px",
                background: "rgba(37,211,102,0.18)",
                color: "var(--t-text-1)",
                fontFamily: "var(--font-body)",
                fontSize: 14,
                lineHeight: 1.45,
              }}
            >
              Great, when can you come?
            </div>
          </div>
        ) : null}
        {phase === 2 ? (
          <div style={{ alignSelf: "flex-start" }}>
            <div
              style={{
                padding: "8px 12px",
                borderRadius: 14,
                background: "rgba(255,255,255,0.06)",
                fontFamily: "var(--font-body)",
                fontSize: 13,
                color: "var(--t-text-3)",
                letterSpacing: "0.12em",
              }}
            >
              ●●●
            </div>
          </div>
        ) : null}
        {phase >= 3 ? (
          <div style={{ alignSelf: "flex-start", maxWidth: "92%" }}>
            <div
              style={{
                padding: "10px 12px",
                borderRadius: "14px 14px 14px 4px",
                background: "rgba(255,255,255,0.08)",
                color: "var(--t-text-1)",
                fontFamily: "var(--font-body)",
                fontSize: 14,
                lineHeight: 1.45,
              }}
            >
              Tomorrow 9am, I&apos;ll bring all equipment
            </div>
            {phase >= 4 ? (
              <div
                style={{
                  marginTop: 4,
                  marginLeft: 4,
                  fontSize: 11,
                  color: "#34d399",
                  fontFamily: "var(--font-body)",
                }}
              >
                ✓✓
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}

function CheckmarkCircle({ reduce }: { reduce: boolean }) {
  const lenRef = useRef(0);
  const pathRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    const p = pathRef.current;
    if (!p) return;
    const len = p.getTotalLength();
    lenRef.current = len;
    p.style.strokeDasharray = `${len}`;
    p.style.strokeDashoffset = reduce ? "0" : `${len}`;
    if (!reduce) {
      const id = requestAnimationFrame(() => {
        p.style.transition =
          "stroke-dashoffset 1.4s cubic-bezier(0.22, 1, 0.36, 1) 0.6s";
        p.style.strokeDashoffset = "0";
      });
      return () => cancelAnimationFrame(id);
    }
    return undefined;
  }, [reduce]);

  return (
    <svg width={120} height={120} viewBox="0 0 100 100" aria-hidden>
      <circle
        cx={50}
        cy={50}
        r={38}
        fill="none"
        stroke="rgba(232,201,122,0.15)"
        strokeWidth={3}
      />
      <circle
        cx={50}
        cy={50}
        r={38}
        fill="none"
        stroke="var(--t-gold)"
        strokeWidth={3}
        strokeLinecap="round"
        strokeDasharray="240"
        strokeDashoffset={reduce ? 0 : 240}
        style={{
          transformOrigin: "50% 50%",
          transform: "rotate(-90deg)",
          transition: "stroke-dashoffset 1.4s cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      />
      <path
        ref={pathRef}
        d="M32 52 L46 66 L72 38"
        fill="none"
        stroke="var(--t-gold)"
        strokeWidth={4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function HowItWorks() {
  const reduce = useReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);
  const stickyRef = useRef<HTMLDivElement | null>(null);
  const s0Ref = useRef<HTMLDivElement | null>(null);
  const s1Ref = useRef<HTMLDivElement | null>(null);
  const s2Ref = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const lastBurstZoneRef = useRef(-1);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [scene2Anim, setScene2Anim] = useState(0);
  const barInnerRef = useRef<HTMLDivElement | null>(null);

  const { runBurst } = useParticleWipe(canvasRef, !!reduce);

  useEffect(() => {
    const section = sectionRef.current;
    const s0 = s0Ref.current;
    const s1 = s1Ref.current;
    const s2 = s2Ref.current;
    if (!section || !s0 || !s1 || !s2) return;

    if (reduce) {
      gsap.set([s0, s1, s2], { opacity: 1, pointerEvents: "auto" });
      gsap.set(s1, { opacity: 0 });
      gsap.set(s2, { opacity: 0 });
      return;
    }

    registerGsap();
    let lastStep = 1;

    const st = ScrollTrigger.create({
      trigger: section,
      start: "top top",
      end: "bottom bottom",
      scrub: 0.45,
      onUpdate: (self) => {
        const p = self.progress;
        const bar = barInnerRef.current;
        if (bar) bar.style.width = `${Math.min(100, p * 100)}%`;

        gsap.set(s0, { opacity: sceneOpacity(0, p) });
        gsap.set(s1, { opacity: sceneOpacity(1, p) });
        gsap.set(s2, { opacity: sceneOpacity(2, p) });

        gsap.set(s0, {
          pointerEvents: sceneOpacity(0, p) > 0.08 ? "auto" : "none",
        });
        gsap.set(s1, {
          pointerEvents: sceneOpacity(1, p) > 0.08 ? "auto" : "none",
        });
        gsap.set(s2, {
          pointerEvents: sceneOpacity(2, p) > 0.08 ? "auto" : "none",
        });

        const zone = p < 0.24 ? 0 : p < 0.49 ? 1 : 2;
        if (zone > lastBurstZoneRef.current) {
          runBurst();
          lastBurstZoneRef.current = zone;
        }
        if (p < 0.02) lastBurstZoneRef.current = -1;

        const stp = currentStep(p);
        if (stp !== lastStep) {
          lastStep = stp;
          setStep(stp);
          if (stp === 2) setScene2Anim((k) => k + 1);
        }
      },
    });

    return () => st.kill();
  }, [reduce, runBurst]);

  return (
    <section
      id="how-it-works"
      ref={sectionRef}
      className="how04"
      style={{
        position: "relative",
        height: "400vh",
        width: "100%",
      }}
    >
      <style>{`
        @keyframes howWave {
          from { transform: scaleY(0.35); opacity: 0.55; }
          to { transform: scaleY(1); opacity: 1; }
        }
        @keyframes howRecPulse {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.12); opacity: 0.65; }
        }
        @keyframes howPhoneWave {
          from { transform: scaleY(0.4); }
          to { transform: scaleY(1); }
        }
        @keyframes howBarGrow {
          to { transform: scaleY(1); }
        }
        @media (max-width: 900px) {
          .how04scene2grid { grid-template-columns: 1fr !important; }
        }
      `}</style>

      <div
        ref={stickyRef}
        style={{
          position: "sticky",
          top: 0,
          height: "100vh",
          width: "100%",
          overflow: "hidden",
          isolation: "isolate",
        }}
      >
        <canvas
          ref={canvasRef}
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 10,
            pointerEvents: "none",
            width: "100%",
            height: "100%",
          }}
          aria-hidden
        />

        <div
          ref={s0Ref}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            background: "#06040F",
            display: "grid",
            placeItems: "center",
            zIndex: 1,
          }}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "minmax(200px,1fr) minmax(280px,1.1fr) minmax(220px,0.9fr)",
              gap: 40,
              alignItems: "center",
              width: "100%",
              maxWidth: 1200,
              padding: "0 6vw",
            }}
          >
            <div
              style={{
                fontFamily: '"Cabinet Grotesk", var(--font-display)',
                fontWeight: 900,
                fontSize: "min(20vw, 200px)",
                lineHeight: 0.85,
                color: "rgba(91,63,191,0.15)",
                userSelect: "none",
              }}
            >
              01
            </div>
            <div style={{ minWidth: 0 }}>
              <h3
                style={{
                  margin: 0,
                  fontFamily: '"Cabinet Grotesk", var(--font-display)',
                  fontWeight: 700,
                  fontSize: "clamp(28px, 5vw, 56px)",
                  color: "var(--t-text-1)",
                }}
              >
                Record your need
              </h3>
              <p
                style={{
                  marginTop: 12,
                  fontFamily: "var(--font-body)",
                  fontSize: 18,
                  color: "var(--t-text-2)",
                  maxWidth: 420,
                }}
              >
                Point your phone at the problem. 30 seconds. That&apos;s it.
              </p>
              <WaveformBars color="var(--t-purple)" />
            </div>
            <div style={{ justifySelf: "end" }}>
              <PhoneMockScene1 reduce={!!reduce} />
            </div>
          </div>
        </div>

        <div
          ref={s1Ref}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            background: "#0D0818",
            display: "grid",
            placeItems: "center",
            zIndex: 2,
            opacity: 0,
            pointerEvents: "none",
          }}
        >
          <div style={{ width: "100%" }}>
            <Scene2Content reduce={!!reduce} animKey={scene2Anim} />
          </div>
        </div>

        <div
          ref={s2Ref}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            background: "#06040F",
            display: "grid",
            placeItems: "center",
            zIndex: 3,
            opacity: 0,
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "minmax(200px,1fr) minmax(260px,1fr) minmax(200px,0.8fr)",
              gap: 40,
              alignItems: "center",
              width: "100%",
              maxWidth: 1180,
              padding: "0 6vw",
            }}
          >
            <div
              style={{
                fontFamily: '"Cabinet Grotesk", var(--font-display)',
                fontWeight: 900,
                fontSize: "min(20vw, 200px)",
                lineHeight: 0.85,
                color: "rgba(91,63,191,0.12)",
                userSelect: "none",
              }}
            >
              03
            </div>
            <div>
              <h3
                style={{
                  margin: 0,
                  fontFamily: '"Cabinet Grotesk", var(--font-display)',
                  fontWeight: 700,
                  fontSize: "clamp(28px, 5vw, 52px)",
                  color: "var(--t-text-1)",
                }}
              >
                Accept. Chat. Done.
              </h3>
              <p
                style={{
                  marginTop: 12,
                  fontFamily: "var(--font-body)",
                  fontSize: 16,
                  color: "var(--t-text-2)",
                  maxWidth: 400,
                }}
              >
                Hire in-app, then continue where your customers already live.
              </p>
              <div style={{ marginTop: 22 }}>
                <Scene3Chat reduce={!!reduce} active={step === 3} />
              </div>
            </div>
            <div style={{ justifySelf: "center" }}>
              <CheckmarkCircle reduce={!!reduce} />
            </div>
          </div>
        </div>

        <div
          style={{
            position: "absolute",
            left: "50%",
            bottom: 28,
            transform: "translateX(-50%)",
            zIndex: 20,
            textAlign: "center",
            pointerEvents: "none",
          }}
        >
          <span
            style={{
              fontFamily: '"Cabinet Grotesk", var(--font-display)',
              fontWeight: 600,
              fontSize: 13,
              letterSpacing: "0.18em",
              color: "var(--t-text-3)",
            }}
          >
            {String(step).padStart(2, "0")} / 03
          </span>
          <div
            style={{
              marginTop: 10,
              width: 160,
              height: 2,
              borderRadius: 2,
              background: "rgba(139,92,246,0.2)",
              overflow: "hidden",
            }}
          >
            <div
              ref={barInnerRef}
              style={{
                height: "100%",
                width: "0%",
                background: "linear-gradient(90deg, var(--t-purple), var(--t-gold))",
              }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
