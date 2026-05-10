import React, { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import "./AiModelGallery.css";

/** Hero clip for the center Featured tile only */
const FEATURED_MODEL_VIDEO = "/assets/featuredmodel.mp4";

/** Index 0–8; index 4 is overridden by FEATURED_MODEL_VIDEO on the large tile. */
const GALLERY_VIDEO_URLS: string[] = [
  "/assets/model9.mp4",
  "/assets/model3.mp4",
  "/assets/model2.mp4",
  "/assets/model5.mp4", // index 3 (md column, top) — model5 shows here
  "/assets/model6.mp4", // index 4 unused (featured overrides)
  "/assets/model7.mp4",
  "/assets/model6.mp4",
  "/assets/model8.mp4",
  "/assets/model1.mp4", // index 8 (outer column, bottom) — model5 shows here too
];

type TileSize = "sm" | "md" | "lg";

function GalleryTile({
  index,
  size,
  src: srcOverride,
}: {
  index: number;
  size: TileSize;
  /** When set (e.g. featured tile), use this URL instead of the gallery list slot */
  src?: string;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const src = srcOverride ?? GALLERY_VIDEO_URLS[index % GALLERY_VIDEO_URLS.length];

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => {
      if (mq.matches) {
        el.pause();
        el.removeAttribute("autoplay");
      } else {
        el.setAttribute("autoplay", "");
        void el.play().catch(() => {});
      }
    };
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [src]);

  return (
    <motion.div
      className={`ai-gallery__tile ai-gallery__tile--${size}`}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1], delay: size === "lg" ? 0.08 : 0.04 * (index % 4) }}
      whileHover={{ y: -6, transition: { duration: 0.22, ease: "easeOut" } }}
    >
      <div className="ai-gallery__tile-frame" aria-hidden />
      <div className="ai-gallery__tile-media">
        <video
          ref={videoRef}
          className="ai-gallery__video"
          src={src}
          muted
          loop
          playsInline
          autoPlay
          preload="auto"
          disablePictureInPicture
          disableRemotePlayback
          controls={false}
        />
      </div>
      {size === "lg" ? (
        <span className="ai-gallery__tile-badge">
          <span className="ai-gallery__tile-badge__dot" aria-hidden />
          <span className="ai-gallery__tile-badge__text">
            <span className="ai-gallery__tile-badge__kicker">Spotlight</span>
            <span className="ai-gallery__tile-badge__label">Featured look</span>
          </span>
        </span>
      ) : null}
    </motion.div>
  );
}

function Column({
  sizes,
  indices,
}: {
  sizes: TileSize[];
  indices: number[];
}) {
  return (
    <div className={`ai-gallery__col ai-gallery__col--${sizes[0] === "sm" ? "outer" : "inner"}`}>
      {sizes.map((size, i) => (
        <GalleryTile key={`${indices[i]}-${size}`} index={indices[i]} size={size} />
      ))}
    </div>
  );
}

const AiModelGallery: React.FC = () => {
  return (
    <section className="ai-gallery" aria-labelledby="ai-gallery-heading">
      <div className="ai-gallery__glow" aria-hidden />
      <div className="ai-gallery__glow ai-gallery__glow--secondary" aria-hidden />
      <div className="ai-gallery__texture" aria-hidden />

      <div className="ai-gallery__inner">
        <motion.header
          className="ai-gallery__header"
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="ai-gallery__eyebrow">Motion & silhouette</p>
          <h2 id="ai-gallery-heading" className="ai-gallery__title">
            AI Model <span className="ai-gallery__title-italic">Gallery</span>
          </h2>
          <p className="ai-gallery__subtitle">
            Everything you need for fashion content creation, shown as a living wall of looks.
          </p>
        </motion.header>

        <div className="ai-gallery__mosaic">
          <div className="ai-gallery__grid">
            <Column sizes={["sm", "sm"]} indices={[0, 1]} />
            <Column sizes={["md", "md"]} indices={[2, 3]} />
            <div className="ai-gallery__col ai-gallery__col--center">
              <GalleryTile index={4} size="lg" src={FEATURED_MODEL_VIDEO} />
            </div>
            <Column sizes={["md", "md"]} indices={[5, 6]} />
            <Column sizes={["sm", "sm"]} indices={[7, 8]} />
          </div>
        </div>
      </div>
    </section>
  );
};

export default AiModelGallery;
