import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

const categories = [
  {
    title: "Evening Wear",
    desc: "Sculptural silhouettes for after dark",
    image: "/assets/Elegance.png",
    link: "/shop/PARTY WEAR",
  },
  {
    title: "Casual Luxe",
    desc: "Elevated everyday essentials",
    image: "/assets/kurti2.png",
    link: "/shop/CASUAL WEAR",
  },
  {
    title: "Party Edit",
    desc: "Statement pieces that command attention",
    image: "/assets/croptop.jpg",
    link: "/shop/PARTY WEAR",
  },
  {
    title: "Virtual Studio",
    desc: "Try before you buy — AI powered",
    image: "/assets/hero.png",
    link: "/virtual-studio",
  },
];

const FeaturedCategories = () => (
  <section className="section-dark py-16 md:py-28" aria-labelledby="categories-heading">
    <div className="mx-auto max-w-[1440px] px-6 md:px-12">
      <div className="mb-12 text-center md:mb-16">
        <div className="mb-5 flex items-center justify-center gap-4">
          <span className="gold-line" />
          <span className="section-label">Collections</span>
          <span className="gold-line rotate-180" />
        </div>
        <h2 id="categories-heading" className="section-title">
          Shop by <span className="text-gold">Category</span>
        </h2>
        <p className="section-subtitle mx-auto mt-4 max-w-lg">
          Curated edits for every moment — from quiet luxury to bold evening statements.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {categories.map((cat) => (
          <Link
            key={cat.title}
            to={cat.link}
            className="group relative block overflow-hidden border border-white/[0.08] bg-obsidian-card"
          >
            <div className="relative aspect-[3/4] overflow-hidden">
              <img
                src={cat.image}
                alt={cat.title}
                className="h-full w-full object-cover opacity-80"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
            </div>
            <div className="absolute inset-x-0 bottom-0 p-5">
              <p className="text-[9px] font-bold uppercase tracking-[0.35em] text-gold">Explore</p>
              <h3 className="mt-1 text-lg font-semibold text-white">{cat.title}</h3>
              <p className="mt-1 text-xs text-zinc-400">{cat.desc}</p>
              <span className="mt-3 inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest text-gold">
                View <ArrowRight size={12} />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  </section>
);

export default FeaturedCategories;
