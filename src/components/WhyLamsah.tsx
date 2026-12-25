import { Monitor, Plug, Scan, Store } from "lucide-react";

const features = [
  {
    icon: Scan,
    title: "Body-aware try-on",
    desc: "The system reads the shopper photo and places the selected garment on that person, so fit and proportion are visible before a decision.",
  },
  {
    icon: Plug,
    title: "Plugin and API",
    desc: "Online stores can add a Try-On button with the plugin, or call the API from a custom site, app, or marketplace.",
  },
  {
    icon: Store,
    title: "Kiosk for retail floors",
    desc: "Showrooms and boutiques can run the same try-on on a touchscreen, with camera capture and the brand catalogue on screen.",
  },
  {
    icon: Monitor,
    title: "Built for operators",
    desc: "Catalogues, sessions, and results stay under the brand. Sprectex AI supplies the try-on product. The store keeps the customer and the sale.",
  },
];

const WhyLamsah = () => (
  <section className="section-pad border-t border-[rgba(225,6,0,0.12)] bg-white" aria-labelledby="why-heading">
    <div className="page-wrap">
      <div className="mb-16 text-center md:mb-20">
        <p className="section-label mb-5">Why Sprectex AI</p>
        <h2 id="why-heading" className="section-title">
          Enterprise try-on, <span className="text-gold">ready to deploy</span>
        </h2>
        <p className="section-subtitle mx-auto mt-6 max-w-2xl">
          One product for online stores and physical retail. Clothing stays with the brand. Sprectex AI provides the try-on experience.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-8">
        {features.map(({ icon: Icon, title, desc }) => (
          <article key={title} className="premium-card bg-[#fff8f8] p-8 md:p-12">
            <div className="mb-7 flex h-12 w-12 items-center justify-center border border-gold/30 bg-gold/10 text-gold">
              <Icon size={22} strokeWidth={1.75} />
            </div>
            <h3 className="text-xl font-semibold text-[#1a1214]">{title}</h3>
            <p className="mt-4 text-base leading-relaxed text-[#5c4a4e]">{desc}</p>
          </article>
        ))}
      </div>
    </div>
  </section>
);

export default WhyLamsah;
