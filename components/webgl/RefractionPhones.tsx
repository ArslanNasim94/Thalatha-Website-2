"use client";

import { MeshTransmissionMaterial, RoundedBox } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useMemo, useRef, type MutableRefObject } from "react";
import * as THREE from "three";
import { RectAreaLightUniformsLib } from "three/addons/lights/RectAreaLightUniformsLib.js";
import { gsap, registerGsap, ScrollTrigger } from "@/lib/gsap-config";

function createScreenTexture(variant: 0 | 1 | 2): THREE.CanvasTexture {
  const w = 512;
  const h = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  const palettes: [string, string, string][] = [
    ["#1a0f35", "#5b3fbf", "#8b5cf6"],
    ["#0d0818", "#7c3aed", "#e8c97a"],
    ["#150f28", "#8b5cf6", "#a78bfa"],
  ];
  const [c0, c1, c2] = palettes[variant];

  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, c0);
  g.addColorStop(0.45, c1);
  g.addColorStop(1, c2);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = "rgba(245,243,255,0.08)";
  ctx.fillRect(32, 120, w - 64, 280);
  ctx.fillStyle = "rgba(245,243,255,0.92)";
  ctx.font = "600 28px DM Sans, system-ui, sans-serif";
  ctx.fillText("Thalatha", 48, 96);
  ctx.fillStyle = "rgba(245,243,255,0.55)";
  ctx.font = "400 18px DM Sans, system-ui, sans-serif";
  const subtitles = ["Home feed", "Book a pro", "Track job"];
  ctx.fillText(subtitles[variant], 48, 200);

  ctx.strokeStyle = "rgba(232,201,122,0.35)";
  ctx.lineWidth = 2;
  ctx.strokeRect(32, 420, w - 64, 420);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

function MouseRig({ reduced }: { reduced: boolean }) {
  const { camera } = useThree();
  const target = useRef({ x: 0, y: 0 });
  const current = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (reduced) return;
    const onMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -(e.clientY / window.innerHeight) * 2 + 1;
      target.current.x = nx * 0.8;
      target.current.y = ny * 0.3;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [reduced]);

  useFrame(() => {
    if (reduced) {
      camera.position.x = THREE.MathUtils.lerp(camera.position.x, 0, 0.12);
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, 0, 0.12);
      return;
    }
    const l = 0.08;
    current.current.x = THREE.MathUtils.lerp(current.current.x, target.current.x, l);
    current.current.y = THREE.MathUtils.lerp(current.current.y, target.current.y, l);
    camera.position.x = current.current.x;
    camera.position.y = current.current.y;
  });

  return null;
}

function PhoneModel({
  screenTexture,
  position,
  rotationY,
  scale,
}: {
  screenTexture: THREE.Texture;
  position: [number, number, number];
  rotationY: number;
  scale: number;
}) {
  return (
    <group position={position} scale={scale} rotation={[0, rotationY, 0]}>
      <pointLight position={[0, 0, -0.02]} color="#A78BFA" intensity={0.3} distance={8} decay={2} />

      <RoundedBox args={[2.2, 4.4, 0.15]} radius={0.06} smoothness={4}>
        <meshPhysicalMaterial
          color="#1A0F35"
          metalness={0.8}
          roughness={0.2}
          clearcoat={0.35}
          clearcoatRoughness={0.2}
        />
      </RoundedBox>

      <mesh position={[0, 0, 0.045]}>
        <planeGeometry args={[1.9, 4.0]} />
        <meshStandardMaterial
          map={screenTexture}
          roughness={0.05}
          metalness={0.1}
          emissive="#2a1f4a"
          emissiveIntensity={0.15}
        />
      </mesh>

      <mesh position={[0, 0, 0.082]}>
        <boxGeometry args={[2.0, 4.2, 0.08]} />
        <MeshTransmissionMaterial
          thickness={0.08}
          roughness={0.05}
          transmission={0.98}
          chromaticAberration={0.02}
          ior={1.5}
          backside
          anisotropicBlur={0.05}
          samples={6}
        />
      </mesh>
    </group>
  );
}

function SceneContent({
  reduced,
  scrollTriggerEl,
  leftG,
  centerG,
  rightG,
}: {
  reduced: boolean;
  scrollTriggerEl: HTMLElement | null;
  leftG: MutableRefObject<THREE.Group | null>;
  centerG: MutableRefObject<THREE.Group | null>;
  rightG: MutableRefObject<THREE.Group | null>;
}) {
  const screen0 = useMemo(() => createScreenTexture(0), []);
  const screen1 = useMemo(() => createScreenTexture(1), []);
  const screen2 = useMemo(() => createScreenTexture(2), []);

  useEffect(() => {
    return () => {
      screen0.dispose();
      screen1.dispose();
      screen2.dispose();
    };
  }, [screen0, screen1, screen2]);

  useEffect(() => {
    const groups = [leftG.current, centerG.current, rightG.current].filter(Boolean) as THREE.Group[];
    if (groups.length !== 3) return;

    if (reduced) {
      groups.forEach((g) => {
        g.position.y = 0;
      });
      return;
    }

    if (!scrollTriggerEl) {
      groups.forEach((g) => {
        g.position.y = 0;
      });
      return;
    }

    registerGsap();
    groups.forEach((g) => {
      g.position.y = -8;
    });

    const positions = groups.map((g) => g.position);
    const st = ScrollTrigger.create({
      trigger: scrollTriggerEl,
      start: "top 82%",
      once: true,
      onEnter: () => {
        gsap.to(positions, {
          y: 0,
          duration: 1.4,
          ease: "power4.out",
          stagger: 0.15,
        });
      },
    });

    return () => {
      st.kill();
      gsap.killTweensOf(positions);
    };
  }, [reduced, scrollTriggerEl, leftG, centerG, rightG]);

  return (
    <>
      <color attach="background" args={["#06040f"]} />
      <MouseRig reduced={reduced} />

      <ambientLight color="#5B3FBF" intensity={0.3} />
      <rectAreaLight
        width={14}
        height={6}
        color="#ffffff"
        intensity={2.2}
        position={[0, 5.5, 4]}
        rotation={[-Math.PI / 3, 0, 0]}
      />
      <pointLight position={[-6, 1.5, 4]} color="#8B5CF6" intensity={2} distance={40} decay={2} />
      <pointLight position={[6, 0.5, 4]} color="#E8C97A" intensity={0.8} distance={36} decay={2} />

      <group ref={leftG}>
        <PhoneModel
          screenTexture={screen0}
          position={[-3.2, 0, -0.8]}
          rotationY={0.3}
          scale={0.88}
        />
      </group>
      <group ref={centerG}>
        <PhoneModel screenTexture={screen1} position={[0, 0, 0]} rotationY={0} scale={1} />
      </group>
      <group ref={rightG}>
        <PhoneModel screenTexture={screen2} position={[3.2, 0, -0.8]} rotationY={-0.3} scale={0.88} />
      </group>
    </>
  );
}

export function RefractionPhones({
  reducedMotion = false,
  scrollTriggerEl,
}: {
  reducedMotion?: boolean;
  scrollTriggerEl: HTMLElement | null;
}) {
  const leftG = useRef<THREE.Group | null>(null);
  const centerG = useRef<THREE.Group | null>(null);
  const rightG = useRef<THREE.Group | null>(null);

  useEffect(() => {
    RectAreaLightUniformsLib.init();
  }, []);

  return (
    <Canvas
      style={{ width: "100%", height: 700, display: "block", touchAction: "none" }}
      camera={{ position: [0, 0.15, 9.2], fov: 38, near: 0.1, far: 80 }}
      gl={{ antialias: true, alpha: false }}
      dpr={[1, 2]}
      onCreated={({ gl }) => {
        gl.outputColorSpace = THREE.SRGBColorSpace;
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
      }}
    >
      <Suspense fallback={null}>
        <SceneContent
          reduced={reducedMotion}
          scrollTriggerEl={scrollTriggerEl}
          leftG={leftG}
          centerG={centerG}
          rightG={rightG}
        />
      </Suspense>
    </Canvas>
  );
}
