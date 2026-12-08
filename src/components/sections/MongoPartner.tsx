import Image from "next/image";
import { X } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";

/**
 * The MongoDB collaboration, after "Supported by upGrad's robust alumni
 * network", laid out as a partnership announcement: a full-width band on the page's near-black;
 * the heading centred on one line ("Academic
 * Collaboration with MongoDB", "with MongoDB" in the site's red) and a
 * short line; then the two partners' logos, a × between, above a glowing red handshake rising from a
 * floor of light (public/images/partners/handshake-red.jpg: made with Figma
 * AI, cropped to the hands and recoloured from green to the site's red).
 * On phones the tiles sit closer and the handshake stays at the foot.
 *
 * The copy only says what the school has stated: that it has partnered with
 * MongoDB. The MongoDB logo is the official one (Wikimedia Commons,
 * MongoDB_Logo.svg), with its lettering white as on a dark ground.
 */
export function MongoPartner() {
  return (
    <section
      id="mongodb"
      aria-labelledby="mongodb-title"
      className="relative isolate overflow-hidden bg-[#0b0b0c]"
    >
      {/* the handshake and its floor of light, anchored at the foot (the
          image is cropped to them; much wider than the screen on phones,
          so the hands stay large there). Its
          black ground screens away into the page's, and an overlay fades
          its foot and sides out, so the light ends softly */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 flex justify-center mix-blend-screen"
      >
        <Image
          src="/images/partners/handshake-red.jpg"
          alt=""
          width={1536}
          height={415}
          sizes="(min-width: 640px) 1280px, 360vw"
          className="h-auto w-full max-w-[1280px] max-sm:w-[360%] max-sm:max-w-none"
        />
      </div>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[22%] bg-[linear-gradient(180deg,rgba(11,11,12,0)_0%,rgba(11,11,12,0.55)_55%,#0b0b0c_100%)] sm:h-[45%]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(90deg,#0b0b0c_0%,rgba(11,11,12,0)_22%,rgba(11,11,12,0)_78%,#0b0b0c_100%)]"
      />

      <Reveal className="container-page flex flex-col items-center pb-[205px] pt-10 text-center sm:pb-[min(26vw,330px)] lg:pt-14">
        <h2
          id="mongodb-title"
          data-reveal-item
          className="text-[clamp(1.75rem,3vw,2.5rem)] font-semibold leading-[1.1] tracking-[-0.03em] text-white"
        >
          Academic Collaboration{" "}
          <span className="text-accent">with MongoDB</span>
        </h2>
        <p
          data-reveal-item
          className="mx-auto mt-4 max-w-[36rem] text-[15px] leading-relaxed text-white/65 lg:text-[16px]"
        >
          upGrad School of Technology has partnered with MongoDB, the developer
          data platform behind many of today&rsquo;s modern applications.
        </p>

        {/* the two partners, as tiles, a cross between */}
        <div
          data-reveal-item
          className="mt-10 flex items-center justify-center gap-2 sm:gap-8 lg:mt-8 lg:gap-10"
        >
          <Partner>
            <Image
              src="/images/logo-sot-white.png"
              alt="upGrad School of Technology"
              width={467}
              height={144}
              className="h-[44px] w-auto sm:h-[60px]"
            />
          </Partner>
          <X
            aria-hidden
            size={28}
            strokeWidth={2.5}
            className="size-5 shrink-0 self-center text-white sm:size-7"
          />
          <Partner>
            <Image
              src="/images/partners/mongodb-on-dark.svg"
              alt="MongoDB"
              width={1113}
              height={300}
              // an SVG: served as is (the image optimiser skips SVGs)
              unoptimized
              className="h-[37px] w-auto sm:h-[52px]"
            />
          </Partner>
        </div>
      </Reveal>
    </section>
  );
}

/** a partner's logo, on its own: each in its official version for a dark
 *  ground (upGrad with its white wordmark, MongoDB with white lettering and
 *  its green leaf) */
function Partner({ children }: { children: React.ReactNode }) {
  return <div className="flex items-center justify-center">{children}</div>;
}
