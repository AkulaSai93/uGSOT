"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowLeft, ArrowRight, Play, X } from "lucide-react";
import { VideoPlayer } from "@/components/site/VideoPlayer";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * "In the Spotlight": the IIT Race episode and the other podcast
 * appearances in one block, laid out like a YouTube watch page.
 *
 * Left: the main player (16:9) with the playing episode's title and line
 * under it. It opens on "Inside The IIT Race" (Figuring Out with Raj
 * Shamani × upGrad School of Technology). Right: an "Up next" list of the
 * other episodes, each a small thumbnail with its title. The main player
 * plays IIT Race in place (YouTube's no-cookie embed); clicking a list item
 * opens that episode in the pop-up player instead.
 *
 * On desktop the list is exactly as tall as the player column and scrolls
 * inside itself; on phones and tablets the podcasts are big cards in a row
 * under the player that slides sideways (swipe or arrows). Videos and thumbnails are sot.upgrad.com's.
 */
type Episode = {
  id: string;
  title: string;
  thumb: string;
  /** the line under the main player */
  body?: string;
  /** the Figuring Out × uGSOT lockup above the title */
  lockup?: boolean;
};

const IIT_RACE: Episode = {
  id: "Zmz5gE9nJqY",
  title: "Inside The IIT Race",
  thumb: "/images/spotlight/iit-race.jpg",
  body: "The reality behind the IIT dream, what students are rarely told about placement packages, and why chasing salary numbers often creates the wrong expectations.",
  lockup: true,
};

const ep = (id: string, title: string): Episode => ({
  id,
  title,
  thumb: `/images/spotlight/${id}.jpg`,
});

const EPISODES: Episode[] = [
  IIT_RACE,
  ep("SHc4jChkKxM", "Nitin Vijay"),
  ep("62DTA1vKiQc", "Dr. GP Parmeshwara"),
  ep("VW6o8kBMMec", "MS Chouhan"),
  ep("88BOBhbr6Kk", "Sarvesh"),
  ep("yvkFaqdWhsU", "Dr Vivek Veeriah"),
  ep("JMiHXRkSS60", "GB Sir"),
  ep("f6D1HfiAJSc", "Anand Sir"),
  ep("mfreytCBQK4", "Ashu Sir"),
  ep("aJ16Pt0rGjA", "Rahul Arora"),
];

/** Figuring Out × upGrad School of Technology, in white */
function Lockup() {
  return (
    <span className="flex shrink-0 items-center gap-4">
      <Image
        src="/images/spotlight/figuring-out-white.png"
        alt="Figuring Out with Raj Shamani"
        width={411}
        height={84}
        className="h-6 w-auto"
      />
      <X aria-hidden size={16} strokeWidth={1.75} className="text-white/70" />
      <Image
        src="/images/spotlight/sot-white.png"
        alt="upGrad School of Technology"
        width={445}
        height={122}
        className="h-6 w-auto"
      />
    </span>
  );
}

export function Spotlight() {
  const root = useRef<HTMLElement>(null);
  // the main player always holds the IIT Race episode
  const current = IIT_RACE;
  const [playing, setPlaying] = useState(false);
  // a podcast from the list, playing in the pop-up player
  const [popup, setPopup] = useState<Episode | null>(null);

  // phones and tablets: the podcasts run in a sideways row with arrows
  const row = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });
  const measure = useCallback(() => {
    const el = row.current;
    if (!el) return;
    setEdge({
      start: el.scrollLeft < 8,
      end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8,
    });
  }, []);
  useEffect(() => {
    const el = row.current;
    if (!el) return;
    measure();
    el.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      el.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, [measure]);
  /** on by one card either way, to that card's exact place */
  const step = (d: number) => {
    const el = row.current;
    const card = el?.firstElementChild as HTMLElement | null;
    if (!el || !card) return;
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
    const one = card.offsetWidth + gap;
    const max = el.scrollWidth - el.clientWidth;
    const at = Math.round(el.scrollLeft / one);
    el.scrollTo({
      left: Math.min(max, Math.max(0, (at + d) * one)),
      behavior: "smooth",
    });
  };

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-sp-head] > *", {
          y: 28,
          autoAlpha: 0,
          duration: 1,
          stagger: 0.08,
          ease: "power3.out",
          scrollTrigger: { trigger: root.current, start: "top 80%" },
        });
        gsap.from("[data-sp-col]", {
          y: 40,
          autoAlpha: 0,
          duration: 1.1,
          stagger: 0.12,
          ease: "power3.out",
          scrollTrigger: { trigger: "[data-sp-grid]", start: "top 85%" },
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const upNext = EPISODES.filter((e) => e.id !== current.id);

  return (
    <section
      ref={root}
      id="spotlight"
      className="relative overflow-hidden bg-canvas py-8 lg:py-16"
    >
      <div className="container-page">
        {/* ---------- heading */}
        <div data-sp-head className="mx-auto max-w-[44rem] text-center">
          <h2 className="text-[clamp(1.75rem,3vw,2.5rem)] font-medium leading-[1.1] tracking-[-0.035em] text-white">
            In the <span className="text-accent">Spotlight</span>
          </h2>
          <p className="mx-auto mt-3 max-w-[36rem] text-balance text-[15.5px] leading-relaxed text-white/65">
            Recognised by leading institutions, featured across top media
            platforms, and trusted by industry leaders.
          </p>
        </div>

        <div
          data-sp-grid
          className="mt-8 grid grid-cols-1 gap-8 lg:mt-10 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] lg:gap-8"
        >
          {/* ---------- the main player and what's playing */}
          <div data-sp-col className="min-w-0">
            <div
              className="relative aspect-video overflow-hidden rounded-[6px] bg-[#141416] after:pointer-events-none after:absolute after:inset-0 after:z-[1] after:rounded-[inherit] after:shadow-[inset_0_0_0_1px_#2c2c2c]"
            >
              {playing ? (
                <iframe
                  key={current.id}
                  src={`https://www.youtube-nocookie.com/embed/${current.id}?autoplay=1&rel=0`}
                  title={current.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="absolute inset-0 size-full"
                />
              ) : (
                <button
                  type="button"
                  onClick={() => setPlaying(true)}
                  aria-label={`Play: ${current.title}`}
                  className="group absolute inset-0 block outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
                >
                  <Image
                    src={current.thumb}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 60vw, 100vw"
                    className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                  />
                  <span
                    aria-hidden
                    className="absolute inset-0 grid place-items-center"
                  >
                    <span className="grid size-12 place-items-center rounded-[4px] bg-accent text-white shadow-[0_8px_24px_-8px_rgba(0,0,0,0.6)] transition-transform duration-500 group-hover:scale-110 sm:size-14">
                      <Play
                        size={20}
                        fill="currentColor"
                        strokeWidth={0}
                        className="translate-x-[2px]"
                      />
                    </span>
                  </span>
                </button>
              )}
            </div>

            <div className="mt-5">
              {current.lockup && <Lockup />}
              <h3
                className={`${current.lockup ? "mt-4" : ""} text-[clamp(1.35rem,2vw,1.75rem)] font-medium leading-[1.15] tracking-[-0.025em] text-white`}
              >
                {current.title}
              </h3>
              <p className="mt-2 max-w-[640px] text-[15px] leading-relaxed text-white/65">
                {current.body ?? "Podcast · upGrad School of Technology"}
              </p>
            </div>
          </div>

          {/* ---------- up next: as tall as the player column on desktop */}
          <div data-sp-col className="min-w-0 lg:relative">
            <div className="flex flex-col lg:absolute lg:inset-0">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <p className="text-[15px] font-medium text-white">Up next</p>
                {/* phones and tablets: arrows for the sideways row */}
                <div className="flex gap-2.5 lg:hidden">
                  {[
                    { d: -1, label: "Previous podcast", Icon: ArrowLeft, off: edge.start },
                    { d: 1, label: "Next podcast", Icon: ArrowRight, off: edge.end },
                  ].map(({ d, label, Icon, off }) => (
                    <button
                      key={d}
                      type="button"
                      aria-label={label}
                      disabled={off}
                      onClick={() => step(d)}
                      className="grid size-11 place-items-center rounded-[4px] border border-white/15 text-white transition-colors hover:border-white hover:bg-white hover:text-[#0b0d12] disabled:pointer-events-none disabled:opacity-35"
                    >
                      <Icon size={18} strokeWidth={2} aria-hidden />
                    </button>
                  ))}
                </div>
              </div>

              {/* phones and tablets: big cards in a row that slides sideways
                  (swipe or the arrows), running off the right edge */}
              <ul
                ref={row}
                className="-mr-5 mt-5 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-1 pr-5 [scrollbar-width:none] lg:hidden [&::-webkit-scrollbar]:hidden"
              >
                {upNext.map((e) => (
                  <li key={e.id} className="w-[min(82vw,520px)] shrink-0 snap-start">
                    <button
                      type="button"
                      onClick={() => setPopup(e)}
                      aria-label={`Play: ${e.title}`}
                      className="group block w-full text-left outline-none"
                    >
                      <span className="relative block aspect-video overflow-hidden rounded-[4px] bg-[#141416] after:pointer-events-none after:absolute after:inset-0 after:z-[1] after:rounded-[inherit] after:shadow-[inset_0_0_0_1px_#2c2c2c] group-focus-visible:ring-2 group-focus-visible:ring-accent">
                        <Image
                          src={e.thumb}
                          alt=""
                          fill
                          sizes="(min-width: 640px) 520px, 82vw"
                          className="object-cover"
                        />
                        <span
                          aria-hidden
                          className="absolute left-1/2 top-1/2 grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-[4px] bg-accent text-white shadow-[0_8px_20px_-8px_rgba(0,0,0,0.6)]"
                        >
                          <Play
                            size={20}
                            fill="currentColor"
                            strokeWidth={0}
                            className="translate-x-[1px]"
                          />
                        </span>
                      </span>
                      <span className="mt-3 flex items-baseline justify-between gap-3">
                        <span className="truncate text-[16px] font-medium text-white">
                          {e.title}
                        </span>
                        <span className="shrink-0 text-[13px] text-white/50">
                          Podcast
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>

              {/* desktop: the list, scrolling inside the column */}
              <ul
                data-lenis-prevent
                className="-mr-2 mt-3 flex flex-col max-lg:hidden gap-1 pr-2 lg:min-h-0 lg:flex-1 lg:overflow-y-auto [scrollbar-color:rgba(255,255,255,0.2)_transparent] [scrollbar-width:thin]"
              >
                {upNext.map((e) => (
                  <li key={e.id}>
                    <button
                      type="button"
                      onClick={() => setPopup(e)}
                      aria-label={`Play: ${e.title}`}
                      className="group flex w-full items-center gap-3.5 rounded-[6px] p-1.5 text-left outline-none transition-colors hover:bg-white/[0.06] focus-visible:ring-2 focus-visible:ring-accent"
                    >
                      <span className="relative aspect-video w-[148px] shrink-0 overflow-hidden rounded-[4px] bg-[#141416] after:pointer-events-none after:absolute after:inset-0 after:z-[1] after:rounded-[inherit] after:shadow-[inset_0_0_0_1px_#2c2c2c] sm:w-[168px]">
                        <Image
                          src={e.thumb}
                          alt=""
                          fill
                          sizes="168px"
                          className="object-cover transition-transform duration-500 group-hover:scale-[1.05]"
                        />
                        <span
                          aria-hidden
                          className="absolute inset-0 grid place-items-center bg-black/0 transition-colors group-hover:bg-black/30"
                        >
                          <span className="grid size-8 place-items-center rounded-[4px] bg-accent text-white opacity-0 transition-opacity group-hover:opacity-100">
                            <Play
                              size={13}
                              fill="currentColor"
                              strokeWidth={0}
                              className="translate-x-[1px]"
                            />
                          </span>
                        </span>
                      </span>
                      <span className="min-w-0">
                        <span className="line-clamp-2 text-[15px] font-medium leading-snug text-white">
                          {e.title}
                        </span>
                        <span className="mt-1 block text-[13px] text-white/50">
                          Podcast
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {popup && (
        <VideoPlayer
          video={{ id: popup.id, name: popup.title, thumb: popup.thumb }}
          onClose={() => setPopup(null)}
        />
      )}
    </section>
  );
}
