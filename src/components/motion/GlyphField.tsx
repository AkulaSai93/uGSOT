"use client";

import { useEffect, useRef } from "react";

/** the characters the field is made of: code punctuation and bits */
const GLYPHS = "01{}[]<>/\\;:=+-*#$&|_~^%01010110";
/** one cell of the grid, in CSS pixels */
const CELL = 14;
/** frames per second the field is redrawn at */
const FPS = 40;
/** phones redraw less often, to spare the battery */
const FPS_PHONE = 30;
/** the colours are cached in this many alpha steps */
const STEPS = 40;

type Props = {
  /** the glyphs' colour, as "r,g,b" */
  rgb?: string;
  className?: string;
};

/**
 * GlyphField — a dark wall of monospace code glyphs that glows in a wide
 * ellipse around the top of its box, breathes with a slow drifting noise,
 * flickers a few characters at a time, and brightens in a soft spot under
 * the cursor. Drawn on one 2D canvas at 40fps; it stops drawing while it is
 * off screen or the tab is hidden, and under reduced motion it draws one
 * still frame.
 */
export function GlyphField({ rgb = "231,0,11", className = "" }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current!;
    const ctx = el.getContext("2d")!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let w = 0;
    let h = 0;
    let cols = 0;
    let rows = 0;
    let chars: string[] = [];
    let seeds: Float32Array = new Float32Array(0);
    let cell = CELL;

    // the cursor, eased toward where the mouse is (in CSS px of the canvas)
    const mouse = { x: -9999, y: -9999, tx: -9999, ty: -9999, on: 0, ton: 0 };

    // every colour the glyphs can take, built once instead of per glyph
    const tint = Array.from(
      { length: STEPS + 1 },
      (_, k) => `rgba(${rgb},${k / STEPS})`,
    );
    const hot = Array.from(
      { length: STEPS + 1 },
      (_, k) => `rgba(255,236,232,${k / STEPS})`,
    );

    const pick = () => GLYPHS[(Math.random() * GLYPHS.length) | 0];

    const resize = () => {
      const r = el.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width;
      h = r.height;
      el.width = Math.round(w * dpr);
      el.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // phones: a finer grid of smaller glyphs
      cell = w < 640 ? 11 : CELL;
      cols = Math.ceil(w / cell) + 1;
      rows = Math.ceil(h / cell) + 1;
      chars = Array.from({ length: cols * rows }, pick);
      seeds = Float32Array.from({ length: cols * rows }, Math.random);
      ctx.font = `500 ${cell - 3}px ui-monospace, "Geist Mono", monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
    };

    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      mouse.x += (mouse.tx - mouse.x) * 0.12;
      mouse.y += (mouse.ty - mouse.y) * 0.12;
      mouse.on += (mouse.ton - mouse.on) * 0.08;

      // characters keep changing, a few percent of them every frame
      if (!still) {
        for (let k = 0; k < cols * rows * 0.035; k++) {
          chars[(Math.random() * chars.length) | 0] = pick();
        }
      }

      const cx = w / 2;
      const cy = h * 0.42;
      const rx = w * 0.62;
      const ry = h * 0.5;
      const spot = Math.max(160, w * 0.14);

      for (let j = 0; j < rows; j++) {
        const y = j * cell + cell / 2;
        const ny = (y - cy) / ry;
        for (let i = 0; i < cols; i++) {
          const x = i * cell + cell / 2;
          const nx = (x - cx) / rx;
          // the ellipse: bright in a band around it, fading in the middle
          // (where the type sits) and out to the edges
          const d = Math.sqrt(nx * nx + ny * ny);
          const ring = Math.max(0, 1 - Math.abs(d - 0.8) / 0.55);
          const core = Math.max(0, 1 - d) * 0.35;
          let a = ring * ring * 0.85 + core * 0.4;
          if (a < 0.01 && mouse.on < 0.01) continue;

          // slow drifting noise, a sum of waves
          const n =
            0.5 +
            0.25 * Math.sin(x * 0.012 + t * 1.6) +
            0.25 * Math.sin(y * 0.018 - t * 1.3 + x * 0.004);
          a *= 0.35 + n * 0.9;

          // per-cell shimmer
          const s = seeds[j * cols + i];
          a *= 0.55 + 0.45 * Math.sin(t * (3 + s * 5) + s * 40);

          // the cursor's spot
          if (mouse.on > 0.01) {
            const dx = x - mouse.x;
            const dy = y - mouse.y;
            const m = Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy) / spot);
            a += m * m * 0.75 * mouse.on;
          }
          if (a < 0.025) continue;

          // the brightest glyphs go white-hot
          ctx.fillStyle =
            a > 0.62
              ? hot[Math.min(STEPS, Math.round(a * STEPS))]
              : tint[Math.min(STEPS, Math.round(a * 1.2 * STEPS))];
          ctx.fillText(chars[j * cols + i], x, y);
        }
      }
    };

    resize();
    const ro = new ResizeObserver(() => {
      resize();
      if (still) draw(0);
    });
    ro.observe(el);

    if (still) {
      draw(0);
      return () => ro.disconnect();
    }

    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      mouse.tx = e.clientX - r.left;
      mouse.ty = e.clientY - r.top;
      if (mouse.x < -999) {
        mouse.x = mouse.tx;
        mouse.y = mouse.ty;
      }
      mouse.ton = e.pointerType === "mouse" || e.buttons > 0 ? 1 : 0;
    };
    const onLeave = () => (mouse.ton = 0);
    const onDown = (e: PointerEvent) => {
      onMove(e);
      mouse.ton = 1;
    };
    const onUp = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") mouse.ton = 0;
    };
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("pointercancel", onUp, { passive: true });
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);

    let raf = 0;
    let last = 0;
    let visible = true;
    const start = performance.now();
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (!visible || now - last < 1000 / (w < 640 ? FPS_PHONE : FPS)) return;
      last = now;
      draw((now - start) / 1000);
    };
    raf = requestAnimationFrame(loop);

    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(el);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, [rgb]);

  return (
    <canvas
      ref={canvas}
      aria-hidden
      className={`block size-full ${className}`}
    />
  );
}
