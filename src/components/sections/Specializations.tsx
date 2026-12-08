"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** Each card's picture: the SOT Website Figma file's specialisation art
 *  (a glowing centrepiece and icon tiles on a dark coloured stage), in
 *  public/images/specializations/v14. `tall` cards are the portrait ones at
 *  either end of the grid, with portrait versions of their art (-tall). */
type Item = {
  /** the specialisation, shown as the card's heading */
  tag: string;
  body: string;
  img: string;
  tall?: boolean;
};
const ITEMS: Item[] = [
  {
    tag: "AI & Machine Learning",
    body: "From classical ML to transformers and deep learning, taught the way production teams use them.",
    img: "aiml-tall",
    tall: true,
  },
  {
    tag: "Quantum Computing",
    body: "Quantum programming from year three, for students who want to be ready before the industry is.",
    img: "quantum",
  },
  {
    tag: "Cloud",
    body: "Architecture, deployment and scale, from your first cloud fundamentals course to designing systems in year four.",
    img: "cloud-tall",
    tall: true,
  },
  {
    tag: "Full Stack Development",
    body: "The frontend, the backend and everything that connects them, built project by project.",
    img: "webdev",
  },
  {
    tag: "Cybersecurity",
    body: "Security grounded in how systems actually break.",
    img: "cybersecurity",
  },
  {
    tag: "Blockchain",
    body: "Distributed ledgers, smart contracts and the engineering that holds them together.",
    img: "blockchain",
  },
];
const src = (img: string) => `/images/specializations/v14/${img}.jpg`;

/**
 * Specializations — a photo bento grid (after the Polaris "events" grid).
 *
 * Heading and line, centred; under them six photo
 * cards: a tall card at each end (AI & ML, Cloud) with a 2×2 grid between
 * them on desktop, two columns on tablets, one on phones. Each photo fills
 * its card (4px corners) under one even dark wash (after Polaris), with
 * the specialisation's name large and a line of copy. Hovering a card
 * slowly zooms its photo.
 *
 * Opaque: the shared particle scene behind the story (driven by the hero)
 * doesn't show here.
 */
export function Specializations() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      // (the particle scene's ring → cloud → globe is driven by the hero
      // now; this section is opaque, so it no longer writes the scene)

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-head] > *", {
          y: 32,
          autoAlpha: 0,
          duration: 1,
          stagger: 0.08,
          ease: "power3.out",
          scrollTrigger: { trigger: "[data-head]", start: "top 85%" },
        });
        // cards rise in one after another
        gsap.from("[data-card]", {
          y: 48,
          autoAlpha: 0,
          duration: 1.1,
          stagger: 0.08,
          ease: "power3.out",
          scrollTrigger: { trigger: "[data-rows]", start: "top 85%" },
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    // a flat near-black ground (#0b0b0c, as on Polaris's events section),
    // opaque, so the scroll story's particles don't show behind the cards
    <section
      ref={root}
      id="specializations"
      className="relative z-10 -mt-[2px] bg-[#0b0b0c]"
    >
      <div className="mx-auto max-w-[1400px] px-5 py-8 md:px-10 lg:py-16">
        {/* ---------- heading and line, centred */}
        <div data-head className="flex flex-col items-center text-center">
          <div className="max-w-full">
            <h2 className="text-[clamp(1.75rem,3vw,2.5rem)] font-medium lg:whitespace-nowrap leading-[1.1] tracking-[-0.035em] text-white">
              What will you{" "}
              <span className="text-accent">learn</span>
            </h2>
            <p className="mx-auto mt-4 max-w-[46rem] text-[15px] leading-relaxed sm:text-balance sm:text-[16px] text-white/65 md:text-[18px]">
              {/* phones: a shorter line */}
              <span className="sm:hidden">
                Future-focused domains shaping the next decade: AI / ML,
                Cloud, Blockchain and more.
              </span>
              <span className="max-sm:hidden">
                Explore future-focused domains shaping the next decade of
                technology
                <br />
                AI / ML, Cloud, Blockchain and many more
              </span>
            </p>
          </div>
        </div>

        {/* ---------- the bento grid: tall | 2×2 | tall on desktop */}
        <ul
          data-rows
          className="mt-7 grid lg:mt-12 grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-[1.25fr_1fr_1fr_1.25fr] lg:grid-rows-[repeat(2,minmax(0,clamp(300px,38vh,380px)))]"
        >
          {ITEMS.map((it, i) => (
            <li
              key={it.img}
              data-card
              className={`group relative isolate overflow-hidden rounded-[4px] bg-[#0b0b0c] ${
                it.tall
                  ? "aspect-[4/3] lg:row-span-2 lg:aspect-auto"
                  : "aspect-[4/3] lg:aspect-auto"
              } ${
                // the second tall card (Cloud) takes the right-hand column
                it.tall && i > 0 ? "lg:col-start-4 lg:row-start-1" : ""
              }`}
            >
              <Image
                src={src(it.img)}
                alt=""
                fill
                sizes={
                  it.tall
                    ? "(min-width: 1024px) 30vw, 100vw"
                    : "(min-width: 1024px) 24vw, (min-width: 640px) 50vw, 100vw"
                }
                className={`-z-10 object-cover transition-transform duration-[1.4s] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06] ${
                  // the portrait art in the wide cards below desktop: keep
                  // its subject (the brain, the cloud) above the copy
                  it.img === "aiml-tall"
                    ? "object-[50%_52%] lg:object-center"
                    : it.img === "cloud-tall"
                      ? "object-[50%_32%] lg:object-center"
                      : ""
                }`}
              />
              {/* one even wash over the whole photo, deepest at the foot (the
                  Polaris treatment), so every card shares a tone */}
              <div
                aria-hidden
                className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(10,10,13,0.25)_0%,rgba(10,10,13,0.45)_40%,rgba(10,10,13,0.95)_100%)]"
              />

              {/* the 1px frame (Polaris: inset #2c2c2c), drawn above the
                  photo so it shows over it */}
              <span
                aria-hidden
                className="pointer-events-none absolute inset-0 z-10 rounded-[4px] shadow-[inset_0_0_0_1px_#2c2c2c]"
              />

              {/* the copy, at the foot */}
              <div className="absolute inset-x-0 bottom-0 bg-[linear-gradient(180deg,rgba(11,11,12,0)_0%,rgba(11,11,12,0.75)_35%,rgba(11,11,12,0.92)_100%)] p-5 pt-12 lg:p-7 lg:pt-14">
                {/* the specialisation's name as the card's heading */}
                <h3
                  className="text-[clamp(1.25rem,1.6vw,1.5rem)] font-medium leading-[1.08] tracking-[-0.03em] text-[#fffaeb]"
                >
                  {it.tag}
                </h3>
                <p className="mt-2 max-w-[24rem] text-[13px] leading-[1.45] text-white/80 lg:text-[13.5px]">
                  {it.body}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
