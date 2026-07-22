import React from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

const StyleShowcase: React.FC = () => {
  const navigate = useNavigate();

  return (
    <section className="style-showcase-wrapper">
      <div className="showcase-grid">
        
        {/* Left Card - Timeless Elegance (Linked to Shop) */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          viewport={{ once: true }}
          className="showcase-card light-theme group"
          onClick={() => navigate("/shop")}
        >
          <div className="card-content">
            <span className="card-tag">New Season</span>
            <h2 className="card-title">
              Timeless Elegance, <br /> 
              <span className="italic-font">Perfectly Crafted</span>
            </h2>
            <button className="premium-link">
              Discover the Collection <span className="arrow">→</span>
            </button>
          </div>
          
          <div className="image-wrapper">
            <img
              src="/assets/card.png"
              alt="Timeless Elegance Collection"
              className="showcase-image"
              loading="lazy"
              decoding="async"
              {...({ fetchpriority: "low" } as React.ImgHTMLAttributes<HTMLImageElement>)}
            />
          </div>
        </motion.div>

        {/* Right Card - Chic Styles (Linked to Virtual Studio) */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
          viewport={{ once: true }}
          className="showcase-card dark-theme group"
          onClick={() => navigate("/virtual-studio")}
        >
          <div className="card-content">
            <span className="card-tag text-accent">AI Virtual Studio</span>
            <h2 className="card-title text-white">
              Chic Styles for <br /> 
              <span className="italic-font">Every Moment</span>
            </h2>
            <button className="premium-link text-accent">
              Try Our Styles <span className="arrow">→</span>
            </button>
          </div>
          
          <div className="image-wrapper">
            <img
              src="/assets/hero.png"
              alt="Chic Style Virtual Try-on"
              className="showcase-image"
              loading="lazy"
              decoding="async"
              {...({ fetchpriority: "low" } as React.ImgHTMLAttributes<HTMLImageElement>)}
            />
          </div>
        </motion.div>
      </div>

      <style>{`
        .style-showcase-wrapper {
          background: var(--bg-secondary);
          padding: clamp(48px, 10vw, 120px) clamp(14px, 4vw, 24px);
          max-width: 100%;
          overflow-x: hidden;
          box-sizing: border-box;
        }

        .showcase-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(min(300px, 100%), 1fr));
          gap: clamp(16px, 3vw, 25px);
          max-width: 1400px;
          margin: 0 auto;
          width: 100%;
        }

        .showcase-card {
          position: relative;
          isolation: isolate;
          height: clamp(450px, 70vh, 750px);
          padding: clamp(30px, 5vw, 60px);
          overflow: hidden;
          cursor: pointer;
          display: flex;
          flex-direction: column;
          justify-content: flex-start;
          transition: all 0.6s cubic-bezier(0.165, 0.84, 0.44, 1);
          z-index: 1;
        }

        .light-theme {
          background: var(--bg-card);
          color: var(--text-primary);
          border: 1px solid var(--border);
        }

        .dark-theme {
          background: var(--bg-elevated);
          color: var(--text-primary);
          border: 1px solid var(--border-strong);
        }

        .card-content {
          position: relative;
          z-index: 2;
        }

        /* Content Styling */
        .card-tag {
          display: block;
          font-size: clamp(9px, 1.5vw, 11px);
          text-transform: uppercase;
          letter-spacing: 4px;
          font-weight: 700;
          margin-bottom: 20px;
          opacity: 0.7;
        }

        .text-accent { color: #C5A059; opacity: 1; }

        .card-title {
          font-family: "Plus Jakarta Sans", system-ui, sans-serif;
          font-size: clamp(2.2rem, 4vw, 4rem);
          font-weight: 600;
          line-height: 1.1;
          letter-spacing: -0.02em;
        }

        .italic-font {
          font-weight: 400;
          color: inherit;
          opacity: 0.75;
        }

        .premium-link {
          margin-top: 30px;
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 2px;
          background: none;
          border: none;
          border-bottom: 1px solid currentColor;
          padding-bottom: 8px;
          width: fit-content;
          transition: all 0.3s ease;
        }

        .premium-link .arrow {
          display: inline-block;
          transition: transform 0.3s ease;
          margin-left: 10px;
        }

        .showcase-card:hover .premium-link .arrow {
          transform: translateX(10px);
        }

        /* Image Positioning - Fully Responsive */
        .image-wrapper {
          position: absolute;
          bottom: 0;
          right: 0;
          width: 85%;
          height: 65%;
          display: flex;
          justify-content: flex-end;
          align-items: flex-end;
          pointer-events: none;
          z-index: 0;
        }

        .showcase-image {
          height: 100%;
          width: auto;
          max-width: 100%;
          object-fit: contain;
          transition: transform 0.8s cubic-bezier(0.165, 0.84, 0.44, 1);
          transform-origin: bottom right;
        }

        .showcase-card:hover .showcase-image {
          transform: scale(1.08) translateY(-15px);
        }

        /* Responsive Breakpoints */
        @media (max-width: 1024px) {
          .showcase-card { height: 550px; }
        }

        @media (max-width: 768px) {
          .style-showcase-wrapper { padding: 48px clamp(14px, 4vw, 20px); }
          .showcase-card {
            height: min(500px, 85vh);
            padding: clamp(24px, 6vw, 40px);
          }
          .image-wrapper { width: 92%; height: 52%; }
        }

        @media (max-width: 480px) {
          .showcase-card { height: min(420px, 82vh); }
          .card-title { font-size: clamp(1.65rem, 7vw, 2rem); }
          .premium-link { font-size: 10px; }
        }
      `}</style>
    </section>
  );
};

export default StyleShowcase;