import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

/** Homepage reel — `public/assets/homepagevideo.mp4` */
const VIDEO_SRC = "/assets/homepagevideo.mp4";

const introEase = [0.22, 1, 0.36, 1] as const;

const VirtualStudioTeaser: React.FC = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoFailed, setVideoFailed] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReduceMotion(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    if (reduceMotion || videoFailed) return;
    const el = videoRef.current;
    if (!el) return;

    el.load();
    const tryPlay = () => {
      void el.play().catch(() => undefined);
    };

    tryPlay();
    el.addEventListener("canplay", tryPlay);
    el.addEventListener("loadeddata", tryPlay);
    return () => {
      el.removeEventListener("canplay", tryPlay);
      el.removeEventListener("loadeddata", tryPlay);
    };
  }, [reduceMotion, videoFailed]);

  const showVideo = !reduceMotion && !videoFailed;

  return (
    <section
      className="relative w-full overflow-x-hidden bg-[#f2e8da] py-16 md:py-28"
      aria-labelledby="virtual-studio-teaser-heading"
    >
      {/* Soft ambient wash */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.04] mix-blend-multiply"
        style={{
          backgroundImage:
            "url(https://www.transparenttextures.com/patterns/felt.png)",
        }}
        aria-hidden
      />
      <div
        className="pointer-events-none absolute left-1/2 top-0 h-[50%] w-[80%] -translate-x-1/2 bg-[radial-gradient(ellipse_at_center,rgba(197,160,89,0.12),transparent_70%)]"
        aria-hidden
      />

      {/* Oversized watermark */}
      <motion.p
        className="pointer-events-none absolute left-1/2 top-[8%] z-0 -translate-x-1/2 select-none whitespace-nowrap font-serif text-[clamp(4rem,18vw,14rem)] font-light italic leading-none tracking-tighter text-[#C5A059]/[0.06]"
        initial={{ opacity: 0, letterSpacing: "0.2em" }}
        whileInView={{ opacity: 1, letterSpacing: "-0.04em" }}
        transition={{ duration: 1.6, ease: introEase }}
        viewport={{ once: true }}
        aria-hidden
      >
        LAMSAH
      </motion.p>

      <div className="relative z-10 mx-auto max-w-[1440px] px-5 sm:px-8 md:px-12">
        {/* Intro copy */}
        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.4 }}
          variants={{
            hidden: {},
            show: { transition: { staggerChildren: 0.12 } },
          }}
          className="mb-10 flex flex-col items-center text-center md:mb-14"
        >
          <motion.div
            variants={{
              hidden: { opacity: 0, y: 16 },
              show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: introEase } },
            }}
            className="mb-5 flex items-center gap-4"
          >
            <span className="h-px w-10 bg-gradient-to-r from-transparent to-[#C5A059]/70 md:w-14" />
            <span className="text-[9px] font-bold uppercase tracking-[0.5em] text-black/40 md:text-[10px]">
              Exclusive Reel
            </span>
            <span className="h-px w-10 bg-gradient-to-l from-transparent to-[#C5A059]/70 md:w-14" />
          </motion.div>

          <motion.h2
            id="virtual-studio-teaser-heading"
            variants={{
              hidden: { opacity: 0, y: 24 },
              show: { opacity: 1, y: 0, transition: { duration: 0.95, ease: introEase } },
            }}
            className="font-serif text-[clamp(2.25rem,5.5vw,4.5rem)] leading-[1.05] tracking-[-0.03em] text-[#141414]"
          >
            Virtual Studio
            <span className="mt-1 block font-light italic text-black/55">in motion.</span>
          </motion.h2>

          <motion.p
            variants={{
              hidden: { opacity: 0, y: 16 },
              show: {
                opacity: 1,
                y: 0,
                transition: { duration: 0.85, ease: introEase, delay: 0.05 },
              },
            }}
            className="mt-5 max-w-md text-[0.9375rem] font-light leading-relaxed text-black/45 md:mt-6 md:text-base"
          >
            A quiet cut of cloth, light, and silhouette — composed for the eye alone.
          </motion.p>
        </motion.div>

        {/* Cinematic frame */}
        <motion.div
          initial={{ opacity: 0, y: 48, scale: 0.985 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 1.15, ease: introEase }}
          viewport={{ once: true, amount: 0.15 }}
          className="relative"
        >
          {/* Gold outer rim */}
          <div className="relative rounded-[2px] bg-gradient-to-br from-[#e8d5a3] via-[#C5A059] to-[#8a7340] p-[1px] shadow-[0_40px_100px_-30px_rgba(0,0,0,0.45)]">
            <div className="relative overflow-hidden rounded-[1px] bg-[#050505]">
              {/* Corner ornaments */}
              <span
                className="pointer-events-none absolute left-3 top-3 z-30 h-8 w-8 border-l border-t border-[#C5A059]/50 md:left-5 md:top-5 md:h-10 md:w-10"
                aria-hidden
              />
              <span
                className="pointer-events-none absolute right-3 top-3 z-30 h-8 w-8 border-r border-t border-[#C5A059]/50 md:right-5 md:top-5 md:h-10 md:w-10"
                aria-hidden
              />
              <span
                className="pointer-events-none absolute bottom-3 left-3 z-30 h-8 w-8 border-b border-l border-[#C5A059]/50 md:bottom-5 md:left-5 md:h-10 md:w-10"
                aria-hidden
              />
              <span
                className="pointer-events-none absolute bottom-3 right-3 z-30 h-8 w-8 border-b border-r border-[#C5A059]/50 md:bottom-5 md:right-5 md:h-10 md:w-10"
                aria-hidden
              />

              {/* Top badge */}
              <div className="pointer-events-none absolute left-1/2 top-5 z-30 -translate-x-1/2 md:top-7">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/35 px-4 py-1.5 backdrop-blur-md">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#C5A059]" />
                  <span className="text-[9px] font-semibold uppercase tracking-[0.35em] text-white/80">
                    Now Playing
                  </span>
                </span>
              </div>

              <div className="relative aspect-[16/10] min-h-[44vh] w-full sm:aspect-[16/9] md:min-h-[56vh] lg:min-h-[62vh]">
                {showVideo ? (
                  <motion.video
                    ref={videoRef}
                    key={VIDEO_SRC}
                    className="absolute inset-0 z-0 h-full w-full object-cover object-center"
                    autoPlay
                    muted
                    loop
                    playsInline
                    preload="auto"
                    disablePictureInPicture
                    controlsList="nodownload nopictureinpicture nofullscreen noremoteplayback"
                    aria-label="Lamsah Mirror homepage fashion reel"
                    onError={() => setVideoFailed(true)}
                    onContextMenu={(e) => e.preventDefault()}
                    initial={reduceMotion ? false : { scale: 1.06 }}
                    whileInView={reduceMotion ? undefined : { scale: 1 }}
                    transition={{ duration: 8, ease: "linear" }}
                    viewport={{ once: true }}
                  >
                    <source src={VIDEO_SRC} type="video/mp4" />
                  </motion.video>
                ) : (
                  <div
                    className="absolute inset-0 z-0 bg-gradient-to-br from-[#1c1814] via-[#0e0e0e] to-[#050505]"
                    aria-hidden
                  />
                )}

                {/* Premium grade overlays — keep video visible */}
                <div
                  className="pointer-events-none absolute inset-0 z-10 bg-[radial-gradient(ellipse_85%_70%_at_50%_45%,transparent_35%,rgba(0,0,0,0.35)_100%)]"
                  aria-hidden
                />
                <div
                  className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-black/80 via-black/15 to-black/40"
                  aria-hidden
                />
                <div
                  className="pointer-events-none absolute inset-0 z-10 opacity-[0.07] mix-blend-overlay"
                  style={{
                    backgroundImage:
                      "url(https://www.transparenttextures.com/patterns/stardust.png)",
                  }}
                  aria-hidden
                />

                {/* Bottom editorial bar */}
                <div className="absolute inset-x-0 bottom-0 z-20 px-5 pb-6 pt-24 sm:px-8 sm:pb-8 md:px-10 md:pb-10 lg:px-12 lg:pb-12">
                  <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between md:gap-10">
                    <div className="max-w-lg">
                      <p className="mb-2 text-[9px] font-bold uppercase tracking-[0.4em] text-[#C5A059]/90">
                        Atelier Collection
                      </p>
                      <p className="font-serif text-lg italic leading-snug text-white/[0.95] [text-shadow:0_2px_28px_rgba(0,0,0,0.55)] md:text-xl lg:text-2xl">
                        Cloth, light, and quiet luxury —
                        <span className="font-light not-italic text-white/70"> framed for you.</span>
                      </p>
                    </div>

                    <div className="pointer-events-auto flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-6">
                      <div className="hidden items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.28em] text-white/40 sm:flex">
                        <span>SS26</span>
                        <span className="h-px w-8 bg-white/20" />
                        <span>Lamsah</span>
                      </div>
                      <Link
                        to="/virtual-studio"
                        className="group inline-flex items-center gap-3 bg-[#C5A059] px-7 py-3.5 text-[10px] font-bold uppercase tracking-[0.28em] text-[#141414] shadow-[0_12px_40px_-12px_rgba(197,160,89,0.7)] transition duration-500 hover:bg-[#d4b56a] hover:shadow-[0_16px_48px_-10px_rgba(197,160,89,0.85)]"
                      >
                        Enter Studio
                        <ArrowRight
                          size={14}
                          strokeWidth={2.25}
                          className="transition-transform duration-400 group-hover:translate-x-1"
                          aria-hidden
                        />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Caption under frame */}
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ delay: 0.4, duration: 1 }}
            viewport={{ once: true }}
            className="mt-8 flex items-center justify-center gap-4 md:mt-10"
          >
            <span className="h-px w-12 bg-gradient-to-r from-transparent to-[#C5A059]/40" />
            <p className="text-[9px] font-bold uppercase tracking-[0.45em] text-black/30">
              Experience the look
            </p>
            <span className="h-px w-12 bg-gradient-to-l from-transparent to-[#C5A059]/40" />
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default VirtualStudioTeaser;
