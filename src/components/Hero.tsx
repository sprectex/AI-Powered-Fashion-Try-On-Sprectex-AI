import React, { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import "../Hero.css";

const VIDEO_SRC = "/assets/homepagevideo.mp4";

const Hero: React.FC = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoFailed, setVideoFailed] = useState(false);

  useEffect(() => {
    if (videoFailed) return;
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
  }, [videoFailed]);

  const scrollDown = () => {
    document.querySelector(".hero-copy")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section className="hero" aria-label="Homepage hero">
      <div className="hero-video-wrap">
        <div className="hero-video-stage">
          {!videoFailed ? (
            <video
              ref={videoRef}
              className="hero-video"
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              disablePictureInPicture
              controlsList="nodownload nopictureinpicture nofullscreen noremoteplayback"
              aria-label="AI Mirror fashion reel"
              onError={() => setVideoFailed(true)}
              onContextMenu={(e) => e.preventDefault()}
            >
              <source src={VIDEO_SRC} type="video/mp4" />
            </video>
          ) : (
            <div className="hero-video-fallback" aria-hidden />
          )}
          <div className="hero-video-vignette" aria-hidden />

          <button
            type="button"
            className="hero-scroll-btn"
            onClick={scrollDown}
            aria-label="Scroll down"
          >
            <span className="hero-scroll-btn__label">Scroll</span>
            <ChevronDown size={20} strokeWidth={2.25} aria-hidden />
          </button>
        </div>
      </div>

      <div className="hero-copy">
        <p className="hero-brand-label">AI MIRROR</p>
        <span className="collection">Elegant Collection 2026</span>
        <h1>
          Timeless fashion,
          <br />
          <span className="hero-headline-accent">made for you!</span>
        </h1>
        <p className="subtitle">
          Where each piece is a blend of classic elegance and modern style,
          crafted to reflect your unique identity.
        </p>
      </div>
    </section>
  );
};

export default Hero;
