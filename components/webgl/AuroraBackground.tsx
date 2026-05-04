"use client";

import { Renderer, Program, Mesh, Triangle, Vec2 } from "ogl";
import { useEffect, useRef } from "react";

const vertex = /* glsl */ `
attribute vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

const fragment = /* glsl */ `
precision highp float;
uniform float uTime;
uniform vec2 uResolution;
uniform vec2 uMouse;
uniform vec2 uRippleCenter;
uniform float uRippleStrength;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p);
  f = f*f*(3.0-2.0*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x),
             mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y);
}
float fbm(vec2 p) {
  float v = 0.0; float a = 0.5;
  for(int i=0;i<6;i++){ v += a*noise(p); p*=2.1; a*=0.5; }
  return v;
}

void main() {
  vec2 uv = gl_FragCoord.xy / uResolution;
  vec2 toRipple = uv - uRippleCenter;
  float rippleDist = length(toRipple);
  uv += normalize(toRipple + 1e-5) * uRippleStrength * 0.07 * exp(-rippleDist * rippleDist * 180.0);

  vec2 m = uMouse / uResolution;

  float t = uTime * 0.15;
  vec2 q = vec2(fbm(uv + t), fbm(uv + vec2(1.0)));
  vec2 r = vec2(fbm(uv + 2.0*q + vec2(1.7,9.2)+0.15*t),
                fbm(uv + 2.0*q + vec2(8.3,2.8)+0.126*t));
  float f = fbm(uv + 2.2*r);

  vec3 col = mix(vec3(0.024, 0.016, 0.059),
                 vec3(0.357, 0.247, 0.749),
                 clamp(f*f*4.0, 0.0, 1.0));
  col = mix(col, vec3(0.486, 0.231, 0.929),
            clamp(length(q), 0.0, 1.0));
  col = mix(col, vec3(0.545, 0.361, 0.984),
            clamp(length(r.x), 0.0, 1.0));

  float mouseDist = length(uv - m);
  col += 0.04 * vec3(0.545, 0.361, 0.984) * (1.0 / (mouseDist * 8.0 + 1.0));

  gl_FragColor = vec4(col * 1.1, 1.0);
}
`;

export type AuroraRipple = { x: number; y: number; start: number };

export function AuroraBackground({
  ripples,
  reducedMotion,
}: {
  ripples: AuroraRipple[];
  reducedMotion?: boolean;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const ripplesRef = useRef<AuroraRipple[]>(ripples);
  ripplesRef.current = ripples;

  useEffect(() => {
    const wrap = containerRef.current;
    if (!wrap) return;

    const renderer = new Renderer({
      dpr: Math.min(window.devicePixelRatio || 1, 2),
      alpha: false,
      depth: false,
      webgl: 1,
    });
    const gl = renderer.gl;
    gl.canvas.style.width = "100%";
    gl.canvas.style.height = "100%";
    gl.canvas.style.display = "block";
    wrap.appendChild(gl.canvas);

    const geometry = new Triangle(gl);
    const resolution = new Vec2(gl.canvas.width, gl.canvas.height);
    const mouse = new Vec2(gl.canvas.width * 0.5, gl.canvas.height * 0.5);
    const rippleCenter = new Vec2(gl.canvas.width * 0.5, gl.canvas.height * 0.5);

    const program = new Program(gl, {
      vertex,
      fragment,
      uniforms: {
        uTime: { value: 0 },
        uResolution: { value: resolution },
        uMouse: { value: mouse },
        uRippleCenter: { value: rippleCenter },
        uRippleStrength: { value: 0 },
      },
    });

    const mesh = new Mesh(gl, { geometry, program });
    mesh.frustumCulled = false;

    const resize = () => {
      const r = wrap.getBoundingClientRect();
      renderer.setSize(r.width, r.height);
      resolution.set(gl.canvas.width, gl.canvas.height);
    };

    const onPointer = (e: PointerEvent) => {
      const r = wrap.getBoundingClientRect();
      const dpr = renderer.dpr;
      const mx = (e.clientX - r.left) * dpr;
      const myFromBottom = (r.height - (e.clientY - r.top)) * dpr;
      mouse.set(mx, myFromBottom);
    };

    resize();
    window.addEventListener("resize", resize);
    wrap.addEventListener("pointermove", onPointer, { passive: true });

    let raf = 0;
    const t0 = performance.now();

    const update = () => {
      raf = requestAnimationFrame(update);
      const nowMs = performance.now();
      program.uniforms.uTime.value = (nowMs - t0) / 1000;

      const list = ripplesRef.current;
      let best = 0;
      let cx = 0.5;
      let cy = 0.5;
      for (let i = 0; i < list.length; i++) {
        const rp = list[i];
        const age = (nowMs - rp.start) / 1000;
        if (age < 0 || age > 1.2) continue;
        const falloff = Math.max(0, 1 - age / 0.85);
        const amp = reducedMotion ? 0 : falloff * falloff;
        if (amp > best) {
          best = amp;
          cx = rp.x;
          cy = rp.y;
        }
      }
      program.uniforms.uRippleStrength.value = best;
      program.uniforms.uRippleCenter.value.set(
        cx * gl.canvas.width,
        (1 - cy) * gl.canvas.height
      );

      renderer.render({ scene: mesh });
    };

    raf = requestAnimationFrame(update);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      wrap.removeEventListener("pointermove", onPointer);
      program.remove();
      geometry.remove();
      if (gl.canvas.parentNode === wrap) wrap.removeChild(gl.canvas);
    };
  }, [reducedMotion]);

  return (
    <div
      ref={containerRef}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        zIndex: 0,
        pointerEvents: "auto",
      }}
      aria-hidden
    />
  );
}
