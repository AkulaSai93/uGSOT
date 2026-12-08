"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowUpRight } from "lucide-react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * "Get Upto 100% Scholarship" — the site's main section.
 *
 * The heading and line are sot.upgrad.com's; the four scholarships are
 * cut to a name and one short line each, linking to the uGNET page.
 *
 * Layout: a full-width band on the page's flat near-black.
 * The heading is set like a headline: "Get Upto" above a
 * huge "100%" (its % in brand red) with "Scholarship" under it; on the right,
 * the line and "Check eligibility", with the hero's moving line round its
 * edge. Under a hairline, the four scholarships as photo cards (see
 * ScholarshipCard) — stacked one under another on phones.
 *
 * Motion (GSAP, as the band comes into view): the "100" counts up from 0
 * while the heading rises in, then the cards rise in one after another. Under
 * reduced motion everything simply shows, at 100.
 */
const UGNET = "/ugnet";

type Scholarship = {
  key: string;
  /** a small line over the title (Ronnie's card names him there) */
  eyebrow?: string;
  title: string;
  /** one short line, shown on hover */
  line: string;
  /** the card's photo (public/images/scholarships/photos: Figma AI, and
   *  Ronnie Screwvala's own portrait on his card) */
  photo: string;
};

const SCHOLARSHIPS: Scholarship[] = [
  {
    key: "merit",
    title: "Merit-Based",
    line: "For top academic performers and achievers.",
    photo: "merit.jpg",
  },
  {
    key: "need",
    title: "Need-Based",
    line: "Financial support, so no deserving student is held back.",
    photo: "need-v3.jpg",
  },
  {
    key: "girls-in-tech",
    title: "Girls in Tech",
    line: "Helping young women build careers in technology.",
    photo: "girls-in-tech-3.jpg",
  },
  {
    key: "innovators",
    eyebrow: "Ronnie Screwvala Scholarship",
    title: "Budding Tech Innovators",
    line: "For students building creative tech for real problems.",
    // Ronnie Screwvala himself, the scholarship's namesake
    photo: "ronnie.jpg",
  },
];

/* ------------------------------------------------------------ a card */

/**
 * A photo card: the photo fills it, under a dark wash at the foot; the
 * scholarship's name sits at the bottom, and its one line (with "Know more")
 * slides up under the name on hover or keyboard focus. Touch screens, with
 * no hover, show the line all the time. The whole card links to uGNET.
 */
function ScholarshipCard({ s }: { s: Scholarship }) {
  return (
    <li data-card>
      <a
        href={UGNET}
        className="group relative isolate block aspect-[4/5] overflow-hidden rounded-[4px] bg-[#0b0b0c] outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
      >
        <Image
          src={`/images/scholarships/photos/${s.photo}`}
          alt={s.key === "innovators" ? "Ronnie Screwvala" : ""}
          fill
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
          className="-z-10 object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]"
        />
        {/* the wash the copy sits on; deeper while the line is showing */}
        <span
          aria-hidden
          className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(10,10,13,0)_35%,rgba(10,10,13,0.55)_65%,rgba(10,10,13,0.92)_100%)]"
        />
        <span
          aria-hidden
          className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(10,10,13,0)_25%,rgba(10,10,13,0.6)_100%)] opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100 [@media(hover:none)]:opacity-100"
        />

        <span className="absolute inset-x-0 bottom-0 p-5">
          {s.eyebrow && (
            <span className="block text-[11.5px] font-semibold uppercase tracking-[0.08em] text-white/75">
              {s.eyebrow}
            </span>
          )}
          <span className="mt-1 block text-[22px] font-medium leading-[1.15] tracking-[-0.02em] text-white">
            {s.title}
          </span>
          {/* the line: folded away until hover / focus (always open on touch) */}
          <span className="grid grid-rows-[0fr] opacity-0 transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:grid-rows-[1fr] group-hover:opacity-100 group-focus-visible:grid-rows-[1fr] group-focus-visible:opacity-100 [@media(hover:none)]:grid-rows-[1fr] [@media(hover:none)]:opacity-100">
            <span className="overflow-hidden">
              <span className="block pt-2 text-[14.5px] leading-snug text-white/85">
                {s.line}
              </span>
              <span className="mt-3 inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-white">
                Know more
                <ArrowUpRight size={15} strokeWidth={2} aria-hidden />
              </span>
            </span>
          </span>
        </span>

        {/* the 1px frame, as on the Specializations cards */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-[4px] shadow-[inset_0_0_0_1px_#2c2c2c]"
        />
      </a>
    </li>
  );
}

/** the band: the page's flat near-black */
const GROUND_BAND = "#0b0b0c";

export function Scholarships() {
  const root = useRef<HTMLElement>(null);
  const count = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({
          defaults: { ease: "expo.out" },
          scrollTrigger: {
            trigger: root.current,
            start: "top 70%",
            toggleActions: "play none none none",
          },
        });
        const n = { v: 0 };
        tl.fromTo(
          q("[data-rise]"),
          { y: 40, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 1.1, stagger: 0.1 },
        )
          .to(
            n,
            {
              v: 100,
              duration: 1.6,
              ease: "power3.out",
              onUpdate: () => {
                if (count.current)
                  count.current.textContent = String(Math.round(n.v));
              },
            },
            0,
          )
          .fromTo(
            q("[data-card]"),
            { y: 50, autoAlpha: 0 },
            { y: 0, autoAlpha: 1, duration: 1, stagger: 0.1 },
            0.35,
          );
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="scholarships"
      style={{ background: GROUND_BAND }}
      className="theme-dark relative overflow-hidden py-8 lg:py-16"
    >
      <div className="container-page relative">
        <div className="grid items-end gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,380px)] lg:gap-16">
          <h2 className="text-white max-lg:text-center">
            <span
              data-rise
              className="block font-display text-[clamp(1.5rem,2.6vw,2.25rem)] font-medium tracking-[-0.025em]"
            >
              Get Upto
            </span>
            <span
              data-rise
              className="mt-3 flex flex-wrap items-end gap-x-5 gap-y-4 max-lg:justify-center lg:mt-1"
            >
              <span className="text-[clamp(5.5rem,17vw,14rem)] font-medium leading-[0.9] lg:text-[clamp(6rem,10.5vw,10.5rem)] lg:leading-[0.82] tracking-[-0.05em] tabular-nums">
                {/* exactly the width of "100" from the start (an invisible
                    copy holds it), so the count from 0 to 100 never changes
                    the line's width */}
                <span className="relative inline-block">
                  <span aria-hidden className="invisible">
                    100
                  </span>
                  <span ref={count} className="absolute inset-0 text-right">
                    100
                  </span>
                </span>
                <span className="text-accent">%</span>
              </span>
              <span className="pb-[0.12em] font-display text-[clamp(1.75rem,3.6vw,3.25rem)] font-medium leading-none tracking-[-0.03em] max-lg:basis-full">
                Scholarship
              </span>
            </span>
          </h2>

          <div
            data-rise
            className="max-lg:mx-auto max-lg:max-w-[460px] max-lg:text-center"
          >
            <p className="text-balance text-[15.5px] leading-[1.6] text-white/65">
              Invest in your future with scholarship opportunities that make
              quality education more affordable and accessible.
            </p>
            {/* red, with the hero's moving line: a white streak sweeping round the edge */}
            <a
              href={UGNET}
              className="group relative mt-6 inline-flex overflow-hidden rounded-[6px] p-[1.5px]"
            >
              <span
                aria-hidden
                style={{
                  backgroundImage:
                    "conic-gradient(transparent 200deg, #ffffff)",
                }}
                className="cta-glow absolute left-1/2 top-1/2 aspect-square w-[160%]"
              />
              <span className="relative z-[2] inline-flex items-center gap-2 rounded-[5px] bg-accent px-6 py-3.5 text-[15px] font-semibold text-white transition-colors duration-300 group-hover:bg-accent-hover">
                Check eligibility
                <ArrowUpRight
                  size={16}
                  strokeWidth={2}
                  aria-hidden
                  className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </span>
            </a>
          </div>
        </div>

        {/* one under another on phones, two across on tablets, four on desktop */}
        <ul className="mt-10 grid gap-5 border-t border-white/10 pt-10 sm:grid-cols-2 lg:mt-14 lg:grid-cols-4 lg:pt-14">
          {SCHOLARSHIPS.map((s) => (
            <ScholarshipCard key={s.key} s={s} />
          ))}
        </ul>
      </div>
    </section>
  );
}
