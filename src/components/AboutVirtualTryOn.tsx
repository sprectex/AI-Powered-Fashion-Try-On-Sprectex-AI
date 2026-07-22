import { useState, useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

const AboutVirtualTryOn = () => {
  const [sliderPosition, setSliderPosition] = useState(50);
  const containerRef = useRef(null);
  const sliderRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });

  const textY = useTransform(scrollYProgress, [0, 1], [0, -80]);

  const handleMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!sliderRef.current) return;
    const rect = sliderRef.current.getBoundingClientRect();
    const x = "touches" in e ? (e as React.TouchEvent).touches[0].clientX : (e as React.MouseEvent).clientX;
    const position = ((x - rect.left) / rect.width) * 100;
    setSliderPosition(Math.max(0, Math.min(100, position)));
  };

  return (
    <section
      ref={containerRef}
      className="relative flex min-h-screen w-full items-center overflow-hidden border-t border-white/[0.06] py-16 md:py-24"
      style={{ backgroundColor: "var(--bg-secondary)" }}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          background:
            "radial-gradient(ellipse at 20% 30%, rgba(197,160,89,0.12), transparent 50%), radial-gradient(ellipse at 80% 70%, rgba(197,160,89,0.06), transparent 45%)",
        }}
        aria-hidden
      />

      <motion.div
        style={{ y: textY }}
        className="pointer-events-none absolute right-2 top-10 max-w-[100vw] overflow-hidden pr-2 text-right text-[clamp(3rem,14vw,12rem)] font-sans font-semibold tracking-tighter text-white/[0.04] select-none md:right-10 md:top-20"
      >
        AI MIRROR
      </motion.div>

      <div className="relative z-10 mx-auto grid w-full min-w-0 max-w-[1440px] grid-cols-1 items-center gap-10 px-4 sm:px-6 md:gap-12 md:px-12 lg:grid-cols-12 lg:gap-16 lg:px-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
          viewport={{ once: true }}
          className="order-1 lg:col-span-5"
        >
          <div className="mb-6 flex items-center gap-4 md:mb-10">
            <div className="h-px w-8 bg-gold md:w-12" />
            <span className="text-[9px] font-bold uppercase tracking-[0.3em] text-gold md:text-[10px] md:tracking-[0.4em]">
              Innovation Lab
            </span>
          </div>

          <h2 className="mb-8 font-sans text-[clamp(2.5rem,9vw,5rem)] leading-[0.9] tracking-tighter text-zinc-100 md:mb-12 md:text-7xl lg:text-8xl">
            Perfect <br />
            <span className="font-light text-gold">Simulation.</span>
          </h2>

          <div className="space-y-8 md:space-y-12">
            <p className="max-w-sm text-base font-light leading-relaxed text-zinc-400 md:text-xl">
              Our proprietary engine calculates fabric weight and weave density to show you how a garment truly fits.
            </p>

            <div className="grid grid-cols-1 gap-6 border-t border-white/10 pt-8 md:gap-8 md:pt-10">
              <div className="flex items-end justify-between">
                <div>
                  <h4 className="mb-1 text-[10px] font-bold uppercase tracking-widest text-zinc-100 md:text-xs">
                    Drape Dynamics
                  </h4>
                  <p className="text-[11px] text-zinc-500 md:text-[13px]">Silk, Satin & Heavy Cottons</p>
                </div>
                <span className="font-sans text-xl text-gold md:text-2xl">01</span>
              </div>

              <div className="flex items-end justify-between">
                <div>
                  <h4 className="mb-1 text-[10px] font-bold uppercase tracking-widest text-zinc-100 md:text-xs">
                    Body Mapping
                  </h4>
                  <p className="text-[11px] text-zinc-500 md:text-[13px]">Anatomical Accuracy</p>
                </div>
                <span className="font-sans text-xl text-gold md:text-2xl">02</span>
              </div>
            </div>
          </div>
        </motion.div>

        <div className="relative order-2 group lg:col-span-7">
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1 }}
            viewport={{ once: true }}
            ref={sliderRef}
            className="relative aspect-[4/5] w-full cursor-ew-resize overflow-hidden border border-white/10 bg-obsidian-card select-none md:aspect-[16/11]"
            onMouseMove={handleMove}
            onTouchMove={handleMove}
          >
            <img
              src="/assets/before.png"
              alt="Before try-on"
              className="absolute inset-0 h-full w-full object-cover"
              draggable={false}
            />
            <div
              className="absolute inset-0 overflow-hidden"
              style={{ clipPath: `inset(0 ${100 - sliderPosition}% 0 0)` }}
            >
              <img
                src="/assets/after.png"
                alt="After try-on"
                className="absolute inset-0 h-full w-full object-cover"
                draggable={false}
              />
            </div>

            <div
              className="absolute top-0 bottom-0 z-20 flex items-center justify-center pointer-events-none"
              style={{ left: `${sliderPosition}%`, transform: "translateX(-50%)" }}
            >
              <div className="h-full w-px bg-gold/80" />
              <div className="absolute flex h-12 w-12 items-center justify-center rounded-full border border-gold/40 bg-black/50 shadow-xl backdrop-blur-md md:h-16 md:w-16">
                <div className="flex gap-1">
                  <div className="h-1 w-1 rounded-full bg-gold" />
                  <div className="h-1 w-1 rounded-full bg-gold" />
                </div>
              </div>
            </div>
          </motion.div>

          <div className="mt-6 flex items-center justify-between text-[8px] font-bold tracking-[0.2em] text-zinc-500 opacity-80 md:mt-8 md:text-[10px]">
            <span>BEFORE</span>
            <span className="text-gold">DRAG TO COMPARE</span>
            <span>AFTER</span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutVirtualTryOn;
