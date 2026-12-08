"use client";

import Link from "next/link";
import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowRight, Download } from "lucide-react";
import { MaskWord } from "@/components/motion/MaskWord";
import { Magnetic } from "@/components/motion/Magnetic";
import { GlyphField } from "@/components/motion/GlyphField";
import { SpecimenWord } from "@/components/motion/SpecimenWord";
import { GlowButton } from "@/components/site/GlowButton";
import { HeroFacts } from "@/components/site/HeroFacts";
import { CompanyLogos } from "@/components/site/CompanyLogos";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** the upGrad SoT campus film (public/videos/hero): 720p for desktop, 480p
 *  for phones, with a poster */
const VIDEO = {
  desktop: "/videos/hero/hero-720.mp4",
  phone: "/videos/hero/hero-480.mp4",
  poster: "/videos/hero/hero-poster.jpg",
};

/**
 * Hero — a wall of code glyphs glowing in an ellipse around a big centred
 * headline: "The school of tech. [film]" (the campus film playing in a pill
 * set into the line) and "The school of tomorrow.", where "tomorrow." is
 * drawn like a type specimen (guides, a dashed outline, then a caret
 * sweeping across filling it red). Under it: the line of copy, "Admission
 * starts with uGNET", the facts, the two calls, and the company logos.
 *
 * Scroll: the section is 200svh tall with a sticky stage. Scrolling scrubs
 * the pill open to a full-bleed film; the rest of the copy fades away (on
 * desktop "The school of tomorrow." slides off to the right). The film's
 * foot fades into the section below.
 *
 * Reduced motion: one static screen, no scrub; the glyph field is one
 * still frame.
 */
export function Hero() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const pill = useRef<HTMLSpanElement>(null);
  // phones: the pill sits on the second line instead ("The school of [film]")
  const pillPhone = useRef<HTMLSpanElement>(null);
  const media = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();

      // the film's box = the pill's box, relative to the sticky stage
      const pillBox = () => {
        const s = stage.current!.getBoundingClientRect();
        const el = pill.current!.offsetWidth
          ? pill.current!
          : pillPhone.current!;
        const p = el.getBoundingClientRect();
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
        gsap.set(q("[data-reveal]"), { autoAlpha: 1 });
        placeOnPill();
        const ro = new ResizeObserver(placeOnPill);
        ro.observe(stage.current!);
        document.fonts?.ready.then(placeOnPill);
        return () => ro.disconnect();
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
        tl
          // the headline rises in word by word, the film pops into its pill,
          // the rest fades up
          .fromTo(
            q("[data-reveal='word']"),
            { yPercent: 110, autoAlpha: 0 },
            { yPercent: 0, autoAlpha: 1, duration: 1.15, stagger: 0.06 },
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
            { y: 20, autoAlpha: 0 },
            { y: 0, autoAlpha: 1, duration: 1, stagger: 0.07 },
            0.55,
          );

        // scroll: the film opens from its pill to the full stage. The pill
        // is measured afresh on every update, so the film can't drift off it
        // when the address bar resizes the screen.
        const video = q<HTMLVideoElement>(".hero-video")[0];
        const ease = gsap.parseEase("power2.inOut");
        const clamp01 = (v: number) => Math.min(Math.max(v, 0), 1);
        let progress = 0;
        const render = () => {
          const b = pillBox();
          const w = stage.current!.clientWidth;
          const h = stage.current!.clientHeight;
          const desk = window.innerWidth >= 1024;
          const t = ease(clamp01(progress / 0.6));
          const out = clamp01(progress / 0.35);
          gsap.set(media.current, {
            left: b.left * (1 - t),
            top: b.top * (1 - t),
            width: b.width + (w - b.width) * t,
            height: b.height + (h - b.height) * t,
            borderRadius: (b.height / 2) * (1 - t),
          });
          gsap.set(video, { scale: 1.35 - 0.35 * t });
          // the copy leaves
          gsap.set(q(".hero-line-1-text"), { opacity: 1 - out });
          gsap.set(q(".hero-line-2"), {
            x: desk ? window.innerWidth * 0.18 * out : 0,
            opacity: 1 - out,
          });
          gsap.set(q(".hero-bottom, .hero-logos"), {
            y: 40 * out,
            opacity: 1 - out,
          });
          // the film's foot fades into the ground below
          const fadeIn = clamp01((progress - 0.45) / 0.25);
          gsap.set(q(".hero-fade"), { opacity: fadeIn });
          setFilmFade(fadeIn);
          // the glyph field goes once the film fills the stage
          gsap.set(q(".hero-field"), {
            opacity: 1 - clamp01((progress - 0.5) / 0.15),
          });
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
        document.fonts?.ready.then(() => {
          render();
          ScrollTrigger.refresh();
        });

        return () => {
          ro.disconnect();
          st.kill();
          setFilmFade(0);
        };
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="hero"
      aria-label="AI-First B.Tech in Computer Science"
      className="relative h-[200svh] bg-transparent text-white motion-reduce:h-[calc(100svh-var(--top-h))]"
    >
      <div
        ref={stage}
        className="sticky top-[var(--top-h)] isolate h-[calc(100svh-var(--top-h))] min-h-[480px] overflow-clip"
      >
        {/* ---------------------------------------------- the glyph field */}
        <div
          aria-hidden
          className="hero-field pointer-events-none absolute inset-0 -z-10 [mask-image:linear-gradient(180deg,#000_0%,#000_70%,transparent_100%)]"
        >
          <GlyphField />
          {/* dark wells behind the headline and the copy: the middle stays
              black and they read clearly over the glyphs */}
          <div className="absolute left-1/2 top-[34%] h-[46%] w-[70%] -translate-x-1/2 -translate-y-1/2 rounded-[50%] bg-[radial-gradient(closest-side,rgba(11,11,12,0.92),rgba(11,11,12,0.6)_55%,transparent)]" />
          <div className="absolute left-1/2 top-[68%] h-[50%] w-[64%] -translate-x-1/2 -translate-y-1/2 rounded-[50%] bg-[radial-gradient(closest-side,rgba(11,11,12,0.92),rgba(11,11,12,0.6)_55%,transparent)] max-md:h-[70%] max-md:w-[150%]" />
        </div>

        {/* ------------------------- the campus film (pill → full bleed) */}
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

        <div className="relative z-10 flex h-full flex-col pt-[52px] lg:pt-[60px]">
          <div className="container-page flex min-h-0 w-full flex-1 flex-col items-center justify-center pb-3 text-center">
            {/* ------------------------------------------------ the copy */}
            <h1 className="font-display text-[clamp(34px,min(6.6vw,10.5vh),104px)] font-semibold leading-[1.18] tracking-[-0.04em] max-sm:text-[10vw] max-sm:leading-[1.12]">
              <span className="hero-line-1 flex items-center justify-center gap-[0.2em]">
                <span className="hero-line-1-text inline-block whitespace-nowrap">
                  <MaskWord attr="hero">The</MaskWord>{" "}
                  <MaskWord attr="hero">school</MaskWord>{" "}
                  <MaskWord attr="hero">of</MaskWord>{" "}
                  <MaskWord attr="hero">tech.</MaskWord>
                </span>
                {/* placeholder: the floating film is measured against it */}
                <span
                  ref={pill}
                  aria-hidden
                  className="inline-block h-[0.74em] w-[1.9em] shrink-0 translate-y-[0.04em] rounded-full max-sm:hidden"
                />
              </span>{" "}
              {/* desktop: "The school of tomorrow." on one line; phones: "The
                  school of [film]" and then "tomorrow." on its own line */}
              <span
                data-specimen-line
                className="hero-line-2 block whitespace-nowrap"
              >
                <span className="max-sm:flex max-sm:items-center max-sm:justify-center max-sm:gap-[0.2em]">
                  <span data-line-start className="inline-block">
                    <MaskWord attr="hero">The</MaskWord>{" "}
                    <MaskWord attr="hero">school</MaskWord>{" "}
                    <MaskWord attr="hero">of</MaskWord>
                  </span>
                  <span
                    ref={pillPhone}
                    aria-hidden
                    className="inline-block h-[0.74em] w-[1.9em] shrink-0 translate-y-[0.04em] rounded-full sm:hidden"
                  />
                </span>{" "}
                <span className="max-sm:block max-sm:text-[1.4em] max-sm:leading-[1.05]">
                  <SpecimenWord delay={0.55} spanLine>
                    tomorrow.
                  </SpecimenWord>
                </span>
              </span>
            </h1>

            <div className="hero-bottom flex w-full flex-col items-center">
              <p
                data-reveal="fade"
                className="mt-[clamp(14px,2.4vh,28px)] max-w-[560px] text-[15.5px] leading-relaxed text-white/70 max-sm:max-w-none max-sm:text-[14px] max-sm:leading-[1.6] max-sm:tracking-[-0.005em] lg:text-[16px]"
              >
                A four-year, AI-first B.Tech in Computer Science, with a
                curriculum updated periodically so it never falls a year behind
                the industry.
              </p>


              <p
                data-reveal="fade"
                className="mt-[clamp(10px,1.8vh,16px)] text-[16px] font-medium text-white lg:text-[15px]"
              >
                Admission starts with uGNET
              </p>

              <div data-reveal="fade" className="mt-[clamp(10px,1.8vh,20px)]">
                <HeroFacts tone="dark" className="justify-center" />
              </div>

              <div
                data-reveal="fade"
                className="mt-[clamp(14px,2.4vh,28px)] grid w-full max-w-[420px] gap-3 sm:flex sm:w-auto sm:max-w-none sm:flex-row sm:items-center [&>span]:w-full sm:[&>span]:w-auto"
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
            </div>
          </div>

          {/* ------------------------- the company logos, the full width */}
          <div className="hero-logos mx-auto w-full max-w-[min(900px,calc(100%-32px))] pb-[clamp(12px,2.6vh,32px)]">
            <div data-reveal="fade">
              <CompanyLogos
                tone="dark"
                compact
                markHeight={28}
                trackWidth="w-full"
                repeat={2}
                className="w-full [&>p]:text-center [&>p]:text-white/60 [&_.marquee-track]:[animation-play-state:running]! max-sm:[&>div:last-child]:hidden max-sm:[&>p]:mx-auto max-sm:[&>p]:max-w-[260px] max-sm:[&>p]:text-[12px] [@media(max-height:700px)]:[&>div:last-child]:hidden [@media(max-height:700px)]:[&>p]:hidden [@media(max-height:700px)]:[&>div]:mt-0"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
