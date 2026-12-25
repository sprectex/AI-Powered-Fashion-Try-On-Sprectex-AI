import { useEffect } from "react";
import {
  Hero,
  AiModelGallery,
  HomeCollectionSection,
  AboutVirtualTryOn,
  WhyLamsah,
  BookApiForm,
  ProductOffer,
  TrustShowcase,
} from "../components";
import VirtualStudio from "./VirtualStudio";

/**
 * Single-page AI Mirror experience:
 * Hero → Products → Gallery → How it works → Sample looks → Studio → Why → Book demo
 */
const Landing = () => {
  useEffect(() => {
    const hash = window.location.hash.replace("#", "");
    if (!hash) return;
    const t = window.setTimeout(() => {
      document.getElementById(hash)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
    return () => window.clearTimeout(t);
  }, []);

  return (
    <>
      <Hero />
      <ProductOffer />
      <TrustShowcase />
      <AiModelGallery />
      <div id="how-it-works">
        <AboutVirtualTryOn />
      </div>
      <div id="catalogue">
        <HomeCollectionSection />
      </div>
      <div id="studio">
        <VirtualStudio embedded />
      </div>
      <WhyLamsah />
      <BookApiForm />
    </>
  );
};

export default Landing;
