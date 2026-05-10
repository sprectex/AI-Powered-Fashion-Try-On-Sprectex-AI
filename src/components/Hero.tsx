import React from "react";
import { motion } from "framer-motion";
import "../Hero.css";

const Hero: React.FC = () => {
  return (
    <section className="hero">
      {/* LEFT SIDE - BEIGE SECTION */}
      <div className="hero-left">
        <motion.span 
          initial={{ opacity: 0, letterSpacing: "5px" }}
          animate={{ opacity: 1, letterSpacing: "2px" }}
          transition={{ duration: 1 }}
          className="collection"
        >
          Elegant Collection 2026
        </motion.span>

        <motion.h1
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
        >
          Timeless fashion,
          <br />
          <span className="italic-serif">made for you!</span>
        </motion.h1>

        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.5 }}
          className="subtitle"
        >
          Where each piece is a blend of classic elegance and modern style,
          crafted to reflect your unique identity.
        </motion.p>

        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.7, ease: "easeOut" }}
          className="hero-image-left"
        >
          <img
            src="/assets/hero2.png"
            alt="Elegant outfit"
            loading="eager"
            decoding="async"
            {...({ fetchpriority: "high" } as React.ImgHTMLAttributes<HTMLImageElement>)}
          />
        </motion.div>
      </div>

      {/* RIGHT SIDE - BLACK SECTION */}
      <div className="hero-right">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.2, delay: 0.2 }}
          className="circle-image shadow-premium"
        >
          <img
            src="/assets/hero1.png"
            alt="Fashion close-up"
            loading="eager"
            decoding="async"
            {...({ fetchpriority: "high" } as React.ImgHTMLAttributes<HTMLImageElement>)}
          />
        </motion.div>

        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="digital-text"
        >
          Explore endless styles and virtually try them on from home, 
          finding your perfect fit in just a few clicks.
        </motion.p>

        <div className="small-images" aria-label="Shop on desktop and mobile">
          <motion.div
            className="hero-device-card hero-device-card--left"
            initial={{ opacity: 0, y: 24, rotate: -10 }}
            animate={{ opacity: 1, y: 0, rotate: -5.5 }}
            transition={{ delay: 1.05, duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            whileHover={{
              rotate: -2,
              y: -6,
              scale: 1.03,
              transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] },
            }}
          >
            <img
              src="/assets/laptop.png"
              alt="Virtual try-on on desktop"
              className="hero-device-card__img"
              loading="lazy"
              decoding="async"
            />
          </motion.div>
          <motion.div
            className="hero-device-card hero-device-card--right"
            initial={{ opacity: 0, y: 24, rotate: 10 }}
            animate={{ opacity: 1, y: 0, rotate: 5.5 }}
            transition={{ delay: 1.2, duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            whileHover={{
              rotate: 2,
              y: -6,
              scale: 1.03,
              transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] },
            }}
          >
            <img
              src="/assets/mobile.png"
              alt="Virtual try-on on mobile"
              className="hero-device-card__img"
              loading="lazy"
              decoding="async"
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Hero;