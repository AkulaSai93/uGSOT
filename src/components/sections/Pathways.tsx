"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type ComponentType } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Download } from "lucide-react";
import { CountUp } from "@/components/motion/CountUp";
import { LOGOS, LogoMark } from "@/components/sections/AlumniCompanies";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** hiring partners running in the Jobs card (the alumni marks) */
const PARTNERS = LOGOS.filter((l) =>
  [
    "Google",
    "Microsoft",
    "Amazon",
    "Apple",
    "Meta",
    "Netflix",
    "Adobe",
    "LinkedIn",
  ].includes(l.name),
);

/* ------------------------------------------------ the stat cards' visuals */

/** the easing every visual draws in with */
const EASE = "cubic-bezier(0.22,1,0.36,1)";

/** true once the element has scrolled into view, so each visual plays its
 *  entrance when it is seen */
function useInView<T extends Element>() {
  const ref = useRef<T>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setOn(true);
          io.disconnect();
        }
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, on] as const;
}

type Visual = ComponentType<{ on: boolean }>;

/** hiring partners: their marks, running right to left */
function PartnerStrip() {
  const row = (dup: boolean) => (
    <ul className="flex shrink-0 items-center" aria-hidden={dup || undefined}>
      {PARTNERS.map((l) => (
        <li
          key={l.name}
          className="mr-7 flex h-[30px] shrink-0 items-center sm:mr-9 sm:h-[36px]"
        >
          <LogoMark logo={l} onDark />
        </li>
      ))}
    </ul>
  );
  return (
    <div className="marquee-mask mt-3 w-full overflow-hidden [--logo-h:20px] sm:mt-4 sm:[--logo-h:26px]">
      <div className="marquee-track">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}

/** mentorship: a question rises in, then a mentor typing back */
function Chat({ on }: { on: boolean }) {
  const rise = on ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0";
  return (
    <span className="mt-2 flex flex-col gap-1 sm:mt-3 sm:gap-1.5" aria-hidden>
      <span
        className={`w-fit rounded-[8px] rounded-bl-[2px] bg-white/10 px-2 py-1 text-[10px] leading-none text-white/75 transition-all duration-500 sm:px-2.5 sm:py-1.5 sm:text-[11px] ${rise}`}
      >
        How do I start?
      </span>
      <span
        className={`flex w-fit items-center gap-1 self-end rounded-[8px] rounded-br-[2px] bg-accent px-2 py-1 transition-all delay-500 duration-500 sm:px-2.5 sm:py-1.5 ${rise}`}
      >
        {[0, 150, 300].map((d) => (
          <span
            key={d}
            className="size-1 rounded-full bg-white motion-safe:animate-bounce sm:size-1.5"
            style={{ animationDelay: `${d}ms` }}
          />
        ))}
      </span>
    </span>
  );
}

/** seed funding: a red line drawing up to the right, its area filling in
 *  under it and its tip pulsing */
function Rise({ on }: { on: boolean }) {
  const line = "M2 32 C 18 30, 26 22, 40 24 S 64 14, 78 15 S 104 6, 118 4";
  return (
    <svg
      viewBox="0 0 120 36"
      className="mt-2 h-7 w-full max-w-[120px] overflow-visible sm:mt-3 sm:h-9 sm:max-w-[150px]"
      aria-hidden
    >
      <defs>
        <linearGradient id="pw-area" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e7000b" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#e7000b" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path
        d={`${line} L118 36 L2 36 Z`}
        fill="url(#pw-area)"
        className={`transition-opacity delay-700 duration-700 ${on ? "opacity-100" : "opacity-0"}`}
      />
      <path
        d={line}
        fill="none"
        stroke="#e7000b"
        strokeWidth="2.2"
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray="1"
        style={{
          strokeDashoffset: on ? 0 : 1,
          transition: `stroke-dashoffset 1.4s ${EASE}`,
        }}
      />
      <g
        className={`transition-opacity delay-[1200ms] duration-300 ${on ? "opacity-100" : "opacity-0"}`}
      >
        <circle
          cx="118"
          cy="4"
          r="6"
          fill="#e7000b"
          opacity="0.25"
          className="origin-[118px_4px] motion-safe:animate-ping"
        />
        <circle cx="118" cy="4" r="3" fill="#e7000b" />
      </g>
    </svg>
  );
}

/** global universities: a wireframe globe turning (its meridians sweep
 *  round), with red pins pulsing on it */
function Earth({ on }: { on: boolean }) {
  return (
    <span
      className={`mt-2 block transition-all duration-700 sm:mt-3 ${on ? "scale-100 opacity-100" : "scale-75 opacity-0"}`}
      aria-hidden
    >
      <svg viewBox="0 0 40 40" className="size-8 overflow-visible sm:size-10">
        <circle
          cx="20"
          cy="20"
          r="16"
          fill="rgba(231,0,11,0.14)"
          stroke="#ffffff"
          strokeWidth="1.4"
        />
        <ellipse
          cx="20"
          cy="20"
          rx="16"
          ry="6"
          fill="none"
          stroke="#ffffff"
          strokeOpacity="0.35"
          strokeWidth="1"
        />
        <line
          x1="4"
          y1="20"
          x2="36"
          y2="20"
          stroke="#ffffff"
          strokeOpacity="0.35"
          strokeWidth="1"
        />
        {/* three meridians, each sweeping from full width to a line and back */}
        {["0s", "1.4s", "2.8s"].map((begin) => (
          <ellipse
            key={begin}
            cx="20"
            cy="20"
            rx="16"
            ry="16"
            fill="none"
            stroke="#ffffff"
            strokeOpacity="0.45"
            strokeWidth="1"
          >
            <animate
              attributeName="rx"
              values="16;0.5;16"
              dur="4.2s"
              begin={begin}
              repeatCount="indefinite"
            />
          </ellipse>
        ))}
        {/* pins, each with a ring pulsing out of it */}
        {[
          [14, 14, "0s"],
          [27, 23, "0.6s"],
          [17, 28, "1.2s"],
        ].map(([cx, cy, begin]) => (
          <g key={String(begin)}>
            <circle cx={cx} cy={cy} r="2.2" fill="#e7000b" />
            <circle
              cx={cx}
              cy={cy}
              r="2.2"
              fill="none"
              stroke="#e7000b"
              strokeWidth="1"
            >
              <animate
                attributeName="r"
                values="2.2;6;2.2"
                dur="1.8s"
                begin={String(begin)}
                repeatCount="indefinite"
              />
              <animate
                attributeName="stroke-opacity"
                values="0.8;0;0.8"
                dur="1.8s"
                begin={String(begin)}
                repeatCount="indefinite"
              />
            </circle>
          </g>
        ))}
      </svg>
    </span>
  );
}

/** test prep: three progress bars filling one after another */
function Lines({ on }: { on: boolean }) {
  return (
    <span
      className="mt-2 flex w-full max-w-[120px] flex-col gap-1 sm:mt-3 sm:max-w-[150px] sm:gap-1.5"
      aria-hidden
    >
      {[
        [92, 0.55, 0.2],
        [76, 0.75, 0.45],
        [84, 0.95, 0.7],
      ].map(([w, o, d]) => (
        <span
          key={d}
          className="block h-1 w-full overflow-hidden rounded-full bg-white/10 sm:h-1.5"
        >
          <span
            className="block h-full rounded-full bg-accent"
            style={{
              width: on ? `${w}%` : "0%",
              opacity: o,
              transition: `width 1.1s ${EASE} ${d}s`,
            }}
          />
        </span>
      ))}
    </span>
  );
}

/** a stat card: small label, bold value (counting up when it is a number),
 *  and its visual, which plays as the card comes into view */
type Stat = {
  label: string;
  value: string;
  /** a number to count up to ("3000+") rather than words */
  count?: boolean;
  visual: Visual;
};

function StatCard({ s }: { s: Stat }) {
  const [ref, on] = useInView<HTMLDivElement>();
  const V = s.visual;
  return (
    <div
      ref={ref}
      className="flex min-w-0 flex-col items-center rounded-[8px] border border-white/10 px-2.5 py-2 sm:p-3 lg:items-start lg:p-4"
    >
      <p className="text-[12px] text-white/55 sm:text-[13px]">{s.label}</p>
      <p className="mt-0.5 text-[16px] font-semibold leading-tight tracking-[-0.02em] sm:mt-1 sm:text-[clamp(1.05rem,1.7vw,1.5rem)]">
        {s.count ? <CountUp value={s.value} /> : s.value}
      </p>
      <span className="flex w-full min-w-0 flex-col items-center overflow-hidden lg:items-start">
        <V on={on} />
      </span>
    </div>
  );
}

const PATHS: {
  id: string;
  image: string;
  /** the pathway's name, on its photo: the card's heading */
  badge: string;
  body: string;
  /** one stat (shown full width) or two */
  stats: Stat[];
}[] = [
  {
    id: "jobs",
    image: "/images/pathways/career.jpg",
    badge: "Industry",
    body: "Get industry-ready with hands-on coding, hackathons and strong placement support.",
    stats: [
      {
        label: "Hiring Partners",
        value: "3000+",
        count: true,
        visual: PartnerStrip,
      },
    ],
  },
  {
    id: "startup",
    image: "/images/pathways/startup.jpg",
    badge: "Founder",
    body: "Validate an idea, build a team and get incubation and seed funding for your startup while you’re still a student.",
    stats: [
      { label: "From day one", value: "Mentorship", visual: Chat },
      { label: "When you’re ready", value: "Seed Funding", visual: Rise },
    ],
  },
  {
    id: "research",
    image: "/images/pathways/research.jpg",
    badge: "Research & Higher Studies",
    body: "Build research skills and go on to higher studies with depth in AI, quantum or systems.",
    stats: [
      {
        label: "Global Universities",
        value: "300+",
        count: true,
        visual: Earth,
      },
      { label: "Test prep", value: "GRE & IELTS", visual: Lines },
    ],
  },
];

/**
 * "One Degree, Three Pathways" — after up-grad-sot-website.vercel.app's
 * pathways, on a light ground (there it is on black).
 *
 * The heading (one line) pins under the navbar; the three cards are sticky
 * just below it, so as you scroll each one slides up over the one before.
 * Each card: rounded 8px with a hairline border, no shadow; the pathway's photo with its
 * name on it as the card's heading (rounded 6px); a line of copy, set
 * large; its stat cards, one full width or two side by side (small label,
 * bold value — numbers count up — and a little visual: running partner
 * logos, a chat, a rising line, a globe, progress lines) and the brochure
 * button. Phones: the same stack, centred.
 */
export function Pathways() {
  const root = useRef<HTMLElement>(null);
  const head = useRef<HTMLDivElement>(null);

  // the pinned heading's height, so the cards pin just below it; and the
  // tallest card's copy (all but its photo) and whole height, so on phones
  // the photo takes only the room left and every card fits on the screen
  useEffect(() => {
    const sec = root.current;
    const h = head.current;
    if (!sec || !h) return;
    const sync = () => {
      sec.style.setProperty("--pw-head", `${h.offsetHeight}px`);
      const cards = sec.querySelectorAll<HTMLElement>("[data-pw-card]");
      let rest = 0;
      let card = 0;
      cards.forEach((c) => {
        const photo = c.querySelector<HTMLElement>("[data-pw-photo]");
        card = Math.max(card, c.offsetHeight);
        rest = Math.max(rest, c.offsetHeight - (photo?.offsetHeight ?? 0));
      });
      sec.style.setProperty("--pw-rest", `${rest}px`);
      sec.style.setProperty("--pw-card", `${card}px`);
    };
    const ro = new ResizeObserver(sync);
    ro.observe(h);
    sec
      .querySelectorAll<HTMLElement>("[data-pw-card]")
      .forEach((c) => ro.observe(c));
    return () => ro.disconnect();
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-pw-head] > *", {
          y: 24,
          autoAlpha: 0,
          duration: 1,
          stagger: 0.08,
          ease: "power3.out",
          scrollTrigger: { trigger: "[data-pw-head]", start: "top 85%" },
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="pathways"
      className="theme-dark relative z-10 bg-[#0b0b0c] text-white"
    >
      <div className="container-page py-8 lg:py-16">
        {/* ---------- heading, pinned under the navbar */}
        <div
          ref={head}
          data-pw-head
          className="sticky top-[var(--nav-h)] z-0 bg-[#0b0b0c] pb-4 pt-1 text-center lg:pb-6 lg:pt-3"
        >
          <h2 className="text-[clamp(1.75rem,3vw,2.5rem)] font-medium leading-[1.15] tracking-[-0.03em]">
            Three pathways <span className="text-accent">for tomorrow</span>
          </h2>
          <p className="mx-auto mt-1.5 max-w-[640px] text-balance text-[14px] leading-[1.5] text-white/65 lg:mt-3 lg:text-[clamp(0.9375rem,1.1vw,1rem)] lg:leading-[1.6]">
            A successful tech career, your own startup, or pursue higher
            education.
          </p>
        </div>

        {/* ---------- the stacked cards */}
        <div className="mt-2 flex flex-col gap-[10vh] lg:mt-0 lg:gap-[30vh]">
          {PATHS.map((p) => (
            <div
              key={p.id}
              className="sticky top-[min(calc(var(--nav-h)+var(--pw-head,110px)),calc(100svh-var(--pw-card,0px)-68px))] z-10 lg:top-[calc(var(--nav-h)+var(--pw-head,110px))]"
            >
              <article
                data-pw-card
                className="relative grid gap-3 rounded-[8px] border border-white/10 bg-[#141416] p-2.5 sm:p-4 lg:min-h-[420px] lg:grid-cols-[1.08fr_1fr] lg:gap-8 lg:p-5"
              >
                {/* the photo, its name on it */}
                <div
                  data-pw-photo
                  className="relative h-[clamp(120px,calc(100svh-var(--nav-h)-var(--pw-head,110px)-var(--pw-rest,360px)-72px),340px)] overflow-hidden rounded-[6px] bg-[#0b0d12] sm:h-[clamp(100px,calc(100svh-var(--nav-h)-var(--pw-head,110px)-var(--pw-rest,360px)-72px),320px)] lg:h-auto"
                >
                  <Image
                    src={p.image}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 600px, 100vw"
                    className="object-cover"
                  />
                  <span
                    aria-hidden
                    className="absolute inset-0 bg-[linear-gradient(0deg,rgba(0,0,0,0.8)_0%,rgba(0,0,0,0.35)_40%,rgba(0,0,0,0.05)_100%)]"
                  />
                  <h3 className="absolute inset-x-5 bottom-5 text-center text-[clamp(1.75rem,3.4vw,3rem)] font-medium leading-[1.05] tracking-[-0.03em] text-white sm:inset-x-10 sm:bottom-8">
                    {p.badge}
                  </h3>
                </div>

                {/* the copy: centred on phones, left on desktop */}
                <div className="flex flex-col items-center justify-center px-2 pb-2 text-center sm:px-3 sm:pb-3 lg:items-start lg:px-0 lg:pb-0 lg:pr-4 lg:text-left">
                  <p className="max-w-[520px] text-[16px] leading-[1.5] text-white/80 sm:text-[18px] lg:text-[clamp(1.25rem,1.7vw,1.5rem)] lg:leading-[1.45]">
                    {p.body}
                  </p>

                  <div
                    className={`mt-3 grid w-full gap-2.5 sm:mt-4 sm:gap-3 lg:mt-6 ${
                      p.stats.length > 1 ? "grid-cols-2" : "grid-cols-1"
                    }`}
                  >
                    {p.stats.map((s) => (
                      <StatCard key={s.label} s={s} />
                    ))}
                  </div>

                  <Link
                    href="#brochure"
                    className="mt-2.5 inline-flex items-center gap-2.5 rounded-[6px] bg-accent px-5 py-2 text-[14px] sm:text-[14.5px] font-semibold text-white transition-colors hover:bg-accent-hover sm:mt-5 sm:py-3 lg:mt-6"
                  >
                    Download Brochure
                    <Download size={15} strokeWidth={2.2} aria-hidden />
                  </Link>
                </div>
              </article>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
