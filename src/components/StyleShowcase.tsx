import React from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

const StyleShowcase: React.FC = () => {
  const navigate = useNavigate();

  return (
    <section className="style-showcase-wrapper">
      <div className="showcase-grid">
        
        {/* Left Card - Timeless Elegance */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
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
              alt="Timeless Elegance"
              className="showcase-image"
            />
          </div>
        </motion.div>

        {/* Right Card - Chic Styles */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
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
              alt="Chic Style Outfit"
              className="showcase-image"
            />
          </div>
        </motion.div>
      </div>

      <style>{`
        .style-showcase-wrapper {
          background: #f2e8da; /* Matching your theme */
          padding: 100px 40px;
        }

        .showcase-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 30px;
          max-width: 1400px;
          margin: 0 auto;
        }

        .showcase-card {
          position: relative;
          height: 700px;
          padding: 60px;
          overflow: hidden;
          cursor: pointer;
          display: flex;
          flex-direction: column;
          justify-content: flex-start;
          transition: all 0.5s cubic-bezier(0.165, 0.84, 0.44, 1);
        }

        .light-theme {
          background: #fbf4ee;
          color: #1a1a1a;
        }

        .dark-theme {
          background: #1a1a1a;
          color: #ffffff;
        }

        /* Content Styling */
        .card-tag {
          display: block;
          font-size: 10px;
          text-transform: uppercase;
          letter-spacing: 4px;
          font-weight: 700;
          margin-bottom: 20px;
          opacity: 0.6;
        }

        .text-accent { color: #C5A059; opacity: 1; }

        .card-title {
          font-family: "Playfair Display", serif;
          font-size: 3.5rem;
          font-weight: 400;
          line-height: 1.1;
          letter-spacing: -1px;
        }

        .italic-font {
          font-style: italic;
          font-family: "Playfair Display", serif;
          font-weight: 300;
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
          padding-bottom: 5px;
          transition: all 0.3s ease;
        }

        .premium-link .arrow {
          display: inline-block;
          transition: transform 0.3s ease;
        }

        .showcase-card:hover .premium-link .arrow {
          transform: translateX(8px);
        }

        /* Image Positioning - Overlapping effect */
        .image-wrapper {
          position: absolute;
          bottom: 0;
          right: 0;
          width: 80%;
          height: 60%;
          display: flex;
          justify-content: flex-end;
          align-items: flex-end;
          pointer-events: none;
        }

        .showcase-image {
          height: 110%;
          width: auto;
          object-fit: contain;
          transition: transform 0.8s cubic-bezier(0.165, 0.84, 0.44, 1);
          transform-origin: bottom;
        }

        .showcase-card:hover .showcase-image {
          transform: scale(1.05) translateY(-10px);
        }

        /* Background Hover Effect */
        .showcase-card::after {
          content: "";
          position: absolute;
          top: 0; left: 0; width: 100%; height: 100%;
          background: rgba(197, 160, 89, 0.05);
          opacity: 0;
          transition: opacity 0.3s ease;
        }

        .showcase-card:hover::after {
          opacity: 1;
        }

        @media (max-width: 1100px) {
          .card-title { font-size: 2.5rem; }
          .showcase-card { height: 600px; }
        }

        @media (max-width: 900px) {
          .showcase-grid { grid-template-columns: 1fr; }
          .style-showcase-wrapper { padding: 40px 20px; }
        }
      `}</style>
    </section>
  );
};

export default StyleShowcase;