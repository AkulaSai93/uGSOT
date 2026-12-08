"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { heroIntro } from "@/lib/motion";
import { ArrowRight, Check, Download } from "lucide-react";
import { GlowButton } from "@/components/site/GlowButton";
import { Magnetic } from "@/components/motion/Magnetic";
import { CompanyLogos } from "@/components/site/CompanyLogos";
import type { Campus } from "./campuses";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** split a title into two lines of about the same length, at a space */
function twoLines(text: string): [string, string] {
  const words = text.split(" ");
  let best = 1;
  let gap = Infinity;
  for (let i = 1; i < words.length; i++) {
    const d = Math.abs(
      words.slice(0, i).join(" ").length - words.slice(i).join(" ").length,
    );
    if (d < gap) {
      gap = d;
      best = i;
    }
  }
  return [words.slice(0, best).join(" "), words.slice(best).join(" ")];
}

/**
 * The campus page's hero, laid out after Scaler School of Technology's: the
 * whole first screen, the copy low in it. On the left, the programme as the
 * headline, its three tracks (the text is sot.upgrad.com's), the home hero's
 * two calls exactly (Apply Now with its moving border, the frosted-glass
 * Download Brochure, both magnetic) and the UGC and AICTE approvals as one quiet line; on the right,
 * the university and "Built and endorsed by people previously associated
 * with" and the company
 * logos running. Stacked and centred below lg. Behind it, the campus's
 * film when it has one (heroVideo: a short silent loop served from this
 * site, so it plays at once), otherwise the campus photo; under a dark
 * overlay so the copy reads.
 * Then the facts (duration, campus, eligibility, age) as a strip under it.
 *
 * Motion (GSAP, lib/motion heroIntro): the film settles out of the dark,
 * the headline rises in word by word and the rest out of a soft blur, then
 * the facts strip comes up; on scroll the copy lifts away over the film.
 * Reduced motion: shown as it is.
 */
export function CampusHero({ campus }: { campus: Campus }) {
  const root = useRef<HTMLElement>(null);
  // from lg the facts strip sits across the hero's foot, half on the hero
  // and half below it: its half height, kept as --half, sets how far it is
  // pulled up and how much room the hero keeps for it (on phones it simply
  // follows the hero, below the first screen)
  useEffect(() => {
    const sec = root.current;
    const strip = sec?.querySelector<HTMLElement>("[data-facts]");
    if (!sec || !strip) return;
    const ro = new ResizeObserver(() =>
      sec.style.setProperty("--half", `${strip.offsetHeight / 2}px`),
    );
    ro.observe(strip);
    return () => ro.disconnect();
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        heroIntro(root.current!);
        // on scroll the copy lifts away over the film
        gsap
          .timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: root.current,
              start: "top top",
              end: "bottom top",
              scrub: 0.6,
            },
          })
          .to("[data-hero-copy]", { yPercent: -18, autoAlpha: 0 }, 0);
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="campus-hero"
      aria-labelledby="campus-title"
      className="relative bg-canvas"
    >
      {/* the first screen, edge to edge (on phones, the screen under the
          announcement strip and ticker, so the logos end above the fold) */}
      <div className="relative isolate flex min-h-[calc(100svh-var(--top-h))] flex-col justify-end overflow-hidden lg:min-h-[100svh] bg-[#0b0b0c] pb-8 pt-[132px] lg:pb-[calc(var(--half,52px)+56px)]">
        {/* behind everything, the film or the campus photo, covering the
            hero from its top edge, behind the see-through nav bar */}
        <div
          aria-hidden
          data-hero-bg
          className="pointer-events-none absolute inset-0 -z-20"
        >
          {campus.heroVideo ? (
            // the film's opening, served from this site: a 30-second, 4 MB
            // loop that starts playing as soon as its first frames arrive,
            // on its own first frame until then
            <video
              src={campus.heroVideo}
              poster={campus.filmPoster}
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              tabIndex={-1}
              className="absolute inset-0 size-full object-cover"
            />
          ) : (
            <Image
              src={campus.poster}
              alt=""
              fill
              priority
              sizes="100vw"
              className="object-cover"
            />
          )}
        </div>
        {/* the overlay, as on Scaler's: an even dark tint over the whole
            film, deepening toward the foot (where the copy and the facts
            strip sit), and a little more toward the left edge (the
            headline) */}
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(11,11,12,0.4)_0%,rgba(11,11,12,0.38)_45%,rgba(11,11,12,0.7)_80%,#0b0b0c_100%)]"
        />
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(11,11,12,0.45)_0%,rgba(11,11,12,0.1)_55%,rgba(11,11,12,0.25)_100%)]"
        />

        {/* the copy, low in the hero, as on Scaler's: the programme, its
            tracks, the calls and the approvals on the left; the university
            and who builds the programme, with the logos running, on the
            right. Stacked and centred below lg */}
        <div
          data-hero-copy
          className="container-page grid w-full items-end gap-7 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:items-center lg:gap-16"
        >
          <div className="text-center lg:text-left">
            <h1
              id="campus-title"
              data-hero-line
              className="font-display text-[clamp(1.4rem,6.9vw,2.8rem)] font-semibold leading-[1.12] tracking-[-0.03em] text-white lg:text-[clamp(2.1rem,3.6vw,3.5rem)]"
            >
              {/* always two even lines, each kept whole; the size scales
                  with the screen so both fit */}
              {twoLines(
                [campus.programme.lead, campus.programme.accent, campus.programme.tail]
                  .filter(Boolean)
                  .join(" "),
              ).map((line) => (
                <span key={line} className="block whitespace-nowrap">
                  {line}
                </span>
              ))}
            </h1>

            <p
              data-hero-line
              className="mx-auto mt-4 max-w-[36rem] text-[15px] lg:mx-0 leading-relaxed text-white/75 lg:text-[16px]"
            >
              {campus.tracks.join(" | ")}
            </p>

            {/* the home hero's two calls, exactly: Apply Now (with its
                moving border) and the frosted-glass Download Brochure, both
                leaning toward the pointer (Magnetic) */}
            <div
              data-hero-line
              className="mt-7 flex w-full flex-col items-stretch gap-3 sm:w-auto sm:flex-row sm:items-center"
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

            {/* the approvals, as sot.upgrad.com lists them, as one quiet line
                under the calls */}
            <ul
              data-hero-line
              className="mt-4 flex flex-wrap justify-center gap-x-4 lg:justify-start gap-y-1.5 text-[13.5px] font-medium text-white/80"
            >
              {campus.approvals.slice(0, 2).map((a) => (
                <li key={a} className="inline-flex items-center gap-1.5">
                  <Check
                    size={14}
                    strokeWidth={2.6}
                    aria-hidden
                    className="text-accent"
                  />
                  {a}
                </li>
              ))}
            </ul>
          </div>

          {/* the university, then who builds the programme, logos running */}
          <div data-hero-line className="w-full min-w-0 lg:justify-self-end text-center lg:max-w-[520px] lg:text-right">
            <p className="text-[15px] font-medium leading-snug text-white lg:text-[17px]">
              At {campus.name}
            </p>
            <CompanyLogos
              tone="dark"
              compact
              markHeight={36}
              trackWidth="lg:w-full"
              className="mt-1 [&>p]:text-[15px] [&>p]:font-medium [&>p]:text-white [&>p]:text-center lg:[&>p]:text-right lg:[&>p]:text-[17px] [&>div]:mt-4"
            />
          </div>
        </div>
      </div>

      {/* the facts, as a strip at the hero's foot, on the page's own
          near-black, pulled up a little into the hero */}
      <div className="container-page relative z-10 mt-6 lg:mt-[calc(var(--half,52px)*-1-28px)]">
        <dl
          data-facts
          data-hero-late
          className="grid grid-cols-2 mx-auto max-w-[1200px] rounded-[4px] border border-white/[0.1] bg-[#0b0b0c] lg:grid-cols-4"
        >
          {campus.facts.map((f, i) => (
            <div
              key={f.label}
              className={`px-4 py-3 sm:px-6 sm:py-4 ${i % 2 === 1 ? "border-l border-white/[0.1]" : ""} ${
                i > 1 ? "max-lg:border-t max-lg:border-white/[0.1]" : ""
              } ${i === 2 ? "lg:border-l lg:border-white/[0.1]" : ""}`}
            >
              <dt className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">
                {f.label}
              </dt>
              <dd className="mt-1">
                <span className="block font-display text-[clamp(1.05rem,1.8vw,1.5rem)] font-medium leading-tight tracking-[-0.02em] text-white">
                  {f.value}
                </span>
                <span className="mt-0.5 block text-[12.5px] leading-snug text-body">
                  {f.note}
                </span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
