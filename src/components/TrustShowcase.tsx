import OfficialSiteLink from "./OfficialSiteLink";

const TrustShowcase = () => (
  <section id="official" className="section-pad border-t border-[rgba(225,6,0,0.12)] bg-white" aria-labelledby="official-heading">
    <div className="page-wrap">
      <div className="mb-12 max-w-3xl md:mb-16">
        <p className="section-label mb-5">Official Sprectex AI</p>
        <h2 id="official-heading" className="section-title">
          Online try-on and <span className="text-gold">in-store AI mirror</span>
        </h2>
        <p className="section-subtitle mt-6 max-w-2xl">
          Sprectex AI brings virtual try-on to e-commerce and turns physical retail into an interactive destination with AI-powered mirrors and smart try-on kiosks.
        </p>
      </div>

      <div className="flex flex-col items-start gap-5 md:flex-row md:items-center md:justify-between">
        <p className="max-w-xl text-base leading-relaxed text-[#5c4a4e]">
          For company details, products, and the official Sprectex AI presence, visit the main website.
        </p>
        <OfficialSiteLink className="btn-gold">
          Visit www.sprectexai.com
        </OfficialSiteLink>
      </div>
    </div>
  </section>
);

export default TrustShowcase;
