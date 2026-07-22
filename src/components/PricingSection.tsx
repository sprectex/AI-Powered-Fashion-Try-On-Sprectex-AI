import { Check } from "lucide-react";

const plans = [
  {
    name: "Starter",
    price: "Free",
    period: "",
    blurb: "Try AI Mirror and see how fits look on you.",
    features: ["5 try-ons / month", "Catalogue looks", "Save & share results"],
    cta: "Start free",
    featured: false,
  },
  {
    name: "Pro",
    price: "$19",
    period: "/mo",
    blurb: "For shoppers who style often and want sharper results.",
    features: [
      "Unlimited try-ons",
      "Fit shades & before/after",
      "Priority AI processing",
      "HD download exports",
    ],
    cta: "Go Pro",
    featured: true,
  },
  {
    name: "Studio",
    price: "$49",
    period: "/mo",
    blurb: "Built for creators and brands shipping fashion content — plus APIs for any online store.",
    features: [
      "Everything in Pro",
      "Brand catalogue upload",
      "APIs for all kinds of online stores",
      "Team seats (3)",
    ],
    cta: "Open Studio plan",
    featured: false,
  },
];

const PricingSection = () => {
  const openStudio = () => {
    document.getElementById("studio")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section
      id="pricing"
      className="pricing-section border-t border-white/[0.06] py-16 md:py-24"
      aria-labelledby="pricing-heading"
    >
      <div className="mx-auto w-full max-w-none px-4 md:px-8 lg:px-10">
        <div className="mb-12 text-center md:mb-14">
          <div className="mb-5 flex items-center justify-center gap-4">
            <span className="gold-line" />
            <span className="section-label">Pricing</span>
            <span className="gold-line rotate-180" />
          </div>
          <h2 id="pricing-heading" className="section-title">
            Simple plans for <span className="text-gold">AI try-on</span>
          </h2>
          <p className="section-subtitle mx-auto mt-4 max-w-xl">
            Pick a tier that matches how you shop and create — upgrade anytime. We also provide
            APIs so any kind of online store can plug in virtual try-on.
          </p>
        </div>

        <div className="mx-auto grid max-w-[1200px] grid-cols-1 gap-5 md:grid-cols-3 md:gap-6">
          {plans.map((plan) => (
            <article
              key={plan.name}
              className={`pricing-card flex flex-col border p-7 md:p-8 ${
                plan.featured
                  ? "pricing-card--featured border-gold/40 bg-gold/[0.08]"
                  : "border-white/[0.08] bg-obsidian-card"
              }`}
            >
              {plan.featured && (
                <span className="mb-4 inline-block self-start text-[10px] font-bold uppercase tracking-[0.2em] text-gold">
                  Most popular
                </span>
              )}
              <h3 className="text-lg font-semibold text-zinc-100">{plan.name}</h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">{plan.blurb}</p>
              <p className="mt-6 flex items-baseline gap-1">
                <span className="text-4xl font-semibold tracking-tight text-zinc-50">{plan.price}</span>
                {plan.period && (
                  <span className="text-sm text-zinc-500">{plan.period}</span>
                )}
              </p>
              <ul className="mt-6 flex flex-1 flex-col gap-3">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5 text-sm text-zinc-300">
                    <Check size={16} className="mt-0.5 shrink-0 text-gold" strokeWidth={2} />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={openStudio}
                className={`mt-8 w-full py-3 text-sm font-semibold tracking-wide transition ${
                  plan.featured
                    ? "bg-gold text-obsidian hover:brightness-110"
                    : "border border-white/15 text-zinc-100 hover:border-gold/40 hover:text-gold"
                }`}
              >
                {plan.cta}
              </button>
            </article>
          ))}
        </div>

        <p className="mt-12 text-center text-[11px] uppercase tracking-[0.28em] text-zinc-500">
          APIs for every online store · Powered by{" "}
          <span className="font-semibold text-gold">Sprectex AI</span>
        </p>
      </div>
    </section>
  );
};

export default PricingSection;
