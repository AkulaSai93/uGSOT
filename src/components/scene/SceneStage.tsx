"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { gsap } from "gsap";
import { sceneState } from "@/lib/sceneState";
import {
  buildDust,
  buildParticles,
  ORBIT_RADIUS,
  SPHERE_SIZE,
} from "./particles";
import {
  dustFragment,
  dustVertex,
  particleFragment,
  particleVertex,
} from "./shaders";
import { BLEND, C, PALETTE } from "./look";

/**
 * The hero's particle scene, ported from the 3D prologue (SceneCanvas.tsx,
 * there React Three Fiber + bloom; here plain three.js).
 *
 * It fills the hero's stage, behind the copy (see Hero.tsx). The particles
 * gather into an orbit ring centred on the hero's [data-orbit-anchor] box,
 * then the hero holds them part-way toward a dotted sphere (sceneState.morph),
 * which reads as a big swirling cloud. sceneState.shift nudges it sideways
 * and sceneState.veil hides it while the campus film fills the screen.
 * It renders only while it is on screen, on GSAP's ticker.
 */

/** where the sphere sits (for the part-way blend toward it): x / y offset as
 *  a share of the visible size, and the share of the width / height it fills */
const SPHERE = {
  desktop: { x: 0, y: 0.17, w: 0.42, h: 0.56 },
  // phones: low, in the empty space under the copy, clear of the text
  mobile: { x: 0, y: -0.38, w: 0.95, h: 0.24 },
};

type Box = { cx: number; cy: number; w: number; h: number };

/**
 * Where the ring sits, in px: centred on the anchor box and about its size.
 * Phones: a whole ring below the copy.
 */
function ringLayout(w: number, h: number, content: Box | null) {
  const cx = content?.cx ?? w / 2;
  if (w >= 1024)
    return {
      cx,
      cy: content?.cy ?? (h + 80) / 2,
      d: content
        ? Math.min(h * 0.78, w * 0.48, Math.max(content.w, content.h) * 1.05)
        : Math.min(h * 0.98, w * 0.85),
    };
  if (w < 640)
    return {
      cx,
      cy: content?.cy ?? h * 0.45,
      d: content ? Math.min(h * 0.46, w * 1.05) : Math.min(h * 0.84, w * 1.55),
    };
  return { cx, cy: content?.cy ?? h * 0.45, d: h * 0.84 };
}

/** how fast the particles move, against real time */
const SPEED = 0.2;

const smooth = (t: number) => t * t * (3 - 2 * t);
const damp = THREE.MathUtils.damp;

export default function SceneStage() {
  const host = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const haze = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current;
    const holder = box.current;
    if (!el || !holder) return;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: false,
        premultipliedAlpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return; // no WebGL: the dark ground and the haze stay on their own
    }
    renderer.setClearColor(0x000000, 0);
    // a capped pixel ratio (1 on phones) so the scroll stays at full frame rate
    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1 : 1.5),
    );
    const canvas = renderer.domElement;
    canvas.style.cssText =
      "position:absolute;inset:0;width:100%;height:100%;display:block";
    holder.appendChild(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 60);
    camera.position.set(0, 0, 7);

    /* ------------------------------------------------ the particles */
    // fewer on phones, where the cloud is small and the GPU is weaker
    const count = window.innerWidth < 768 ? 16000 : 45000;
    const data = buildParticles(count);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(data.pos0, 3));
    geometry.setAttribute("aPos1", new THREE.BufferAttribute(data.pos1, 4));
    geometry.setAttribute("aChaos", new THREE.BufferAttribute(data.chaos, 3));
    geometry.setAttribute("aRandom", new THREE.BufferAttribute(data.random, 4));
    geometry.setAttribute("aOrbit", new THREE.BufferAttribute(data.orbit, 1));

    const material = new THREE.ShaderMaterial({
      vertexShader: particleVertex,
      fragmentShader: particleFragment,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      ...BLEND,
      uniforms: {
        uTime: { value: 0 },
        uProgress: { value: 0 },
        uIntro: { value: reduce ? 1 : 0 },
        uSize: { value: 17 },
        uOrbitSize: { value: 1.6 },
        uPixelRatio: { value: renderer.getPixelRatio() },
        uScale: { value: 1 },
        uMouse: { value: new THREE.Vector3(99, 99, 0) },
        uMouseStrength: { value: 0 },
        uIndigo: { value: C(PALETTE.indigo) },
        uTeal: { value: C(PALETTE.teal) },
        uArc: { value: C(PALETTE.arc) },
        uViolet: { value: C(PALETTE.violet) },
        uDust: { value: C(PALETTE.dust) },
        uRed: { value: C(PALETTE.red) },
      },
    });

    const group = new THREE.Group();
    const points = new THREE.Points(geometry, material);
    points.frustumCulled = false;
    group.add(points);
    scene.add(group);

    /* ------------------------------------------------ background dust */
    const dustData = buildDust(1400);
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(dustData.pos, 3),
    );
    dustGeo.setAttribute("aRnd", new THREE.BufferAttribute(dustData.rnd, 1));
    const dustMat = new THREE.ShaderMaterial({
      vertexShader: dustVertex,
      fragmentShader: dustFragment,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      ...BLEND,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: renderer.getPixelRatio() },
        uColor: { value: C("#f2ebe0") },
      },
    });
    const dust = new THREE.Points(dustGeo, dustMat);
    dust.frustumCulled = false;
    dust.renderOrder = -1;
    scene.add(dust);

    /* ------------------------------------------------ layout */
    const anchors = Array.from(
      document.querySelectorAll<HTMLElement>("#hero [data-orbit-anchor]"),
    );
    const measure = (): Box | null => {
      const f = el.getBoundingClientRect();
      let l = Infinity,
        t = Infinity,
        r = -Infinity,
        b = -Infinity;
      for (const a of anchors) {
        const rc = a.getBoundingClientRect();
        if (!rc.width && !rc.height) continue;
        l = Math.min(l, rc.left);
        t = Math.min(t, rc.top);
        r = Math.max(r, rc.right);
        b = Math.max(b, rc.bottom);
      }
      if (l === Infinity) return null;
      return {
        cx: (l + r) / 2 - f.left,
        cy: (t + b) / 2 - f.top,
        w: r - l,
        h: b - t,
      };
    };

    const view = { vw: 1, vh: 1, mobile: false };
    let ring = ringLayout(1, 1, null);
    // the ring's transform and the sphere's, in world units
    const ring0 = { x: 0, y: 0, s: 1 };
    const sphere = { x: 0, y: 0, s: 1 };
    const fit = () => {
      const w = Math.max(1, el.clientWidth);
      const h = Math.max(1, el.clientHeight);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      view.vh =
        2 *
        Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) *
        camera.position.z;
      view.vw = view.vh * camera.aspect;
      view.mobile = camera.aspect < 0.9;
      const k = view.vh / h; // world units per px

      ring = ringLayout(w, h, measure());
      ring0.x = (ring.cx - w / 2) * k;
      ring0.y = (h / 2 - ring.cy) * k;
      ring0.s = (ring.d * k) / (ORBIT_RADIUS * 2);

      const L = view.mobile ? SPHERE.mobile : SPHERE.desktop;
      sphere.x = view.vw * L.x;
      sphere.y = view.vh * L.y;
      sphere.s = Math.min(
        1.25,
        (view.vw * L.w) / SPHERE_SIZE,
        (view.vh * L.h) / SPHERE_SIZE,
      );

      material.uniforms.uOrbitSize.value = 1.6 * ring0.s;
      material.uniforms.uPixelRatio.value = renderer.getPixelRatio();
      dustMat.uniforms.uPixelRatio.value = renderer.getPixelRatio();
      el.style.setProperty("--cx", `${ring.cx}px`);
      el.style.setProperty("--cy", `${ring.cy}px`);
      el.style.setProperty("--d", `${ring.d}px`);
    };
    fit();

    /* ------------------------------------------------ pointer */
    const pointer = { x: 0, y: 0, px: -1e4, py: -1e4, active: false };
    const smoothed = new THREE.Vector2();
    const ray = new THREE.Raycaster();
    const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    const hit = new THREE.Vector3();
    const onMove = (e: PointerEvent) => {
      const b = el.getBoundingClientRect();
      pointer.x = ((e.clientX - b.left) / b.width) * 2 - 1;
      pointer.y = -(((e.clientY - b.top) / b.height) * 2 - 1);
      pointer.px = e.clientX - b.left;
      pointer.py = e.clientY - b.top;
      pointer.active = e.pointerType === "mouse";
    };
    const onLeave = () => (pointer.active = false);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);

    /* ------------------------------------------------ loop */
    const timer = new THREE.Timer();
    const u = material.uniforms;

    /* the colour cycle: it holds each set of colours (band, its lit side,
       the bright arc, the big soft bubbles, the dust) for a few seconds,
       then blends slowly into the next, the ring and the cloud alike */
    const CYCLE = [
      [PALETTE.indigo, PALETTE.teal, PALETTE.arc, PALETTE.violet, "#f2ebe0"],
      ["#4fd6a0", "#b4f5c9", "#e6ff9a", "#34c48c", "#d2f7e1"], // green
      ["#4fb8f7", "#8ff0ff", "#c9b8ff", "#4a90f0", "#d9ecff"], // sky
      ["#a78bfa", "#f0abfc", "#ff9fb8", "#b871f0", "#fbe0f1"], // violet and rose
    ].map((set) => set.map(C));
    const HOLD = 3.5; // seconds on each set
    const MIX = 2; // seconds to blend into the next
    const tint = (t: number) => {
      // the clock can read NaN on the very first frame: skip it
      if (!Number.isFinite(t) || t < 0) return;
      const step = HOLD + MIX;
      const k = Math.floor(t / step);
      const f = smooth(Math.min(1, Math.max(0, (t - k * step - HOLD) / MIX)));
      const a = CYCLE[k % CYCLE.length];
      const b = CYCLE[(k + 1) % CYCLE.length];
      [u.uIndigo, u.uTeal, u.uArc, u.uViolet, dustMat.uniforms.uColor].forEach(
        (uni, i) => {
          (uni.value as THREE.Vector3).lerpVectors(a[i], b[i], f);
        },
      );
    };

    let first = true;
    const frame = () => {
      timer.update(performance.now());
      const dt = Math.min(timer.getDelta(), 0.05);
      const t = timer.getElapsed();
      const st = sceneState;
      const p = Math.min(1, st.morph);
      // 0 → 1 as the ring opens into the cloud (it is held at p ≈ 0.5)
      const opened = Math.min(1, p / 0.45);

      // the particles' own motion (the swirl, the ring's spin, the flicker)
      // runs on a slowed clock, so the cloud drifts calmly
      u.uTime.value = t * SPEED;
      u.uProgress.value = p;
      if (!reduce) tint(t);
      dustMat.uniforms.uTime.value = t * SPEED;
      dust.position.y = opened * 0.8;

      // pointer → world (plane z = 0); on the ring, react only near it
      smoothed.x = damp(smoothed.x, pointer.x, 5, dt);
      smoothed.y = damp(smoothed.y, pointer.y, 5, dt);
      ray.setFromCamera(smoothed, camera);
      if (ray.ray.intersectPlane(plane, hit)) u.uMouse.value.copy(hit);
      const near =
        p > 0.3 ||
        Math.hypot(pointer.px - ring.cx, pointer.py - ring.cy) < ring.d * 0.85;
      u.uMouseStrength.value = damp(
        u.uMouseStrength.value,
        pointer.active && near ? 1 : 0,
        3,
        dt,
      );
      camera.position.x = damp(camera.position.x, smoothed.x * 0.3, 2.5, dt);
      camera.position.y = damp(camera.position.y, smoothed.y * 0.2, 2.5, dt);
      // look straight ahead: turning toward an off-centre ring would squash it
      camera.lookAt(camera.position.x, camera.position.y, 0);

      // from the ring's place toward the sphere's, as far as the morph goes
      const f = smooth(p);
      const tx = ring0.x + (sphere.x - ring0.x) * f + view.vw * st.shift;
      const ty = ring0.y + (sphere.y - ring0.y) * f;
      const ts = ring0.s + (sphere.s - ring0.s) * f;
      if (first) {
        group.position.set(tx, ty, 0);
        group.scale.setScalar(ts);
        first = false;
      } else {
        group.position.x = damp(group.position.x, tx, 4, dt);
        group.position.y = damp(group.position.y, ty, 4, dt);
        group.scale.setScalar(damp(group.scale.x, ts, 4, dt));
      }
      u.uScale.value = group.scale.x;
      group.rotation.y = damp(group.rotation.y, smoothed.x * 0.18, 2, dt);
      group.rotation.x = damp(group.rotation.x, -smoothed.y * 0.1, 2, dt);

      // the ring's haze fades as it opens; the whole scene hides while the
      // campus film fills the screen
      if (haze.current)
        haze.current.style.opacity = String(1 - Math.min(1, opened * 1.5));
      el.style.opacity = String(1 - st.veil);

      renderer.render(scene, camera);
    };

    // drawn from GSAP's ticker, the clock Lenis and ScrollTrigger run on
    // (SmoothScroll), so the smooth scroll, the scrubbed film and the
    // particles all move on the very same frame
    let running = false;
    const setRunning = (on: boolean) => {
      if (on && !running) {
        timer.update(performance.now()); // so the first frame back doesn't jump
        gsap.ticker.add(frame);
      } else if (!on && running) {
        gsap.ticker.remove(frame);
      }
      running = on;
    };

    const ro = new ResizeObserver(fit);
    ro.observe(el);
    anchors.forEach((a) => ro.observe(a));
    let onScreen = false;
    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      setRunning(onScreen && !document.hidden);
    });
    io.observe(el);
    const onVis = () => setRunning(onScreen && !document.hidden);
    document.addEventListener("visibilitychange", onVis);

    // the ring gathers out of scattered dots as the page opens
    const intro = reduce
      ? null
      : gsap.to(u.uIntro, {
          value: 1,
          duration: 1.8,
          ease: "power2.out",
        });

    return () => {
      intro?.kill();
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      gsap.ticker.remove(frame);
      timer.dispose();
      geometry.dispose();
      material.dispose();
      dustGeo.dispose();
      dustMat.dispose();
      renderer.dispose();
      canvas.remove();
    };
  }, []);

  return (
    <div
      ref={host}
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* the prologue's dark centre over its teal haze, following the ring:
          the haze lifts the ring, the dark centre keeps the copy legible */}
      <div
        ref={haze}
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(circle calc(var(--d, 0px) * 0.5) at var(--cx, 50%) var(--cy, 50%), rgba(11,11,12,0.7) 0%, rgba(11,11,12,0.45) 55%, rgba(11,11,12,0) 100%), radial-gradient(circle calc(var(--d, 0px) * 0.6) at var(--cx, 50%) var(--cy, 50%), rgba(135,234,245,0.1) 0%, rgba(135,234,245,0.03) 55%, rgba(135,234,245,0) 100%)",
        }}
      />
      <div ref={box} className="absolute inset-0" />
    </div>
  );
}
