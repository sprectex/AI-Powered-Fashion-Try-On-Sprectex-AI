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
      className="relative w-full min-h-screen flex items-center py-16 md:py-24 overflow-hidden"
      style={{ backgroundColor: "#f2e8da" }} 
    >
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none mix-blend-multiply bg-[url('https://www.transparenttextures.com/patterns/felt.png')]" />

      {/* Background Text */}
      <motion.div 
        style={{ y: textY }}
        className="absolute top-10 md:top-20 right-2 md:right-10 text-[clamp(3rem,14vw,12rem)] font-serif italic text-black/[0.03] select-none pointer-events-none max-w-[100vw] overflow-hidden text-right pr-2"
      >
        LAMSAH MIRROR
      </motion.div>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 md:px-12 lg:px-20 grid grid-cols-1 lg:grid-cols-12 gap-10 sm:gap-12 lg:gap-16 items-center relative z-10 w-full min-w-0">
        
        {/* 1. DATA CONTENT (Appears first on Mobile) */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
          viewport={{ once: true }}
          className="lg:col-span-5 order-1" 
        >
          <div className="flex items-center gap-4 mb-6 md:mb-10">
            <div className="w-8 md:w-12 h-[1px] bg-black" />
            <span className="text-black text-[9px] md:text-[10px] font-bold uppercase tracking-[0.3em] md:tracking-[0.4em]">
              Innovation Lab
            </span>
          </div>

          <h2 className="text-[clamp(2.5rem,9vw,5rem)] md:text-7xl lg:text-8xl font-serif text-black leading-[0.9] mb-8 md:mb-12 tracking-tighter">
            Perfect <br /> 
            <span className="italic font-light">Simulation.</span>
          </h2>

          <div className="space-y-8 md:space-y-12">
            <p className="text-black/70 text-base md:text-xl font-light leading-relaxed max-w-sm">
              Our proprietary engine calculates fabric weight and weave density to show you how a garment truly fits.
            </p>

            <div className="grid grid-cols-1 gap-6 md:gap-8 border-t border-black/10 pt-8 md:pt-10">
              <div className="flex justify-between items-end">
                <div>
                  <h4 className="font-bold text-black uppercase tracking-widest text-[10px] md:text-xs mb-1">Drape Dynamics</h4>
                  <p className="text-black/50 text-[11px] md:text-[13px] italic">Silk, Satin & Heavy Cottons</p>
                </div>
                <span className="text-black font-serif italic text-xl md:text-2xl">01</span>
              </div>
              
              <div className="flex justify-between items-end">
                <div>
                  <h4 className="font-bold text-black uppercase tracking-widest text-[10px] md:text-xs mb-1">Body Mapping</h4>
                  <p className="text-black/50 text-[11px] md:text-[13px] italic">Anatomical Accuracy</p>
                </div>
                <span className="text-black font-serif italic text-xl md:text-2xl">02</span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* 2. IMAGE SLIDER (Appears second on Mobile) */}
        <div className="lg:col-span-7 relative group order-2">
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.4 }}
            viewport={{ once: true }}
            ref={sliderRef}
            onMouseMove={handleMove}
            onTouchMove={handleMove}
            className="relative w-full aspect-[4/3] md:aspect-[16/11] overflow-hidden shadow-[0_30px_60px_-15px_rgba(0,0,0,0.1)] md:shadow-[0_60px_100px_-20px_rgba(0,0,0,0.15)] cursor-col-resize touch-none"
          >
            {/* After Image */}
            <div className="absolute inset-0">
              <img
                src="assets/after.png"
                alt="AI Result"
                className="w-full h-full object-cover"
                loading="lazy"
                decoding="async"
              />
            </div>

            {/* Before Image */}
            <div 
              className="absolute inset-0 z-10 pointer-events-none overflow-hidden border-r border-white/40"
              style={{ width: `${sliderPosition}%` }}
            >
              <img 
                src="assets/before.png" 
                alt="Technical Input"
                className="absolute inset-0 w-full h-full object-cover grayscale brightness-50"
                loading="lazy"
                decoding="async"
                style={{ width: `${(100 / sliderPosition) * 100}%`, maxWidth: 'none' }} 
              />
            </div>

            {/* Handle */}
            <div 
              className="absolute top-0 bottom-0 z-20 pointer-events-none flex items-center justify-center"
              style={{ left: `${sliderPosition}%`, transform: 'translateX(-50%)' }}
            >
              <div className="w-12 h-12 md:w-16 md:h-16 rounded-full border border-white/30 backdrop-blur-md bg-white/10 flex items-center justify-center shadow-xl">
                 <div className="flex gap-1 md:gap-1.5">
                    <div className="w-1 h-1 bg-white rounded-full" />
                    <div className="w-1 h-1 bg-white rounded-full" />
                 </div>
              </div>
            </div>
          </motion.div>
          
          <div className="mt-6 md:mt-8 flex justify-between items-center text-[8px] md:text-[10px] font-bold tracking-[0.2em] text-black opacity-40">
            <span>AI ENGINE V.4.0</span>
            <div className="flex gap-2">
              <div className="w-1.5 h-1.5 md:w-2 md:h-2 rounded-full bg-black animate-pulse" />
              <span>ACTIVE SESSION</span>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
};

export default AboutVirtualTryOn;