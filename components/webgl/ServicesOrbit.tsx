"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import {
  CATEGORY_COLOR,
  SERVICES_ORBIT_LIST,
  type ServiceNode,
} from "./services-orbit-data";

const DEG = Math.PI / 180;

const SERVICES = SERVICES_ORBIT_LIST;

const ORBIT_PARAMS = {
  inner: { rx: 3.5, ry: 2.2, rotX: -0.4, rotZ: 0, speed: 0.42 },
  middle: { rx: 5.5, ry: 3.5, rotX: -0.3, rotZ: 0.2, speed: 0.26 },
  outer: { rx: 7.5, ry: 4.8, rotX: -0.25, rotZ: -0.15, speed: 0.16 },
} as const;

type PlanetUserData = {
  service: ServiceNode;
  baseScale: number;
  hoverScale: number;
  particles: {
    mesh: THREE.Mesh;
    vx: number;
    vy: number;
    vz: number;
    life: number;
  }[];
};

function drawServiceIcon(
  ctx: CanvasRenderingContext2D,
  id: string,
  cx: number,
  cy: number,
  size: number
) {
  ctx.save();
  ctx.translate(cx, cy);
  const s = size / 24;
  ctx.scale(s, s);
  ctx.strokeStyle = "rgba(232,201,122,0.95)";
  ctx.fillStyle = "rgba(139,92,246,0.9)";
  ctx.lineWidth = 1.4;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  const draw = (fn: () => void) => {
    ctx.beginPath();
    fn();
  };

  switch (id) {
    case "plumbing":
      draw(() => {
        ctx.moveTo(-8, 6);
        ctx.lineTo(8, -6);
      });
      ctx.stroke();
      draw(() => ctx.arc(0, -2, 5, 0, Math.PI * 2));
      ctx.stroke();
      break;
    case "electrical":
      draw(() => {
        ctx.moveTo(0, -10);
        ctx.lineTo(-6, 4);
        ctx.lineTo(0, 0);
        ctx.lineTo(6, 4);
        ctx.closePath();
      });
      ctx.fill();
      ctx.stroke();
      break;
    case "ac":
      draw(() => ctx.roundRect(-10, -6, 20, 12, 3));
      ctx.stroke();
      draw(() => {
        ctx.moveTo(-6, 2);
        ctx.lineTo(6, 2);
        ctx.moveTo(-6, -2);
        ctx.lineTo(6, -2);
      });
      ctx.stroke();
      break;
    case "cleaning":
      draw(() => ctx.arc(0, 2, 8, Math.PI * 1.15, Math.PI * 1.85));
      ctx.stroke();
      draw(() => ctx.moveTo(-2, -6));
      ctx.lineTo(2, -6);
      ctx.lineTo(4, -10);
      ctx.lineTo(-4, -10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    case "painting":
      draw(() => ctx.arc(0, 0, 8, 0, Math.PI * 2));
      ctx.stroke();
      draw(() => {
        ctx.moveTo(-6, -4);
        ctx.lineTo(6, 4);
      });
      ctx.stroke();
      break;
    case "gardening":
      draw(() => {
        ctx.moveTo(0, 8);
        ctx.quadraticCurveTo(-10, -2, 0, -8);
        ctx.quadraticCurveTo(10, -2, 0, 8);
      });
      ctx.fill();
      ctx.stroke();
      break;
    case "appliance":
      draw(() => ctx.roundRect(-8, -8, 16, 16, 2));
      ctx.stroke();
      draw(() => ctx.arc(0, 0, 3, 0, Math.PI * 2));
      ctx.stroke();
      break;
    case "tv":
      draw(() => ctx.roundRect(-10, -7, 20, 14, 2));
      ctx.stroke();
      draw(() => ctx.moveTo(0, 7));
      ctx.lineTo(0, 11);
      ctx.stroke();
      break;
    case "locksmith":
      draw(() => ctx.arc(2, -2, 6, 0.3, Math.PI * 2.2));
      ctx.stroke();
      draw(() => ctx.arc(-4, 4, 3, 0, Math.PI * 2));
      ctx.stroke();
      break;
    case "carwash":
      draw(() => ctx.arc(0, 2, 8, 0, Math.PI * 2));
      ctx.stroke();
      draw(() => {
        ctx.moveTo(-10, -4);
        ctx.lineTo(10, -4);
      });
      ctx.stroke();
      break;
    case "handyman":
      draw(() => ctx.moveTo(-8, 8));
      ctx.lineTo(0, -8);
      ctx.lineTo(8, 8);
      ctx.stroke();
      break;
    case "pest":
      draw(() => {
        ctx.moveTo(-6, 6);
        ctx.lineTo(0, -8);
        ctx.lineTo(6, 6);
      });
      ctx.stroke();
      draw(() => ctx.arc(0, 2, 3, 0, Math.PI * 2));
      ctx.stroke();
      break;
    default:
      draw(() => ctx.arc(0, 0, 6, 0, Math.PI * 2));
      ctx.stroke();
  }
  ctx.restore();
}

function buildLabelTexture(service: ServiceNode): THREE.CanvasTexture {
  const w = 256;
  const h = 256;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    const t = new THREE.CanvasTexture(canvas);
    return t;
  }
  const bg = CATEGORY_COLOR[service.category];
  ctx.fillStyle = bg;
  ctx.beginPath();
  const r = 48;
  ctx.roundRect(8, 8, w - 16, h - 16, r);
  ctx.fill();
  ctx.strokeStyle = "rgba(139,92,246,0.35)";
  ctx.lineWidth = 2;
  ctx.stroke();

  drawServiceIcon(ctx, service.id, w / 2, 96, 56);

  ctx.font = '600 11px "DM Sans", system-ui, sans-serif';
  ctx.fillStyle = "rgba(245,243,255,0.92)";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(service.name, w / 2, 188);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function makeOrbitLine(
  rx: number,
  ry: number,
  rotX: number,
  rotZ: number
): THREE.LineLoop {
  const curve = new THREE.EllipseCurve(0, 0, rx, ry, 0, Math.PI * 2, false, 0);
  const pts = curve.getPoints(160).map((p) => new THREE.Vector3(p.x, p.y, 0));
  const geom = new THREE.BufferGeometry().setFromPoints(pts);
  const mat = new THREE.LineBasicMaterial({
    color: new THREE.Color("#5B3FBF"),
    transparent: true,
    opacity: 0.2,
  });
  const line = new THREE.LineLoop(geom, mat);
  line.rotation.x = rotX;
  line.rotation.z = rotZ;
  return line;
}

export type ServicesOrbitProps = {
  className?: string;
  reducedMotion?: boolean;
};

export function ServicesOrbit({ className, reducedMotion }: ServicesOrbitProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasHostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host) return;

    const canvas = document.createElement("canvas");
    canvas.style.display = "block";
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.touchAction = "none";
    host.appendChild(canvas);

    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 80);
    camera.position.set(0, 0, 12);

    scene.add(new THREE.AmbientLight(0xffffff, 0.35));
    const sunLight = new THREE.PointLight(0x8b5cf6, 3, 20, 1.5);
    sunLight.position.set(0, 0, 0);
    scene.add(sunLight);

    const sunGeom = new THREE.SphereGeometry(1.2, 32, 32);
    const sunMat = new THREE.MeshStandardMaterial({
      color: "#5B3FBF",
      emissive: "#3D2785",
      emissiveIntensity: 0.5,
      roughness: 0.35,
      metalness: 0.2,
    });
    const sunMesh = new THREE.Mesh(sunGeom, sunMat);
    scene.add(sunMesh);

    const coronaGeom = new THREE.TorusGeometry(1.5, 0.02, 8, 64);
    const coronaMat = new THREE.MeshStandardMaterial({
      color: "#E8C97A",
      emissive: "#E8C97A",
      emissiveIntensity: 0.25,
      roughness: 0.4,
      metalness: 0.6,
    });
    const corona = new THREE.Mesh(coronaGeom, coronaMat);
    corona.rotation.x = Math.PI / 2.4;
    scene.add(corona);

    scene.add(makeOrbitLine(3.5, 2.2, -0.4, 0));
    scene.add(makeOrbitLine(5.5, 3.5, -0.3, 0.2));
    scene.add(makeOrbitLine(7.5, 4.8, -0.25, -0.15));

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2(9999, 9999);

    const planets: THREE.Mesh[] = [];

    const byOrbit = {
      inner: SERVICES.filter((s) => s.orbit === "inner"),
      middle: SERVICES.filter((s) => s.orbit === "middle"),
      outer: SERVICES.filter((s) => s.orbit === "outer"),
    };

    (["inner", "middle", "outer"] as const).forEach((orbitKey) => {
      const list = byOrbit[orbitKey];
      const { rx, ry, rotX, rotZ, speed } = ORBIT_PARAMS[orbitKey];
      const group = new THREE.Group();
      group.rotation.x = rotX;
      group.rotation.z = rotZ;
      scene.add(group);

      list.forEach((service, i) => {
        const tex = buildLabelTexture(service);
        const mat = new THREE.MeshStandardMaterial({
          map: tex,
          color: 0xffffff,
          roughness: 0.55,
          metalness: 0.08,
          transparent: true,
          side: THREE.DoubleSide,
        });
        const mesh = new THREE.Mesh(
          new THREE.CylinderGeometry(0.7, 0.7, 0.08, 32),
          mat
        );
        const phase = (i / Math.max(1, list.length)) * Math.PI * 2;
        const ud: PlanetUserData = {
          service,
          baseScale: 1,
          hoverScale: 1,
          particles: [],
        };
        mesh.userData.orbit = { group, rx, ry, speed, phase, ud };
        mesh.userData.ud = ud;
        group.add(mesh);
        planets.push(mesh);
      });
    });

    let disposed = false;
    let raf = 0;
    const clock = new THREE.Clock();
    const mouseFrac = { x: 0, y: 0 };
    const camTarget = { yaw: 0, pitch: 0, yawGoal: 0, pitchGoal: 0 };
    const tmpV = new THREE.Vector3();
    const tmpCamDir = new THREE.Vector3();

    const resize = () => {
      const w = host.clientWidth || 1;
      const h = host.clientHeight || 1;
      const pr = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(pr);
      renderer.setSize(w, h, false);
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
    };

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = (e.clientX - rect.left) / Math.max(1, rect.width);
      const y = (e.clientY - rect.top) / Math.max(1, rect.height);
      mouseFrac.x = x;
      mouseFrac.y = y;
      pointerNdc.x = x * 2 - 1;
      pointerNdc.y = -(y * 2 - 1);
    };

    const onLeave = () => {
      pointerNdc.set(9999, 9999);
    };

    const onClick = () => {
      raycaster.setFromCamera(pointerNdc, camera);
      const hit = raycaster.intersectObjects(planets, false)[0];
      if (!hit?.object) return;
      const ud = (hit.object as THREE.Mesh).userData.ud as PlanetUserData | undefined;
      if (!ud) return;
      const mesh = hit.object as THREE.Mesh;
      mesh.getWorldPosition(tmpV);
      tmpV.normalize();
      camTarget.yawGoal = Math.atan2(tmpV.x, tmpV.z);
      camTarget.pitchGoal = Math.asin(THREE.MathUtils.clamp(tmpV.y, -0.95, 0.95));
    };

    let hoveredMesh: THREE.Mesh | null = null;
    let lastTipId = "";

    const tip = document.createElement("div");
    tip.style.cssText = [
      "position:fixed",
      "left:0",
      "top:0",
      "pointer-events:none",
      "z-index:80",
      "padding:10px 14px",
      "border-radius:12px",
      "background:rgba(21,15,40,0.92)",
      "border:1px solid rgba(139,92,246,0.28)",
      "box-shadow:0 12px 40px rgba(0,0,0,0.45)",
      "opacity:0",
      "visibility:hidden",
      "transform:translate(-50%, calc(-100% - 16px))",
      "transition:opacity 0.2s ease",
    ].join(";");
    const tipTitle = document.createElement("div");
    tipTitle.style.cssText = [
      'font-family:"Cabinet Grotesk", var(--font-display)',
      "font-weight:600",
      "font-size:15px",
      "color:var(--t-text-1)",
      "white-space:nowrap",
    ].join(";");
    const tipSub = document.createElement("div");
    tipSub.textContent = "Tap to explore";
    tipSub.style.cssText = [
      "margin-top:4px",
      "font-family:var(--font-body)",
      "font-size:12px",
      "color:var(--t-text-3)",
    ].join(";");
    tip.appendChild(tipTitle);
    tip.appendChild(tipSub);
    document.body.appendChild(tip);

    const spawnParticles = (mesh: THREE.Mesh) => {
      if (reducedMotion) return;
      const ud = mesh.userData.ud as PlanetUserData;
      ud.particles.forEach((p) => {
        scene.remove(p.mesh);
        p.mesh.geometry.dispose();
        (p.mesh.material as THREE.Material).dispose();
      });
      ud.particles.length = 0;
      const pMat = new THREE.MeshBasicMaterial({
        color: "#E8C97A",
        transparent: true,
        opacity: 0.95,
        depthWrite: false,
      });
      for (let i = 0; i < 3; i++) {
        const pGeom = new THREE.SphereGeometry(0.06, 8, 8);
        const pm = new THREE.Mesh(pGeom, pMat.clone());
        mesh.getWorldPosition(tmpV);
        pm.position.copy(tmpV);
        pm.position.y += 0.15 * (i - 1);
        const ang = (i / 3) * Math.PI * 2;
        ud.particles.push({
          mesh: pm,
          vx: Math.cos(ang) * 0.08,
          vy: 0.06 + Math.random() * 0.04,
          vz: Math.sin(ang) * 0.08,
          life: 1,
        });
        scene.add(pm);
      }
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);
    canvas.addEventListener("click", onClick);

    const tick = () => {
      if (disposed) return;
      raf = requestAnimationFrame(tick);
      const dt = Math.min(clock.getDelta(), 0.05);
      const time = performance.now() * 0.001;

      sunMesh.rotation.y += reducedMotion ? 0 : 0.003;
      sunMesh.scale.setScalar(Math.sin(time * 0.8) * 0.05 + 1);
      corona.rotation.z += reducedMotion ? 0 : 0.002;

      camTarget.yaw += (camTarget.yawGoal - camTarget.yaw) * 0.06;
      camTarget.pitch += (camTarget.pitchGoal - camTarget.pitch) * 0.06;

      const mx = (mouseFrac.x - 0.5) * 2;
      const my = (mouseFrac.y - 0.5) * 2;
      const tiltYaw = mx * 5 * DEG + camTarget.yaw * 0.35;
      const tiltPitch = -my * 8 * DEG + camTarget.pitch * 0.35;
      const dist = 12;
      camera.position.x = Math.sin(tiltYaw) * Math.cos(tiltPitch) * dist;
      camera.position.y = Math.sin(tiltPitch) * dist;
      camera.position.z = Math.cos(tiltYaw) * Math.cos(tiltPitch) * dist;
      camera.lookAt(0, 0, 0);

      for (const mesh of planets) {
        const o = mesh.userData.orbit as {
          group: THREE.Group;
          rx: number;
          ry: number;
          speed: number;
          phase: number;
          ud: PlanetUserData;
        };
        o.phase += o.speed * dt * (reducedMotion ? 0.35 : 1);
        const x = o.rx * Math.cos(o.phase);
        const y = o.ry * Math.sin(o.phase);
        mesh.position.set(x, y, 0);

        const toCam = tmpCamDir.copy(camera.position).sub(mesh.getWorldPosition(tmpV)).normalize();
        mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), toCam);

        const ud = o.ud;
        const targetScale = ud.hoverScale;
        ud.baseScale += (targetScale - ud.baseScale) * (reducedMotion ? 0.25 : 0.12);
        mesh.scale.setScalar(ud.baseScale);
      }

      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(planets, false);
      const nextHover = hits[0]?.object as THREE.Mesh | undefined;
      if (nextHover !== hoveredMesh) {
        if (hoveredMesh) {
          const prevUd = hoveredMesh.userData.ud as PlanetUserData;
          prevUd.hoverScale = 1;
        }
        hoveredMesh = nextHover ?? null;
        if (hoveredMesh) {
          const hud = hoveredMesh.userData.ud as PlanetUserData;
          hud.hoverScale = 1.15;
          spawnParticles(hoveredMesh);
        }
        if (!hoveredMesh) {
          tip.style.opacity = "0";
          tip.style.visibility = "hidden";
          lastTipId = "";
        }
      }

      if (hoveredMesh) {
        hoveredMesh.getWorldPosition(tmpV);
        tmpV.project(camera);
        const rect = canvas.getBoundingClientRect();
        const tx = rect.left + (tmpV.x * 0.5 + 0.5) * rect.width;
        const ty = rect.top + (-tmpV.y * 0.5 + 0.5) * rect.height;
        const ud = hoveredMesh.userData.ud as PlanetUserData;
        if (ud.service.id !== lastTipId) {
          lastTipId = ud.service.id;
          tipTitle.textContent = ud.service.name;
        }
        tip.style.left = `${tx}px`;
        tip.style.top = `${ty}px`;
        tip.style.opacity = "1";
        tip.style.visibility = "visible";
      }

      for (const mesh of planets) {
        const ud = mesh.userData.ud as PlanetUserData;
        for (let i = ud.particles.length - 1; i >= 0; i--) {
          const p = ud.particles[i]!;
          p.life -= dt * 1.1;
          p.mesh.position.x += p.vx;
          p.mesh.position.y += p.vy;
          p.mesh.position.z += p.vz;
          (p.mesh.material as THREE.MeshBasicMaterial).opacity = Math.max(0, p.life);
          if (p.life <= 0) {
            scene.remove(p.mesh);
            p.mesh.geometry?.dispose();
            (p.mesh.material as THREE.Material).dispose();
            ud.particles.splice(i, 1);
          }
        }
      }

      renderer.render(scene, camera);
    };

    raf = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("click", onClick);
      sunGeom.dispose();
      sunMat.dispose();
      coronaGeom.dispose();
      coronaMat.dispose();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry?.dispose();
          const m = obj.material;
          if (Array.isArray(m)) m.forEach((x) => x.dispose());
          else m?.dispose();
        } else if (obj instanceof THREE.LineLoop) {
          obj.geometry.dispose();
          (obj.material as THREE.Material).dispose();
        }
      });
      renderer.dispose();
      host.removeChild(canvas);
      tip.remove();
    };
  }, [reducedMotion]);

  return (
    <div
      ref={wrapRef}
      className={className}
      style={{ position: "relative", width: "100%", height: 600 }}
    >
      <div
        ref={canvasHostRef}
        style={{
          position: "absolute",
          inset: 0,
          overflow: "hidden",
        }}
      />
    </div>
  );
}

export type { ServiceNode } from "./services-orbit-data";
export { SERVICES_ORBIT_LIST } from "./services-orbit-data";
