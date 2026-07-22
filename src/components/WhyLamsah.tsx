import { Scan, Shield, Truck, Gem } from "lucide-react";

const features = [
  {
    icon: Scan,
    title: "AI Virtual Try-On",
    desc: "See fit, drape, and proportion on your body before you order — powered by advanced body mapping.",
  },
  {
    icon: Gem,
    title: "Premium Fabrics",
    desc: "Silk, satin, and heavyweight cottons sourced for texture, longevity, and a couture hand-feel.",
  },
  {
    icon: Truck,
    title: "Express Delivery",
    desc: "Tracked shipping with premium packaging — your pieces arrive as carefully as they were made.",
  },
  {
    icon: Shield,
    title: "Secure Checkout",
    desc: "Encrypted payments, order protection, and dedicated after-sale support on every purchase.",
  },
];

const WhyLamsah = () => (
  <section className="section-surface border-t border-white/[0.06] py-16 md:py-28" aria-labelledby="why-heading">
    <div className="mx-auto max-w-[1440px] px-6 md:px-12">
      <div className="mb-12 text-center md:mb-16">
        <div className="mb-5 flex items-center justify-center gap-4">
          <span className="gold-line" />
          <span className="section-label">The Experience</span>
          <span className="gold-line rotate-180" />
        </div>
        <h2 id="why-heading" className="section-title">
          Why <span className="text-gold">AI MIRROR</span>
        </h2>
        <p className="section-subtitle mx-auto mt-4 max-w-lg">
          A powerful fusion of technology and tailoring — built for women who demand more from fashion.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {features.map(({ icon: Icon, title, desc }) => (
          <article
            key={title}
            className="border border-white/[0.08] bg-obsidian-card p-7 md:p-8"
          >
            <div className="mb-5 flex h-11 w-11 items-center justify-center border border-gold/30 bg-gold/10 text-gold">
              <Icon size={20} strokeWidth={1.75} />
            </div>
            <h3 className="text-base font-semibold text-zinc-100">{title}</h3>
            <p className="mt-3 text-sm leading-relaxed text-zinc-400">{desc}</p>
          </article>
        ))}
      </div>
    </div>
  </section>
);

export default WhyLamsah;
