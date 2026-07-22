import { Link } from "react-router-dom";

const stats = [
  { value: "2,000+", label: "Virtual Try-Ons" },
  { value: "500+", label: "Curated Pieces" },
  { value: "50+", label: "Design Partners" },
  { value: "4.9", label: "Client Rating" },
];

const BrandStats = () => (
  <section className="section-surface border-y border-white/[0.06] py-14 md:py-20" aria-label="Brand statistics">
    <div className="mx-auto grid max-w-[1440px] grid-cols-2 gap-8 px-6 md:grid-cols-4 md:gap-12 md:px-12">
      {stats.map((item) => (
        <div key={item.label} className="text-center">
          <p className="text-3xl font-bold tracking-tight text-gold md:text-5xl">{item.value}</p>
          <p className="mt-2 text-[10px] font-bold uppercase tracking-[0.35em] text-zinc-500 md:text-[11px]">
            {item.label}
          </p>
        </div>
      ))}
    </div>
  </section>
);

export default BrandStats;
