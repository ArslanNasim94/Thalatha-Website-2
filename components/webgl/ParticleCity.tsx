"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { buildSkylineSamples2D, isNearTowerTip } from "./skyline-samples";

const TOTAL = 80_000;
const SILH = 2000;
const FORMATION_MS = 2000;

const PURPLE = new THREE.Color("#5B3FBF");
const VIOLET = new THREE.Color("#8B5CF6");
const GOLD = new THREE.Color("#E8C97A");

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

function ndcToWorldOnPlane(
  ndcX: number,
  ndcY: number,
  camera: THREE.PerspectiveCamera
): THREE.Vector3 {
  const ray = new THREE.Vector3(ndcX, ndcY, 0.5).unproject(camera);
  const dir = ray.sub(camera.position).normalize();
  const planeZ = 0;
  const denom = dir.z;
  if (Math.abs(denom) < 1e-6) return new THREE.Vector3(0, 0, 0);
  const t = (planeZ - camera.position.z) / denom;
  return camera.position.clone().add(dir.multiplyScalar(t));
}

const vertexShader = /* glsl */ `
attribute vec3 position;
attribute vec3 randomPos;
attribute vec3 colorAttr;
attribute float particleGlow;

uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;
uniform float uFormation;
uniform vec3 uMouseWorld;
uniform float uWindStrength;

varying vec3 vColor;
varying float vGlow;
varying float vFormation;

void main() {
  vec3 base = mix(randomPos, position, uFormation);
  vec3 delta = base - uMouseWorld;
  float d = length(delta);
  float falloff = 1.0 / (1.0 + d * d * 2.0);
  vec3 dir = d > 0.0001 ? normalize(delta) : vec3(0.0, 1.0, 0.0);
  vec3 displaced = base + dir * falloff * uWindStrength * 4.2;

  vec4 mvPosition = modelViewMatrix * vec4(displaced, 1.0);
  gl_Position = projectionMatrix * mvPosition;

  float nz = max(-mvPosition.z, 0.25);
  float depthT = clamp((nz - 6.0) / 11.0, 0.0, 1.0);
  float px = mix(3.0, 0.8, depthT);
  gl_PointSize = px * (420.0 / nz);

  vColor = colorAttr;
  vGlow = particleGlow;
  vFormation = uFormation;
}
`;

const fragmentShader = /* glsl */ `
precision highp float;

varying vec3 vColor;
varying float vGlow;
varying float vFormation;

void main() {
  vec2 p = gl_PointCoord - vec2(0.5);
  float r = length(p);
  if (r > 0.5) discard;

  float soft = 1.0 - smoothstep(0.22, 0.48, r);
  float bloom = vGlow > 0.5 ? smoothstep(0.46, 0.0, r) : 0.0;
  float alpha = (soft + bloom * 0.75) * mix(0.08, 1.0, smoothstep(0.0, 0.85, vFormation));
  vec3 col = vColor + vec3(0.08, 0.05, 0.12) * bloom;
  gl_FragColor = vec4(col, alpha * 0.92);
}
`;

function buildParticleAttributes() {
  const city = new Float32Array(TOTAL * 3);
  const random = new Float32Array(TOTAL * 3);
  const colors = new Float32Array(TOTAL * 3);
  const glow = new Float32Array(TOTAL);

  const samples2d = buildSkylineSamples2D(SILH);

  for (let i = 0; i < SILH; i++) {
    const sx = samples2d[i * 2]!;
    const sy = samples2d[i * 2 + 1]!;
    const z = (Math.random() - 0.5) * 0.35;
    city[i * 3] = sx + (Math.random() - 0.5) * 0.02;
    city[i * 3 + 1] = sy + (Math.random() - 0.5) * 0.02;
    city[i * 3 + 2] = z;

    random[i * 3] = (Math.random() - 0.5) * 18;
    random[i * 3 + 1] = (Math.random() - 0.5) * 18;
    random[i * 3 + 2] = (Math.random() - 0.5) * 18;

    const gold = isNearTowerTip(sx, sy);
    const isGlow = !gold && i % 12 === 0;
    const c = gold ? GOLD : isGlow ? VIOLET : PURPLE;
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
    glow[i] = isGlow ? 1 : 0;
  }

  const gx = 300;
  const gy = 260;
  let gi = 0;
  for (let iy = 0; iy < gy; iy++) {
    for (let ix = 0; ix < gx; ix++) {
      const i = SILH + gi;
      if (i >= TOTAL) break;
      const u = ix / (gx - 1);
      const v = iy / (gy - 1);
      const x = -4 + u * 8 + (Math.random() - 0.5) * 0.04;
      const y = -2 + v * 4 + (Math.random() - 0.5) * 0.04;
      const z = (Math.random() - 0.5) * 1.2;
      city[i * 3] = x;
      city[i * 3 + 1] = y;
      city[i * 3 + 2] = z;

      random[i * 3] = (Math.random() - 0.5) * 20;
      random[i * 3 + 1] = (Math.random() - 0.5) * 20;
      random[i * 3 + 2] = (Math.random() - 0.5) * 20;

      const isGlow = i % 12 === 0;
      const c = isGlow ? VIOLET : PURPLE;
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
      glow[i] = isGlow ? 1 : 0;
      gi++;
    }
  }

  return { city, random, colors, glow };
}

export function ParticleCity() {
  const hostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const canvas = document.createElement("canvas");
    canvas.style.position = "absolute";
    canvas.style.inset = "0";
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.pointerEvents = "none";
    canvas.style.zIndex = "0";
    host.appendChild(canvas);

    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: false,
      depth: true,
      powerPreference: "high-performance",
    });
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(1);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 80);
    camera.position.set(0, 0.35, 14);
    camera.lookAt(0, 0.2, 0);

    const { city, random, colors, glow } = buildParticleAttributes();

    const geom = new THREE.BufferGeometry();
    geom.setAttribute("position", new THREE.BufferAttribute(city, 3));
    geom.setAttribute("randomPos", new THREE.BufferAttribute(random, 3));
    geom.setAttribute("colorAttr", new THREE.BufferAttribute(colors, 3));
    geom.setAttribute("particleGlow", new THREE.BufferAttribute(glow, 1));

    const uniforms = {
      uFormation: { value: 0 },
      uMouseWorld: { value: new THREE.Vector3(0, 0, 0) },
      uWindStrength: { value: 0 },
    };

    const material = new THREE.ShaderMaterial({
      uniforms,
      vertexShader,
      fragmentShader,
      transparent: true,
      depthWrite: false,
      depthTest: true,
      blending: THREE.NormalBlending,
    });

    const points = new THREE.Points(geom, material);
    points.frustumCulled = false;
    scene.add(points);

    let raf = 0;
    let disposed = false;
    const start = performance.now();
    const mouseNdc = new THREE.Vector2(999, 999);
    let wind = 0;
    let prevMx = 0;
    let prevMy = 0;
    let hasPrev = false;

    const resize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const pr = Math.min(window.devicePixelRatio || 1, 2) * 0.5;
      const bw = Math.max(1, Math.floor(w * pr));
      const bh = Math.max(1, Math.floor(h * pr));
      renderer.setSize(bw, bh, false);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
    };

    const onMove = (e: MouseEvent) => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const x = (e.clientX / w) * 2 - 1;
      const y = -(e.clientY / h) * 2 + 1;
      mouseNdc.set(x, y);
      if (hasPrev) {
        const dx = e.clientX - prevMx;
        const dy = e.clientY - prevMy;
        const sp = Math.hypot(dx, dy);
        wind += Math.min(sp * 0.045, 1.8);
      }
      prevMx = e.clientX;
      prevMy = e.clientY;
      hasPrev = true;
    };

    const onLeave = () => {
      hasPrev = false;
      mouseNdc.set(999, 999);
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("mouseleave", onLeave);

    const tick = (now: number) => {
      if (disposed) return;
      raf = requestAnimationFrame(tick);

      const t = Math.min(1, (now - start) / FORMATION_MS);
      uniforms.uFormation.value = easeOutCubic(t);

      wind *= 0.88;
      uniforms.uWindStrength.value *= 0.92;
      uniforms.uWindStrength.value += wind * 0.08;
      uniforms.uWindStrength.value = Math.min(uniforms.uWindStrength.value, 2.8);

      const mw = ndcToWorldOnPlane(mouseNdc.x, mouseNdc.y, camera);
      uniforms.uMouseWorld.value.copy(mw);

      renderer.render(scene, camera);
    };

    raf = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseleave", onLeave);
      geom.dispose();
      material.dispose();
      renderer.dispose();
      host.removeChild(canvas);
    };
  }, []);

  return (
    <div
      ref={hostRef}
      aria-hidden
      style={{
        position: "absolute",
        inset: 0,
        zIndex: 0,
        pointerEvents: "none",
      }}
    />
  );
}
