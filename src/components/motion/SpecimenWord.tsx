"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";

type Dims = {
  fs: number;
  family: string;
  weight: string;
  ls: number;
  w: number;
  asc: number;
  desc: number;
  cap: number;
  xh: number;
  /** how far the line's text starts before the word (guides span it) */
  lead: number;
};

/**
 * SpecimenWord — one word of a heading drawn like a type specimen: faint
 * guides at its cap height, x-height and baseline draw out across it, its
 * dashed outline wipes in, then a caret sweeps across filling the letters.
 *
 * It sets itself in the heading's own font (measured from its parent: size,
 * family, weight, letter-spacing), as an inline SVG that sits on the line's
 * baseline, so it reads as part of the sentence. The real word stays in the
 * DOM for screen readers. It re-measures when the heading's size changes
 * (the heading is fluid) and plays its intro once. Under reduced motion it
 * is drawn filled from the start.
 *
 * `spanLine`: the guides run under the whole line the word ends, from the
 * line's start (the [data-line-start] inside the nearest
 * [data-specimen-line]), not just under the word itself. When the word has
 * wrapped onto a row of its own, they run under the word only.
 */
export function SpecimenWord({
  children,
  color = "var(--accent)",
  delay = 0.5,
  spanLine = false,
}: {
  children: string;
  color?: string;
  delay?: number;
  spanLine?: boolean;
}) {
  const host = useRef<HTMLSpanElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const played = useRef(false);
  const [d, setD] = useState<Dims | null>(null);

  // measure the word in the parent's font, and again when that font resizes
  useLayoutEffect(() => {
    const el = host.current!;
    const parent = el.parentElement!;
    const ctx = document.createElement("canvas").getContext("2d")!;
    const measure = () => {
      const cs = getComputedStyle(parent);
      const fs = parseFloat(cs.fontSize);
      const ls = parseFloat(cs.letterSpacing) || 0;
      ctx.font = `${cs.fontWeight} ${fs}px ${cs.fontFamily}`;
      const m = ctx.measureText(children);
      const start = spanLine
        ? el.closest("[data-specimen-line]")?.querySelector("[data-line-start]")
        : null;
      let lead = 0;
      if (start) {
        const a = start.getBoundingClientRect();
        const b = el.getBoundingClientRect();
        // only when the line's start is on the same row as the word
        if (Math.abs(a.bottom - b.bottom) < fs * 0.6) lead = b.left - a.left;
      }
      const next: Dims = {
        lead,
        fs,
        family: cs.fontFamily,
        weight: cs.fontWeight,
        ls,
        w: m.width + ls * children.length,
        asc: m.fontBoundingBoxAscent,
        desc: m.fontBoundingBoxDescent,
        cap: ctx.measureText("H").actualBoundingBoxAscent,
        xh: ctx.measureText("x").actualBoundingBoxAscent,
      };
      setD((prev) =>
        prev &&
        Math.abs(prev.w - next.w) < 0.5 &&
        Math.abs(prev.lead - next.lead) < 0.5 &&
        prev.fs === next.fs
          ? prev
          : next,
      );
    };
    measure();
    document.fonts?.ready.then(measure);
    const ro = new ResizeObserver(measure);
    ro.observe(el.closest("[data-specimen-line]") ?? parent);
    return () => ro.disconnect();
  }, [children, spanLine]);

  // the intro, once, the first time the word is measured
  useEffect(() => {
    if (!d || played.current) return;
    played.current = true;
    const s = svg.current!;
    const q = gsap.utils.selector(s);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const done = () => {
      gsap.set(q(".sw-clip"), { attr: { width: 99999 } });
      gsap.set(q(".sw-caret"), { autoAlpha: 0 });
    };
    if (still) {
      done();
      return;
    }
    const mid = (d.w - d.lead) / 2;
    const tl = gsap.timeline({ delay, onComplete: done });
    tl.fromTo(
      q(".sw-guide"),
      { attr: { x1: mid, x2: mid } },
      {
        attr: { x1: -d.lead - d.fs * 0.12, x2: d.w + d.fs * 0.12 },
        duration: 0.9,
        stagger: 0.06,
        ease: "expo.inOut",
      },
      0,
    )
      .fromTo(
        q(".sw-dot"),
        { autoAlpha: 0 },
        { autoAlpha: 1, duration: 0.4, stagger: 0.04 },
        0.6,
      )
      .fromTo(
        q(".sw-line-clip"),
        { attr: { width: 0 } },
        { attr: { width: d.w + 20 }, duration: 0.9, ease: "power2.inOut" },
        0.2,
      )
      .fromTo(
        q(".sw-caret"),
        { autoAlpha: 0, x: -4 },
        { autoAlpha: 1, duration: 0.15, ease: "none" },
        0.9,
      )
      .fromTo(
        q(".sw-fill-clip"),
        { attr: { width: 0 } },
        { attr: { width: d.w + 8 }, duration: 1.1, ease: "power3.inOut" },
        1,
      )
      .to(
        q(".sw-caret"),
        { x: d.w + 4, duration: 1.1, ease: "power3.inOut" },
        1,
      )
      .to(q(".sw-caret"), { autoAlpha: 0, duration: 0.4 }, 2.15);
    return () => {
      tl.kill();
    };
  }, [d, delay]);

  const h = d ? d.asc + d.desc : 0;
  const id = `sw${useId().replace(/[^a-zA-Z0-9]/g, "")}`;

  return (
    <span
      ref={host}
      className="relative inline-block"
      style={
        d ? { width: d.w, height: h, verticalAlign: -d.desc } : undefined
      }
    >
      <span className={d ? "sr-only" : "invisible"}>{children}</span>
      {d && (
        <svg
          ref={svg}
          aria-hidden
          width={d.w}
          height={h}
          viewBox={`0 0 ${d.w} ${h}`}
          className="absolute left-0 top-0 overflow-visible"
        >
          <defs>
            <clipPath id={`${id}-line`}>
              <rect
                className="sw-clip sw-line-clip"
                x={-10}
                y={-h}
                width={0}
                height={h * 3}
              />
            </clipPath>
            <clipPath id={`${id}-fill`}>
              <rect
                className="sw-clip sw-fill-clip"
                x={-4}
                y={-h}
                width={0}
                height={h * 3}
              />
            </clipPath>
          </defs>

          {/* the guides: cap height, x-height, baseline */}
          {[d.asc - d.cap, d.asc - d.xh, d.asc].map((y) => (
            <g key={y}>
              <line
                className="sw-guide"
                x1={-d.lead - d.fs * 0.12}
                x2={d.w + d.fs * 0.12}
                y1={y}
                y2={y}
                stroke="rgba(255,255,255,0.42)"
                strokeWidth={1}
                strokeDasharray="4 6"
                vectorEffect="non-scaling-stroke"
              />
              <circle
                className="sw-dot"
                cx={-d.lead - d.fs * 0.12}
                cy={y}
                r={2.5}
                fill="rgba(255,255,255,0.55)"
              />
              <circle
                className="sw-dot"
                cx={d.w + d.fs * 0.12}
                cy={y}
                r={2.5}
                fill="rgba(255,255,255,0.55)"
              />
            </g>
          ))}

          {/* the outline, dashed */}
          <g clipPath={`url(#${id}-line)`}>
            <text
              x={0}
              y={d.asc}
              fontSize={d.fs}
              fontFamily={d.family}
              fontWeight={d.weight}
              letterSpacing={d.ls}
              fill="none"
              stroke={color}
              strokeWidth={1.3}
              strokeDasharray="4 3"
              vectorEffect="non-scaling-stroke"
            >
              {children}
            </text>
          </g>

          {/* the fill, behind the caret */}
          <g clipPath={`url(#${id}-fill)`}>
            <text
              x={0}
              y={d.asc}
              fontSize={d.fs}
              fontFamily={d.family}
              fontWeight={d.weight}
              letterSpacing={d.ls}
              fill={color}
            >
              {children}
            </text>
          </g>

          {/* the caret */}
          <g className="sw-caret" style={{ opacity: 0 }}>
            <rect
              x={-1.5}
              y={d.asc - d.cap - d.fs * 0.1}
              width={3}
              height={d.cap + d.desc * 0.6 + d.fs * 0.1}
              fill="#fff"
            />
            <rect
              x={-6}
              y={d.asc - d.cap - d.fs * 0.1 - 7}
              width={12}
              height={7}
              rx={1.5}
              fill="#fff"
            />
          </g>
        </svg>
      )}
    </span>
  );
}
