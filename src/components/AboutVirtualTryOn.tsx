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

  const textY = useTransform(scrollYProgress, [0, 1], [0, -100]);

  const handleMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!sliderRef.current) return;
    const rect = sliderRef.current.getBoundingClientRect();
    const x = "touches" in e ? e.touches[0].clientX : e.clientX;
    const position = ((x - rect.left) / rect.width) * 100;
    setSliderPosition(Math.max(0, Math.min(100, position)));
  };

  return (
    <section 
      ref={containerRef}
      className="relative w-full min-h-screen flex items-center py-24 overflow-hidden"
      style={{ backgroundColor: "#F2E8DA" }} // Your specific brand color
    >
      {/* Subtle Grain Texture Overlay for a "Premium Paper" feel */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none mix-blend-multiply bg-[url('https://www.transparenttextures.com/patterns/felt.png')]" />

      {/* Floating Background Text */}
      <motion.div 
        style={{ y: textY }}
        className="absolute top-20 right-10 text-[12rem] font-serif italic text-black/[0.03] select-none pointer-events-none whitespace-nowrap"
      >
        LAMSAH MIRROR
      </motion.div>

      <div className="max-w-[1440px] mx-auto px-6 md:px-20 grid lg:grid-cols-12 gap-16 items-center relative z-10">
        
        {/* LEFT CONTENT */}
        <motion.div
          initial={{ opacity: 0, x: -40 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
          viewport={{ once: true }}
          className="lg:col-span-5"
        >
          <div className="flex items-center gap-4 mb-10">
            <div className="w-12 h-[1px] bg-black" />
            <span className="text-black text-[10px] font-bold uppercase tracking-[0.4em]">
              Innovation Lab
            </span>
          </div>

          <h2 className="text-7xl md:text-8xl font-serif text-black leading-[0.85] mb-12 tracking-tighter">
            Perfect <br /> 
            <span className="italic font-light">Simulation.</span>
          </h2>

          <div className="space-y-12">
            <p className="text-black/70 text-lg md:text-xl font-light leading-relaxed max-w-sm">
              Our proprietary engine calculates fabric weight and weave density to show you how a garment truly fits.
            </p>

            <div className="grid grid-cols-1 gap-8 border-t border-black/10 pt-10">
              <div className="flex justify-between items-end">
                <div>
                  <h4 className="font-bold text-black uppercase tracking-widest text-xs mb-1">Drape Dynamics</h4>
                  <p className="text-black/50 text-[13px] italic">Silk, Satin & Heavy Cottons</p>
                </div>
                <span className="text-black font-serif italic text-2xl">01</span>
              </div>
              
              <div className="flex justify-between items-end">
                <div>
                  <h4 className="font-bold text-black uppercase tracking-widest text-xs mb-1">Body Mapping</h4>
                  <p className="text-black/50 text-[13px] italic">Anatomical Accuracy</p>
                </div>
                <span className="text-black font-serif italic text-2xl">02</span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* RIGHT INTERACTIVE SLIDER */}
        <div className="lg:col-span-7 relative group">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.4 }}
            viewport={{ once: true }}
            ref={sliderRef}
            onMouseMove={handleMove}
            onTouchMove={handleMove}
            className="relative w-full aspect-[16/11] overflow-hidden shadow-[0_60px_100px_-20px_rgba(0,0,0,0.15)] cursor-col-resize"
          >
            {/* After Image */}
            <div className="absolute inset-0">
              <img 
                src="assets/after.png" 
                alt="AI Result"
                className="w-full h-full object-cover"
              />
            </div>

            {/* Before Image with Width logic to prevent squish */}
            <div 
              className="absolute inset-0 z-10 pointer-events-none overflow-hidden border-r border-white/40"
              style={{ width: `${sliderPosition}%` }}
            >
              <img 
                src="assets/before.png" 
                alt="Technical Input"
                className="absolute inset-0 w-full h-full object-cover grayscale brightness-50"
                style={{ width: `${(100 / sliderPosition) * 100}%` }} 
              />
            </div>

            {/* Glass Slider Handle */}
            <div 
              className="absolute top-0 bottom-0 z-20 pointer-events-none flex items-center justify-center"
              style={{ left: `${sliderPosition}%`, transform: 'translateX(-50%)' }}
            >
              <div className="w-16 h-16 rounded-full border border-white/30 backdrop-blur-md bg-white/10 flex items-center justify-center shadow-xl">
                 <div className="flex gap-1.5">
                    <div className="w-1 h-1 bg-white rounded-full" />
                    <div className="w-1 h-1 bg-white rounded-full" />
                 </div>
              </div>
            </div>

            {/* Corner Labels */}
            <div className="absolute top-6 left-6 z-30 text-[9px] font-bold text-white tracking-[0.3em] uppercase bg-black/20 px-3 py-1.5 backdrop-blur-sm">
              Wireframe
            </div>
            <div className="absolute top-6 right-6 z-30 text-[9px] font-bold text-white tracking-[0.3em] uppercase bg-black/20 px-3 py-1.5 backdrop-blur-sm">
              Rendered
            </div>
          </motion.div>
          
          {/* Subtle bottom detail */}
          <div className="mt-8 flex justify-between items-center text-[10px] font-bold tracking-[0.2em] text-black opacity-40">
            <span>AI ENGINE V.4.0</span>
            <div className="flex gap-2">
              <div className="w-2 h-2 rounded-full bg-black" />
              <span>ACTIVE SESSION</span>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
};

export default AboutVirtualTryOn;