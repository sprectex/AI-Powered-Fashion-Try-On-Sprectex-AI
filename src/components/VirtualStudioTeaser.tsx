import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";

/** Video served from `public/assets/video.mp4` → URL `/assets/video.mp4` */
const VIDEO_SRC = "/assets/video.mp4";
/** Flat lay / product still beside the reel */
const IMAGE_SRC = "/assets/virtualstudio.png";

const introEase = [0.22, 1, 0.36, 1] as const;

const VirtualStudioTeaser: React.FC = () => {
  const [videoFailed, setVideoFailed] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReduceMotion(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  const showVideo = !reduceMotion && !videoFailed;

  return (
    <section
      className="relative w-full overflow-x-hidden bg-[#f2e8da] pb-20 pt-12 md:pb-28 md:pt-16"
      aria-labelledby="virtual-studio-teaser-heading"
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.035] mix-blend-multiply"
        style={{
          backgroundImage:
            "url(https://www.transparenttextures.com/patterns/felt.png)",
        }}
      />

      <motion.div
        className="pointer-events-none absolute right-0 top-24 select-none font-serif text-[clamp(3.5rem,12vw,10rem)] italic leading-none text-[#C5A059]/[0.07] md:top-32"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ duration: 1.4 }}
        viewport={{ once: true }}
        aria-hidden
      >
        Studio
      </motion.div>

      {/* Intro */}
      <div className="relative z-10 mx-auto mb-12 max-w-[1440px] px-5 sm:px-8 md:mb-16 md:px-12">
        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.35 }}
          variants={{
            hidden: {},
            show: {
              transition: { staggerChildren: 0.1, delayChildren: 0.05 },
            },
          }}
          className="flex flex-col gap-10 md:flex-row md:items-end md:justify-between md:gap-16 lg:gap-24"
        >
          <motion.div
            variants={{
              hidden: { opacity: 0, y: 22 },
              show: {
                opacity: 1,
                y: 0,
                transition: { duration: 0.9, ease: introEase },
              },
            }}
          >
            <div className="mb-7 flex items-center gap-4 md:mb-9">
              <div className="h-px w-16 bg-gradient-to-r from-[#C5A059] to-[#C5A059]/30 md:w-24" />
              <span className="text-[9px] font-bold uppercase tracking-[0.45em] text-black/38 md:text-[10px] md:tracking-[0.5em]">
                Lamsah Mirror
              </span>
            </div>
            <h2
              id="virtual-studio-teaser-heading"
              className="max-w-[14ch] font-serif text-[clamp(2.4rem,5.2vw,4.75rem)] leading-[1.02] tracking-[-0.02em] text-[#141414]"
            >
              Virtual Studio
              <span className="mt-1 block bg-gradient-to-r from-black/80 to-black/45 bg-clip-text font-light italic text-transparent">
                in motion.
              </span>
            </h2>
          </motion.div>

          <div className="hidden w-px shrink-0 self-stretch bg-gradient-to-b from-transparent via-[#C5A059]/35 to-transparent md:block md:min-h-[8rem]" />

          <motion.p
            variants={{
              hidden: { opacity: 0, y: 18 },
              show: {
                opacity: 1,
                y: 0,
                transition: { duration: 0.85, ease: introEase, delay: 0.08 },
              },
            }}
            className="max-w-[22rem] text-left text-[0.9375rem] font-light leading-[1.78] tracking-[0.01em] text-black/[0.48] antialiased md:max-w-[26rem] md:text-right md:text-[1.125rem] md:leading-[1.72] md:tracking-[0.015em]"
          >
            <span
              className="block text-[1.06em] font-normal italic leading-[1.62] tracking-[0.01em] text-black/[0.58] md:text-[1.08em]"
              style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
            >
              Drape, light, silhouette
            </span>
            <span
              className="mt-2.5 block text-[0.97em] font-light leading-[1.75] text-black/[0.44] md:mt-3"
              style={{ fontFamily: '"Merriweather", Georgia, serif' }}
            >
              Cloth at full frame - composed like a single reel: still, luminous,
              for the eye alone.
            </span>
          </motion.p>
        </motion.div>
      </div>

      {/* Cinematic video  -  inset “screen” with cream gutters */}
      <motion.div
        className="relative z-10"
        initial={{ opacity: 0, y: 36 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.05, ease: introEase }}
        viewport={{ once: true, amount: 0.12 }}
      >
        <div className="mx-auto max-w-[1920px] px-4 sm:px-6 md:px-10 lg:px-14 xl:px-20">
          <div className="relative overflow-hidden rounded-[3px] bg-[#080808] shadow-[0_32px_120px_-28px_rgba(0,0,0,0.55),0_0_0_1px_rgba(255,255,255,0.04)_inset] ring-1 ring-black/40">
            <div
              className="pointer-events-none absolute inset-0 z-30 rounded-[inherit] shadow-[inset_0_0_120px_rgba(0,0,0,0.35)]"
              aria-hidden
            />
            <div className="relative isolate flex min-h-[50vh] w-full flex-col bg-[#080808] md:min-h-[62vh] md:flex-row lg:min-h-[70vh] xl:min-h-[76vh]">
              {/* Flat lay — beside video on md+; compact strip above on small screens */}
              <div className="relative z-[5] flex shrink-0 items-center justify-center border-b border-white/[0.06] bg-[#0c0c0c] px-6 py-8 md:w-[min(38%,440px)] md:border-b-0 md:border-r md:py-10 md:pl-8 md:pr-5 lg:py-12 lg:pl-10 lg:pr-6">
                <img
                  src={IMAGE_SRC}
                  alt="Lilac wrap maxi dress for virtual try-on preview"
                  className="h-auto max-h-[200px] w-auto max-w-[85vw] object-contain [filter:drop-shadow(0_18px_36px_rgba(0,0,0,0.5))] sm:max-h-[240px] md:max-h-[min(420px,52vh)] md:max-w-full"
                  loading="lazy"
                  decoding="async"
                />
              </div>

              {/* Video — ~62% width on desktop (narrower than full-bleed) */}
              <div className="relative min-h-[48vh] flex-1 min-w-0 md:min-h-0">
                {showVideo ? (
                  <video
                    className="absolute inset-0 h-full w-full object-cover [transform:translateZ(0)]"
                    autoPlay
                    muted
                    loop
                    playsInline
                    preload="auto"
                    disablePictureInPicture
                    controlsList="nodownload nopictureinpicture nofullscreen noremoteplayback"
                    aria-hidden
                    onError={() => setVideoFailed(true)}
                    onContextMenu={(e) => e.preventDefault()}
                  >
                    <source src={VIDEO_SRC} type="video/mp4" />
                  </video>
                ) : (
                  <div className="absolute inset-0 bg-[#121212]" aria-hidden />
                )}

                {/* Grading — video column only */}
                <div
                  className="pointer-events-none absolute inset-0 z-10 bg-[radial-gradient(ellipse_85%_65%_at_50%_45%,transparent_0%,rgba(0,0,0,0.22)_100%)]"
                  aria-hidden
                />
                <div
                  className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-b from-black/45 via-transparent to-black/82"
                  aria-hidden
                />
                <div
                  className="pointer-events-none absolute inset-0 z-10 opacity-[0.12] mix-blend-soft-light"
                  style={{
                    backgroundImage:
                      "url(https://www.transparenttextures.com/patterns/felt.png)",
                  }}
                  aria-hidden
                />
              </div>

              <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 px-5 pb-7 pt-28 sm:px-8 sm:pb-9 md:px-10 md:pb-10 md:pt-32 lg:px-12 lg:pb-12">
                <div className="mx-auto max-w-[1920px] border-t border-white/12 bg-gradient-to-t from-black/95 via-black/50 to-transparent pt-7 md:pt-8">
                  <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between md:gap-12">
                    <p className="max-w-2xl font-serif text-base italic leading-relaxed text-white/[0.92] [text-shadow:0_2px_24px_rgba(0,0,0,0.5)] md:text-lg lg:text-xl">
                      An interlude in cloth and light - composed to elevate what
                      surrounds it.
                    </p>
                    <div className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-2 border-l border-[#C5A059]/35 pl-0 md:border-l md:pl-8">
                      <span className="text-[10px] font-semibold uppercase tracking-[0.42em] text-white/45 md:text-[11px]">
                        Atelier
                      </span>
                      <span className="h-1 w-1 rounded-full bg-[#C5A059]/60" />
                      <span className="text-[10px] font-semibold uppercase tracking-[0.42em] text-white/45 md:text-[11px]">
                        Light
                      </span>
                      <span className="h-1 w-1 rounded-full bg-[#C5A059]/60" />
                      <span className="text-[10px] font-semibold uppercase tracking-[0.42em] text-white/45 md:text-[11px]">
                        Silhouette
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mx-auto mt-8 flex max-w-[1440px] justify-center px-6 md:mt-10">
          <div className="h-px w-24 bg-gradient-to-r from-transparent via-[#C5A059]/45 to-transparent md:w-32" />
        </div>
      </motion.div>
    </section>
  );
};

export default VirtualStudioTeaser;
