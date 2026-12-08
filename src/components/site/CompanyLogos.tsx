import Image from "next/image";

/**
 * Company marks lifted from the uGSOT Catalyst page
 * (public/images/logos/*.png — intrinsic height 177px for all six).
 *
 * Colour handling is per-logo, decided by how much of each mark is dark enough
 * to vanish against the darkened video (share of opaque pixels below luma 90):
 *
 *   Google 0.3%, Flipkart 0.9%    -> keep brand colour as-is
 *   Accenture 99.5%, Goldman 100% -> `invert` to a white silhouette
 *
 * Groww and Haptik are mixed: a bright coloured icon next to a dark wordmark.
 * Inverting the whole mark turned Groww's teal circle into a white blob, so
 * each has a prebuilt `-onDark.png` where only the wordmark is painted white
 * and the icon keeps its brand colour. See scripts note in the repo history:
 * Groww split on colour (neutral dark -> white), Haptik split at x=138, the
 * gap between its icon and wordmark.
 *
 * The row scrolls right-to-left forever: the track renders the list twice and
 * shifts by -50%, so the loop has no seam. Under it, a second row of the
 * mentors' companies (MENTOR_LOGOS) runs left-to-right. Both pause on hover
 * and hold still under prefers-reduced-motion.
 */
const LOGOS = [
  {
    name: "Google",
    file: "Google.png",
    lightFile: "Google.png",
    w: 486,
    invert: false,
  },
  {
    name: "Goldman Sachs",
    file: "GoldmanSachs.png",
    lightFile: "GoldmanSachs.png",
    w: 382,
    invert: true,
  },
  {
    name: "Flipkart",
    file: "Flipkart.png",
    lightFile: "Flipkart.png",
    w: 583,
    invert: false,
  },
  {
    name: "Accenture",
    file: "Accenture.png",
    lightFile: "Accenture.png",
    w: 623,
    invert: true,
  },
  {
    name: "Groww",
    file: "Groww-onDark.png",
    lightFile: "Groww.png",
    w: 547,
    invert: false,
  },
  {
    name: "Haptik",
    file: "Haptik-onDark.png",
    lightFile: "Haptik.png",
    w: 402,
    invert: false,
  },
] as const;

/** The mentors' companies (as on the mentor cards), for the second row,
 *  running the other way. public/images/logos/mentors holds each mark
 *  recoloured for a dark backdrop: its dark and grey parts painted white,
 *  its brand colours kept; trimmed to the mark. `w`×`h` is the file's size;
 *  `scale` evens out their visual weight (a wide wordmark sits smaller, a
 *  square badge larger). */
const MENTOR_LOGOS = [
  { name: "Microsoft", file: "microsoft", w: 711, h: 153, scale: 0.85 },
  { name: "LinkedIn", file: "linkedin", w: 593, h: 146, scale: 0.85 },
  { name: "Walmart", file: "walmart", w: 662, h: 161, scale: 0.85 },
  { name: "PayPal", file: "paypal", w: 608, h: 150, scale: 0.85 },
  { name: "Oracle", file: "oracle", w: 979, h: 139, scale: 0.6 },
  { name: "Salesforce", file: "salesforce", w: 249, h: 175, scale: 1.15 },
  { name: "VMware", file: "vmware", w: 511, h: 80, scale: 0.7 },
  { name: "Cisco", file: "cisco", w: 165, h: 87, scale: 0.95 },
  { name: "Barclays", file: "barclays", w: 488, h: 84, scale: 0.7 },
  { name: "Hotstar", file: "hotstar", w: 299, h: 100, scale: 0.95 },
  { name: "PhysicsWallah", file: "pw", w: 99, h: 100, scale: 1.1 },
  { name: "iNeuron", file: "ineuron", w: 354, h: 90, scale: 0.85 },
] as const;

/** "dark" = marks recoloured for a dark backdrop; "light" = original artwork. */
type Tone = "dark" | "light";

const INTRINSIC_H = 177;
const RENDER_H = 34;

function LogoRow({
  duplicate = false,
  tone,
  compact,
  markHeight,
}: {
  duplicate?: boolean;
  tone: Tone;
  compact: boolean;
  markHeight?: number;
}) {
  return (
    <ul
      className={`flex shrink-0 items-center ${compact ? "gap-x-8 pr-8" : "gap-x-10 pr-10"}`}
      aria-hidden={duplicate || undefined}
    >
      {LOGOS.map((logo) => (
        <li key={logo.name}>
          <Image
            src={`/images/logos/${tone === "light" ? logo.lightFile : logo.file}`}
            alt={duplicate ? "" : logo.name}
            width={Math.round((logo.w / INTRINSIC_H) * RENDER_H)}
            height={RENDER_H}
            style={markHeight ? { height: markHeight } : undefined}
            className={`w-auto max-w-none ${compact ? "h-[22px]" : "h-[34px]"} ${
              tone === "dark" && logo.invert ? "brightness-0 invert" : ""
            }`}
          />
        </li>
      ))}
    </ul>
  );
}

/** one set of the mentors' marks, each at its balanced height */
function MentorRow({
  duplicate = false,
  height,
}: {
  duplicate?: boolean;
  height: number;
}) {
  return (
    <ul
      className="flex shrink-0 items-center gap-x-8 pr-8"
      aria-hidden={duplicate || undefined}
    >
      {MENTOR_LOGOS.map((logo) => {
        const h = Math.round(height * logo.scale);
        return (
          <li key={logo.name}>
            <Image
              src={`/images/logos/mentors/${logo.file}.png`}
              alt={duplicate ? "" : logo.name}
              width={Math.round((logo.w / logo.h) * h)}
              height={h}
              style={{ height: h }}
              className="w-auto max-w-none"
            />
          </li>
        );
      })}
    </ul>
  );
}

export function CompanyLogos({
  className = "",
  tone = "dark",
  compact = false,
  markHeight,
  trackWidth,
  repeat = 1,
}: {
  className?: string;
  tone?: Tone;
  /** the running row's width on desktop, in place of the default (a class) */
  trackWidth?: string;
  /** Smaller marks and a left-aligned label, for sitting under hero copy. */
  compact?: boolean;
  /** the marks' height in px, in place of the size `compact` gives them */
  markHeight?: number;
  /** logo sets in each half of the loop: raise it when the row runs wider
   *  than one set, or a blank gap scrolls in before the loop restarts. The
   *  duration grows with it, so the marks keep the same speed. */
  repeat?: number;
}) {
  const half = Array.from({ length: repeat });
  return (
    <div className={`min-w-0 ${className}`}>
      <p
        className={`text-balance font-medium ${tone === "light" ? "text-muted" : "text-white/75"} ${
          compact ? "text-[13px]" : "text-[17px] lg:text-right"
        }`}
      >
        Built and endorsed by people previously associated with
      </p>

      <div
        className={`marquee-mask w-full ${compact ? "mt-3" : "mt-4"} ${trackWidth ?? (compact ? "lg:w-[400px]" : "lg:w-[480px]")}`}
      >
        <div
          className="marquee-track"
          style={repeat > 1 ? { animationDuration: `${18 * repeat}s` } : undefined}
        >
          {[0, 1].flatMap((copy) =>
            half.map((_, i) => (
              <LogoRow
                key={`${copy}-${i}`}
                tone={tone}
                compact={compact}
                markHeight={markHeight}
                duplicate={copy > 0 || i > 0}
              />
            )),
          )}
        </div>
      </div>

      {/* the mentors' companies, a second row running the other way */}
      <div
        className={`marquee-mask mt-3 w-full ${trackWidth ?? (compact ? "lg:w-[400px]" : "lg:w-[480px]")}`}
      >
        <div
          className="marquee-track"
          style={{ animationDirection: "reverse", animationDuration: "40s" }}
        >
          {[0, 1].map((copy) => (
            <MentorRow
              key={copy}
              duplicate={copy > 0}
              height={Math.round((markHeight ?? (compact ? 22 : 34)) * 0.9)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
