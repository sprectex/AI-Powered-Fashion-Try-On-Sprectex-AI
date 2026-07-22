import { useEffect } from "react";
import {
  Hero,
  AiModelGallery,
  HomeCollectionSection,
  AboutVirtualTryOn,
  WhyLamsah,
  PricingSection,
  BookApiForm,
} from "../components";
import VirtualStudio from "./VirtualStudio";

/**
 * Single-page AI Mirror experience:
 * Hero → Gallery → Catalogue → Virtual Try-On → How it works → Why → Pricing → Book API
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
      <AiModelGallery />
      <div id="catalogue">
        <HomeCollectionSection />
      </div>
      <div id="studio">
        <VirtualStudio embedded />
      </div>
      <div id="how-it-works">
        <AboutVirtualTryOn />
      </div>
      <WhyLamsah />
      <PricingSection />
      <BookApiForm />
    </>
  );
};

export default Landing;
