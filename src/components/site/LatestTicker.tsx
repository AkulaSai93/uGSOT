/** the school's news, each line from the site's own content (the ICPC
 *  slides, the announcement strip, the testimonials and the campus pages) */
const LATEST = [
  "First batch qualifies for 2 ICPC Asia Regionals: Amritapuri and Kanpur",
  "Ignite AI Buildathon: a free AI hackathon for Classes 9–12, ₹20 lakh prize pool",
  "Applications open for the 2027 intake, deadline 9th Jan",
  "Founding batch 2026–30 kicks off on campus",
  "Vishwa Mohan on Figuring Out with Raj Shamani: Inside The IIT Race",
  "B.Tech CSE (AI) now at Ajeenkya DY Patil University, Pune",
  "Up to 100% scholarships through uGNET",
];

/**
 * "Latest at uGSOT": a ticker pinned under the red announcement strip on
 * every page (its height is --ticker-h, part of --top-h). A plain tag with a
 * pulsing red dot, then the lines running right to left, forever; paused on
 * hover, still under reduced motion. The Navbar renders it.
 */
export function LatestTicker() {
  return (
    <div className="fixed inset-x-0 top-[calc(var(--strip-h)-var(--strip-off))] z-30 flex transition-[top] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] h-[var(--ticker-h)] items-center border-b border-white/10 bg-[#0b0b0c]">
      <span className="flex h-full shrink-0 items-center gap-2 border-r border-white/10 px-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-white sm:px-4 sm:text-[11px]">
        <span aria-hidden className="relative flex size-1.5">
          <span className="absolute inset-0 animate-ping rounded-full bg-accent/70" />
          <span className="relative size-1.5 rounded-full bg-accent" />
        </span>
        {/* the label is set in capitals, but the name keeps its small u */}
        <span>
          Latest at <span className="normal-case">u</span>GSOT
        </span>
      </span>
      <div className="marquee-mask min-w-0 flex-1">
        <ul
          className="marquee-track"
          style={{ animationDuration: "60s" }}
          aria-label="Latest at uGSOT"
        >
          {[0, 1].map((copy) => (
            <li
              key={copy}
              aria-hidden={copy === 1 || undefined}
              className="flex shrink-0 items-center"
            >
              {LATEST.map((line) => (
                <span
                  key={line}
                  className="flex items-center whitespace-nowrap text-[12.5px] font-medium text-white/85 sm:text-[14px]"
                >
                  <span className="px-4 sm:px-6">{line}</span>
                  <span aria-hidden className="size-1 rotate-45 bg-accent" />
                </span>
              ))}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
