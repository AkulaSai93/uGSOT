"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { heroIntro } from "@/lib/motion";
import { ArrowRight, Check, Phone } from "lucide-react";
import { GlowButton } from "@/components/site/GlowButton";
import { PHONE } from "@/components/site/contact";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * The admission page's hero.
 *
 * Copy is sot.upgrad.com/admission's own (read 16 Nov 2026): "Admissions Open
 * for 2026", the welcome line, the eligibility criteria, the admissions
 * number and Apply Now.
 *
 * One dark screen tall on desktop: a huge stacked headline on the left
 * ("ADMISSIONS / OPEN / 2026", the year in upGrad red), the welcome line and
 * the two calls at its foot; on the right, a tilted wall of portrait photo
 * cards (the photos from the home page's cards) in five columns that
 * drift up and down at their own pace, alternating direction. The photos are
 * shuffled on every visit, so the wall is different each time. The eligibility
 * sits bottom right as a short list of checks.
 *
 * On phones the wall comes first, as a band under the navbar fading at its
 * top and foot, and the copy follows below it, centred.
 *
 * Motion: the wall's columns loop with CSS (paused on hover, held still under
 * reduced motion); the copy enters with lib/motion heroIntro; on scroll the
 * copy drifts up and fades while the wall leans further back.
 */
const ELIGIBILITY = [
  "Below 20 years of age before July 2026",
  "Minimum 50% in PCM in Class 12",
  "Passed 12th in 2024/2025 or appearing in 2026",
];

type Photo = string;

/** the card photos: only the photos the home page's own cards use (pathways,
 *  specialisations, legacy, ICPC), no testimonial or campus photos */
const PHOTOS: Photo[] = [
  "/images/pathways/career.jpg",
  "/images/pathways/research.jpg",
  "/images/pathways/startup.jpg",
  "/images/specializations/v11/aiml.jpg",
  "/images/specializations/v11/blockchain.jpg",
  "/images/specializations/v11/cloud.jpg",
  "/images/specializations/v11/cybersecurity.jpg",
  "/images/specializations/v11/quantum.jpg",
  "/images/specializations/v11/webdev.jpg",
  "/images/legacy/internships-clean.webp",
  "/images/legacy/learners-clean.webp",
  "/images/legacy/placements-clean.webp",
  "/images/icpc/team.webp",
];

const COLUMNS = 5;
const PER_COLUMN = 5;
/** seconds for one full loop, per column (different, so they never sync) */
const SPEEDS = [46, 38, 52, 42, 48];

/** the wall's loop: each column rises by half its height (its cards are
 *  listed twice, so there is no seam); still under reduced motion */
const WALL_CSS = `
@keyframes adm-wall-loop {
  from { transform: translate3d(0, 0, 0); }
  to { transform: translate3d(0, -50%, 0); }
}
.adm-wall-col { animation: adm-wall-loop 46s linear infinite; will-change: transform; }
@media (prefers-reduced-motion: reduce) {
  .adm-wall-col { animation: none; }
}
`;

/** a fresh random order of the photos */
function shuffle<T>(list: T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** deal the photos into columns, PER_COLUMN each, wrapping round the pool */
function deal(pool: Photo[]): Photo[][] {
  return Array.from({ length: COLUMNS }, (_, c) =>
    Array.from(
      { length: PER_COLUMN },
      (_, r) => pool[(c * PER_COLUMN + r) % pool.length],
    ),
  );
}

export function AdmissionHero() {
  const root = useRef<HTMLElement>(null);
  // the server and the first client render share the listed order (so the
  // markup matches); the shuffle happens once the page is in the browser
  const [columns, setColumns] = useState(() => deal(PHOTOS));
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- a one-off random order, browser only
    setColumns(deal(shuffle(PHOTOS)));
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        heroIntro(root.current!);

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
          .to("[data-hero-copy]", { yPercent: -18, autoAlpha: 0 }, 0)
          .to("[data-hero-wall]", { yPercent: -10, scale: 1.06 }, 0);
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      aria-labelledby="admission-title"
      className="relative isolate flex flex-col overflow-hidden bg-canvas pb-10 pt-[64px] lg:block lg:h-[max(100svh,760px)] lg:pb-0 lg:pt-[88px]"
    >
      <style>{WALL_CSS}</style>
      {/* ------------------------------------------------ the photo wall */}
      <div
        aria-hidden
        data-hero-bg
        className="pointer-events-none relative h-[clamp(300px,90vw,420px)] w-full overflow-hidden lg:absolute lg:inset-0 lg:-z-10 lg:h-auto lg:w-auto lg:left-[34%] lg:[mask-image:linear-gradient(90deg,transparent_0%,#000_32%)]"
      >
        <div data-hero-wall className="absolute inset-0">
          <div className="absolute left-1/2 top-1/2 flex h-[170%] w-[150%] gap-4 [transform:translate(-50%,-50%)_rotate(-14deg)] sm:gap-5 lg:w-[120%]">
            {columns.map((col, c) => (
              <div
                key={c}
                className="relative flex-1 overflow-visible"
                style={{ marginTop: c % 2 ? "6%" : 0 }}
              >
                <div
                  className="adm-wall-col flex flex-col"
                  style={{
                    animationDuration: `${SPEEDS[c % SPEEDS.length]}s`,
                    animationDirection: c % 2 ? "reverse" : "normal",
                  }}
                >
                  {/* twice over, so the loop has no seam */}
                  {[...col, ...col].map((p, i) => (
                    <div key={`${p}-${i}`} className="shrink-0 pb-4 sm:pb-5">
                      <figure className="relative aspect-[3/4] w-full overflow-hidden rounded-[10px] bg-white/[0.04] ring-1 ring-white/[0.08] shadow-[0_24px_60px_-20px_rgba(0,0,0,0.8)]">
                        <Image
                          src={p}
                          alt=""
                          fill
                          sizes="(min-width: 1024px) 16vw, 32vw"
                          className="object-cover"
                        />
                        {/* a light dark wash, so every card sits in the theme */}
                        <span className="absolute inset-0 bg-[linear-gradient(180deg,rgba(11,11,12,0)_45%,rgba(11,11,12,0.75)_100%)]" />
                      </figure>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* the wall fades into the ground at its top and foot (and, on
            desktop, at its left by the mask above); on phones it is dimmed
            well under the copy */}
        <div className="absolute inset-0 bg-[linear-gradient(180deg,#0b0b0c_0%,rgba(11,11,12,0)_18%,rgba(11,11,12,0)_78%,#0b0b0c_100%)] max-lg:bg-[linear-gradient(180deg,#0b0b0c_0%,rgba(11,11,12,0)_20%,rgba(11,11,12,0)_50%,#0b0b0c_92%)]" />
        {/* a faint red glow behind the wall */}
        <div className="absolute right-[10%] top-[20%] size-[480px] rounded-full bg-accent/10 blur-[120px]" />
      </div>

      {/* ------------------------------------------------------ the copy */}
      <div
        data-hero-copy
        className="container-page relative -mt-6 flex h-full flex-col items-center justify-center gap-8 text-center lg:mt-0 lg:items-start lg:pb-12 lg:text-left"
      >
        <div>
          <h1
            id="admission-title"
            data-hero-line
            className="font-display text-[clamp(2.25rem,10vw,3.75rem)] font-medium leading-[0.95] tracking-[-0.045em] text-white lg:text-[min(6vw,11.5vh)]"
          >
            Admissions <br className="hidden lg:block" />
            Open
            <br />
            <span className="text-accent">for 2026</span>
          </h1>

          {/* the eligibility, right under the heading */}
          <ul
            data-hero-line
            className="mt-6 flex flex-col items-center gap-2 text-[14px] text-white/75 lg:items-start"
          >
            {ELIGIBILITY.map((t) => (
              <li key={t} className="flex items-start gap-2 text-left">
                <span className="mt-px grid size-4 shrink-0 place-items-center rounded-full bg-accent text-white">
                  <Check size={10} strokeWidth={3} aria-hidden />
                </span>
                {t}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <div className="max-w-[520px]">
            <p
              data-hero-line
              className="text-[15.5px] leading-[1.6] text-white/70 lg:text-[16px]"
            >
              Welcome to uGSOT (upGrad School of Technology). Our admissions
              process is designed to identify students with strong fundamentals,
              curiosity, and the potential to grow into future tech leaders.
            </p>
            <div
              data-hero-line
              className="mt-6 flex w-full flex-col items-stretch gap-3 sm:w-auto sm:flex-row sm:items-center sm:justify-center lg:justify-start"
            >
              <GlowButton
                href="#process"
                className="[&>span:last-child]:py-[10.5px] max-sm:w-full max-sm:[&>span:last-child]:w-full max-sm:[&>span:last-child]:justify-center max-sm:[&>span:last-child]:py-3 max-sm:[&>span:last-child]:text-[16px]"
              >
                Apply Now
                <ArrowRight size={16} strokeWidth={2.2} aria-hidden />
              </GlowButton>
              <a
                href={PHONE.href}
                className="inline-flex items-center justify-center gap-2.5 rounded-[6px] border border-white/25 bg-white/[0.08] px-6 py-[11px] text-[15px] font-semibold text-white backdrop-blur-md transition-colors hover:border-white/50 hover:bg-white/[0.14] max-sm:w-full max-sm:py-[12.5px] max-sm:text-[16px]"
              >
                <Phone size={16} strokeWidth={2} aria-hidden />
                Call {PHONE.label}
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
