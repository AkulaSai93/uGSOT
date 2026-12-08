"use client";

import Link from "next/link";
import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowRight, Download } from "lucide-react";
import { MaskWord } from "@/components/motion/MaskWord";
import { Magnetic } from "@/components/motion/Magnetic";
import { CompanyLogos } from "@/components/site/CompanyLogos";
import { GlowButton } from "@/components/site/GlowButton";
import { HeroFacts } from "@/components/site/HeroFacts";
import { sceneState } from "@/lib/sceneState";
import { SceneLayer } from "@/components/scene/SceneLayer";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** the upGrad SoT campus film (public/videos/hero): 720p for desktop, 480p
 *  for phones, with a poster */
const VIDEO = {
  desktop: "/videos/hero/hero-720.mp4",
  phone: "/videos/hero/hero-480.mp4",
  poster: "/videos/hero/hero-poster.jpg",
};

/** how far the particle scene opens from its ring toward its sphere: about
 *  halfway, where it reads as a big, loose, swirling cloud */
const CLOUD = 0.505;
/** desktop: the cloud nudged right, as a share of the screen's width */
const SHIFT = 0.12;

/** a few grid cells lit up, as (column, row) on the 72px grid */
const LIT = [
  [9, 2],
  [10, 2],
  [12, 3],
  [14, 1],
  [11, 5],
  [15, 4],
  [8, 6],
  [13, 7],
];

/**
 * Hero — the content on the left, the particle cloud on the right, and the
 * campus film opening up as you scroll.
 *
 * Act 1 (first screen): "AI-First / B.Tech in [film] / Computer Science"
 * (the campus film playing in a pill set into the second line), the
 * specialisations, uGNET and the facts, the two calls and the company logos.
 * Around it: near-black, a faint square grid with a few cells glowing, and
 * the particle scene (SceneStage, mounted on the stage) held as a big
 * swirling cloud on the right ([data-orbit-anchor]); it lives in the hero
 * only and leaves with it.
 *
 * Act 2 (scroll): the section is 200svh tall with a sticky stage. Scrolling
 * scrubs the pill open to a full-bleed film; on desktop the headline lines
 * slide apart as it does, on phones the copy fades where it is. The film's
 * foot fades into the ground of the section below. Reduced motion: one
 * static screen, no scrub.
 */
export function Hero() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const pill = useRef<HTMLSpanElement>(null);
  const media = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();

      // the particles open from their ring into the swirling cloud as the
      // page opens (on desktop, nudged to the right of the copy)
      sceneState.morph = CLOUD;
      sceneState.shift = window.innerWidth >= 1024 ? SHIFT : 0;

      // the film's box = the pill's box, relative to the sticky stage
      const pillBox = () => {
        const s = stage.current!.getBoundingClientRect();
        const p = pill.current!.getBoundingClientRect();
        return {
          left: p.left - s.left,
          top: p.top - s.top,
          width: p.width,
          height: p.height,
        };
      };
      const placeOnPill = () => {
        const b = pillBox();
        gsap.set(media.current, { ...b, borderRadius: b.height / 2 });
      };

      // the full-bleed film's foot dissolves into the ground below (its last
      // 15% masked to transparent as v goes 0 → 1); no mask while it is a pill
      const setFilmFade = (v: number) => {
        const el = media.current!;
        const mask =
          v <= 0.001
            ? "none"
            : `linear-gradient(to bottom, #000 ${100 - v * 15}%, transparent 100%)`;
        el.style.maskImage = mask;
        el.style.setProperty("-webkit-mask-image", mask);
      };

      mm.add("(prefers-reduced-motion: reduce)", () => {
        placeOnPill();
        gsap.set(q("[data-reveal]"), { autoAlpha: 1 });
        const ro = new ResizeObserver(placeOnPill);
        ro.observe(stage.current!);
        document.fonts?.ready.then(placeOnPill);
        return () => ro.disconnect();
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const intro = gsap.timeline({ defaults: { ease: "expo.out" } });
        intro
          .fromTo(
            q("[data-reveal='word']"),
            { yPercent: 110, rotate: 4, autoAlpha: 0 },
            {
              yPercent: 0,
              rotate: 0,
              autoAlpha: 1,
              duration: 1.15,
              stagger: 0.075,
            },
            0.1,
          )
          .fromTo(
            media.current,
            { scale: 0, autoAlpha: 0 },
            { scale: 1, autoAlpha: 1, duration: 1.1 },
            0.5,
          )
          .fromTo(
            q("[data-reveal='fade']"),
            { y: 24, autoAlpha: 0 },
            { y: 0, autoAlpha: 1, duration: 1, stagger: 0.06 },
            0.55,
          );

        document.fonts?.ready.then(() => ScrollTrigger.refresh());
      });

      // phones and tablets: the film opens from its pill to the full screen
      // while the copy fades where it is. The pill is measured afresh on
      // every update, so the film can't drift off it when the address bar
      // resizes the screen.
      mm.add(
        "(max-width: 1023px) and (prefers-reduced-motion: no-preference)",
        () => {
          const text = q("h1, .hero-bottom");
          const fade = q(".hero-fade")[0];
          const bgWrap = q(".hero-bg-wrap")[0];
          const video = q<HTMLVideoElement>(".hero-video")[0];
          const ease = gsap.parseEase("power2.inOut");
          let progress = 0;
          const render = () => {
            const b = pillBox();
            const w = stage.current!.clientWidth;
            const h = stage.current!.clientHeight;
            const t = ease(Math.min(progress / 0.7, 1));
            gsap.set(media.current, {
              left: b.left * (1 - t),
              top: b.top * (1 - t),
              width: b.width + (w - b.width) * t,
              height: b.height + (h - b.height) * t,
              borderRadius: (b.height / 2) * (1 - t),
            });
            gsap.set(video, {
              scale: 1.35 - 0.35 * Math.min(progress / 0.7, 1),
            });
            gsap.set(text, { opacity: 1 - Math.min(progress / 0.3, 1) });
            const fadeIn = Math.min(Math.max((progress - 0.45) / 0.25, 0), 1);
            gsap.set(fade, { opacity: fadeIn });
            setFilmFade(fadeIn);
            gsap.set(bgWrap, {
              opacity: 1 - Math.min(Math.max((progress - 0.7) / 0.1, 0), 1),
            });
            // the particles hide once the film fills the screen, so none show
            // through its faded foot
            sceneState.veil = Math.min(Math.max((progress - 0.5) / 0.2, 0), 1);
          };
          const st = ScrollTrigger.create({
            trigger: root.current,
            start: "top top",
            end: "bottom bottom",
            onUpdate: (self) => {
              progress = self.progress;
              render();
              if (progress > 0 && video?.paused) video.play().catch(() => {});
            },
          });
          render();
          const ro = new ResizeObserver(render);
          ro.observe(stage.current!);
          document.fonts?.ready.then(render);
          return () => {
            ro.disconnect();
            st.kill();
            setFilmFade(0);
            sceneState.veil = 0;
          };
        },
      );

      // desktop: the pill opens to the full stage, "AI-First" slides off to
      // the left, "Computer Science" to the right, the rest fades
      mm.add(
        "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        () => {
          const vw = () => window.innerWidth;
          const tl = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: root.current,
              start: "top top",
              end: "bottom bottom",
              scrub: 0.6,
              invalidateOnRefresh: true,
              onUpdate: () => {
                const v = q<HTMLVideoElement>(".hero-video")[0];
                if (v?.paused) v.play().catch(() => {});
              },
            },
          });

          tl.fromTo(
            media.current,
            {
              left: () => pillBox().left,
              top: () => pillBox().top,
              width: () => pillBox().width,
              height: () => pillBox().height,
              borderRadius: () => pillBox().height / 2,
            },
            {
              left: 0,
              top: 0,
              width: () => stage.current!.clientWidth,
              height: () => stage.current!.clientHeight,
              borderRadius: 0,
              duration: 0.55,
              ease: "power2.inOut",
            },
            0,
          )
            .to(
              q(".hero-line-1"),
              { x: () => -vw() * 0.18, opacity: 0, duration: 0.4 },
              0,
            )
            .to(
              q(".hero-line-3"),
              { x: () => vw() * 0.18, opacity: 0, duration: 0.4 },
              0,
            )
            .to(q(".hero-line-2-text"), { opacity: 0, duration: 0.25 }, 0)
            .to(q(".hero-bottom"), { y: 40, opacity: 0, duration: 0.25 }, 0)
            .to(q(".hero-bg-wrap"), { scale: 1.1, duration: 0.55 }, 0)
            .fromTo(
              q(".hero-video"),
              { scale: 1.35 },
              { scale: 1, duration: 0.7 },
              0,
            )
            .to(q(".hero-fade"), { opacity: 1, duration: 0.25 }, 0.3)
            .to(
              { v: 0 },
              {
                v: 1,
                duration: 0.25,
                onUpdate() {
                  setFilmFade(this.targets()[0].v);
                },
              },
              0.3,
            )
            .to(q(".hero-bg-wrap"), { opacity: 0, duration: 0.1 }, 0.55)
            // the particles hide as the film fills the screen, so none show
            // through its faded foot
            .fromTo(
              sceneState,
              { veil: 0 },
              { veil: 1, duration: 0.15, immediateRender: false },
              0.4,
            )
            .to({}, { duration: 0.25 }); // hold the full-bleed film a moment

          return () => {
            setFilmFade(0);
            sceneState.veil = 0;
          };
        },
      );

      return () => {
        mm.revert();
        sceneState.morph = 0;
        sceneState.shift = 0;
        sceneState.veil = 0;
      };
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="hero"
      aria-label="AI-First B.Tech in Computer Science"
      // transparent, on the page's near-black ground
      className="relative h-[200svh] bg-transparent text-white motion-reduce:h-[calc(100svh-var(--top-h))]"
    >
      <div
        ref={stage}
        className="sticky top-[var(--top-h)] isolate h-[calc(100svh-var(--top-h))] min-h-[640px] overflow-clip"
      >
        {/* the particle scene, behind everything on the stage */}
        <div className="absolute inset-0 -z-10">
          <SceneLayer />
        </div>

        <div aria-hidden className="hero-bg-wrap absolute inset-0 -z-10">
          {/* the foot fades the particle cloud out into the page's flat
              near-black below */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[22%] bg-[linear-gradient(180deg,rgba(11,11,12,0)_0%,rgba(11,11,12,0.85)_70%,#0b0b0c_100%)]" />

          {/* the grid, a few cells lit */}
          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.045)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.045)_1px,transparent_1px)] bg-[size:72px_72px] [mask-image:radial-gradient(ellipse_75%_70%_at_60%_50%,#000_30%,transparent_85%)]">
            {LIT.map(([c, r], i) => (
              <span
                key={i}
                className="hero-cell absolute size-[72px] bg-[#87eaf5]/[0.06]"
                style={{
                  left: c * 72,
                  top: r * 72,
                  animationDelay: `${i * 0.7}s`,
                }}
              />
            ))}
          </div>
        </div>

        {/* the particles centre on this box (right on desktop, low on
            phones) */}
        <div
          aria-hidden
          data-orbit-anchor
          className="pointer-events-none absolute -right-[3%] top-[18%] h-[64%] w-[46%] max-lg:inset-x-0 max-lg:bottom-0 max-lg:top-auto max-lg:h-[24%] max-lg:w-full"
        />

        {/* ------------------------------ the campus film (pill → full bleed) */}
        <div
          ref={media}
          data-reveal="media"
          aria-hidden
          className="absolute left-0 top-0 z-0 size-0 overflow-hidden bg-[#14121c] shadow-[0_10px_30px_-12px_rgba(0,0,0,0.6)] will-change-[width,height,left,top]"
        >
          <video
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            poster={VIDEO.poster}
            className="hero-video absolute inset-0 size-full object-cover"
          >
            <source
              media="(max-width: 1023px)"
              src={VIDEO.phone}
              type="video/mp4"
            />
            <source src={VIDEO.desktop} type="video/mp4" />
          </video>
          {/* over the full-bleed film: its foot fades into the section
              below; hidden while it is still a pill */}
          <div className="hero-fade absolute inset-x-0 bottom-0 h-[38%] bg-[linear-gradient(180deg,rgba(11,11,12,0)_0%,rgba(11,11,12,0.55)_45%,#0b0b0c_100%)] opacity-0 lg:h-[18%]" />
        </div>

        {/* ---------------------------------------- the copy (as before) */}
        <div className="container-page relative z-10 flex h-full flex-col justify-start pb-[76px] pt-[clamp(72px,11svh,120px)] lg:justify-center lg:pb-8 lg:pt-[88px]">
          {/* the words are the heading's real text, one mask each */}
          <h1 className="font-display text-[min(9.7vw,8.5vh)] font-medium leading-[1] tracking-[-0.04em] max-lg:text-center sm:text-[min(8.3vw,7.9vh)] lg:text-[min(5.5vw,8.7vh)] lg:leading-[0.98]">
            <span className="hero-line-1 block">
              <MaskWord attr="hero">The</MaskWord>{" "}
              <MaskWord attr="hero">school</MaskWord>{" "}
              <MaskWord attr="hero">of</MaskWord>{" "}
              <MaskWord attr="hero">tech.</MaskWord>
            </span>{" "}
            <span className="hero-line-2 flex items-center gap-[0.18em] max-lg:justify-center">
              <span className="hero-line-2-text inline-block whitespace-nowrap">
                <MaskWord attr="hero">The</MaskWord>{" "}
                <MaskWord attr="hero">school</MaskWord>{" "}
                <MaskWord attr="hero">of</MaskWord>
              </span>
              {/* placeholder: the floating film is measured against it */}
              <span
                ref={pill}
                aria-hidden
                className="inline-block h-[0.74em] w-[1.9em] shrink-0 translate-y-[0.04em] rounded-full"
              />
            </span>{" "}
            <span className="hero-line-3 block whitespace-nowrap text-accent">
              <MaskWord attr="hero">tomorrow.</MaskWord>
            </span>
          </h1>

          <div className="hero-bottom mt-[clamp(1.25rem,3vh,1.75rem)] w-full max-w-[640px] max-lg:mx-auto max-lg:text-center">
            <p
              data-reveal="fade"
              className="text-[15.5px] leading-relaxed text-white/75 lg:text-[16px]"
            >
              A four-year, AI-first B.Tech in Computer Science, with a
              curriculum updated periodically so it never falls a year behind
              the industry.
            </p>

            <p
              data-reveal="fade"
              className="mt-[clamp(0.75rem,1.8vh,1rem)] text-[16px] font-medium text-white lg:text-[15px]"
            >
              Admission starts with uGNET
            </p>

            <div data-reveal="fade">
              <HeroFacts
                tone="dark"
                className="mt-[clamp(0.75rem,1.8vh,1rem)] max-lg:justify-center"
              />
            </div>

            <div
              data-reveal="fade"
              className="mt-[clamp(1.25rem,2.8vh,1.5rem)] flex flex-col items-stretch gap-3 sm:flex-row sm:items-center max-lg:sm:justify-center"
            >
              <Magnetic>
                <GlowButton
                  href="/apply"
                  className="[&>span:last-child]:py-[11px] max-sm:w-full max-sm:[&>span:last-child]:w-full max-sm:[&>span:last-child]:justify-center max-sm:[&>span:last-child]:py-3 max-sm:[&>span:last-child]:text-[16px]"
                >
                  Apply Now
                  <ArrowRight
                    size={16}
                    strokeWidth={2.2}
                    aria-hidden
                    className="transition-transform duration-300 group-hover:translate-x-1"
                  />
                </GlowButton>
              </Magnetic>
              <Magnetic strength={0.25}>
                <Link
                  href="#brochure"
                  className="inline-flex items-center justify-center gap-2.5 rounded-[6px] border border-white/25 bg-white/[0.08] px-6 py-[11.5px] text-[15px] font-semibold text-white backdrop-blur-md transition-colors hover:border-white/50 hover:bg-white/[0.14] max-sm:w-full max-sm:py-[12.5px] max-sm:text-[16px]"
                >
                  <Download size={16} strokeWidth={2} aria-hidden />
                  Download Brochure
                </Link>
              </Magnetic>
            </div>

            <div data-reveal="fade" className="mt-[clamp(1rem,2.6svh,2rem)]">
              <CompanyLogos
                tone="dark"
                compact
                markHeight={30}
                // as wide as the headline's first line ("The school of tech."
                // is about 8.4× the headline's font size), so the logos end under it
                trackWidth="w-full lg:w-[calc(min(5.5vw,8.7vh)*8.39)]"
                repeat={2}
                className="[&>p]:text-left max-lg:[&>p]:text-center max-lg:[&>div]:mx-auto [&>p]:text-white/65 [&_.marquee-track]:[animation-play-state:running]!"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
