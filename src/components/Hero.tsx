import React, { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import OfficialSiteLink from "./OfficialSiteLink";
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
        <img src="/assets/sprectex-logo.png" alt="" className="hero-brand-logo" />
        <p className="hero-brand-label">SPRECTEX AI</p>
        <span className="collection">AI fashion try-on</span>
        <h1>
          See the garment
          <br />
          <span className="hero-headline-accent">on the customer.</span>
        </h1>
        <p className="subtitle">
          Sprectex AI sells virtual try-on for brands — studio, store plugin, API, and in-store kiosk. We do not sell clothing.
        </p>
        <div className="hero-actions">
          <button type="button" className="btn-gold" onClick={() => document.getElementById("studio")?.scrollIntoView({ behavior: "smooth" })}>
            Open studio
          </button>
          <button type="button" className="btn-outline-gold" onClick={() => document.getElementById("book-api")?.scrollIntoView({ behavior: "smooth" })}>
            Book a demo
          </button>
          <OfficialSiteLink className="btn-outline-gold">
            Visit www.sprectexai.com
          </OfficialSiteLink>
        </div>
        <p className="hero-trust">
          Official Sprectex AI website for company details and trust:{" "}
          <OfficialSiteLink className="hero-trust__link">www.sprectexai.com</OfficialSiteLink>
        </p>
      </div>
    </section>
  );
};

export default Hero;
