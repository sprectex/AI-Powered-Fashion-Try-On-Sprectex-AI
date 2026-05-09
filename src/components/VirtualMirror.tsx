import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import './VirtualMirror.css';

const VirtualMirror = () => {
  const navigate = useNavigate();

  // Simple, direct animation settings to avoid variant errors
  const archAnimation = {
    initial: { opacity: 0, y: 100, filter: "blur(10px)" },
    whileInView: { opacity: 1, y: 0, filter: "blur(0px)" },
    viewport: { once: true, amount: 0.3 }
  };

  return (
    <section className="virtual-mirror-section">
      <div className="container mx-auto">
        <div className="heading-wrapper">
          <motion.h2 
            initial={{ opacity: 0, letterSpacing: "-10px" }}
            whileInView={{ opacity: 1, letterSpacing: "-2px" }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            className="mirror-title"
          >
            The New Silhouette
          </motion.h2>
        </div>

        <div className="mirror-grid">
          {/* LEFT ARCH */}
          <motion.div 
            {...archAnimation}
            transition={{ duration: 1, delay: 0.4 }}
            className="arch-card"
          >
            <div className="arch-frame">
              <img
                src="./assets/style3.png"
                alt="Style Left"
                loading="lazy"
                decoding="async"
              />
            </div>
          </motion.div>

          {/* CENTER ARCH (MAIN) */}
          <motion.div 
            {...archAnimation}
            transition={{ duration: 1, delay: 0.2 }} // Center appears first
            className="arch-card main-arch"
          >
            <div className="arch-frame">
              <img
                src="./assets/style1.png"
                alt="Style Center"
                loading="lazy"
                decoding="async"
              />
              <button 
                className="see-me-now-btn" 
                onClick={() => navigate('/virtual-studio')}
              >
                See Me Now
              </button>
            </div>
          </motion.div>

          {/* RIGHT ARCH */}
          <motion.div 
            {...archAnimation}
            transition={{ duration: 1, delay: 0.6 }}
            className="arch-card"
          >
            <div className="arch-frame">
              <img
                src="./assets/style2.png"
                alt="Style Right"
                loading="lazy"
                decoding="async"
              />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default VirtualMirror;