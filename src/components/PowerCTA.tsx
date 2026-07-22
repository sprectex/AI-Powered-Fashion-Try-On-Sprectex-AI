import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

const PowerCTA = () => (
  <section
    className="relative overflow-hidden border-y border-gold/20 py-20 md:py-32"
    style={{
      background: "linear-gradient(135deg, #0a0a0b 0%, #1a1510 50%, #0a0a0b 100%)",
    }}
    aria-label="Call to action"
  >
    <div
      className="pointer-events-none absolute inset-0 opacity-30"
      style={{
        background: "radial-gradient(ellipse at center, rgba(197,160,89,0.2) 0%, transparent 65%)",
      }}
      aria-hidden
    />

    <div className="relative z-10 mx-auto max-w-[1440px] px-6 text-center md:px-12">
      <p className="section-label mb-5">Ready to Begin</p>
      <h2 className="mx-auto max-w-3xl text-3xl font-bold tracking-tight text-white sm:text-4xl md:text-6xl">
        Step into the future of{" "}
        <span className="text-gold">luxury fashion</span>
      </h2>
      <p className="section-subtitle mx-auto mt-5 max-w-xl">
        Browse the collection or enter the Virtual Studio — your perfect look is one click away.
      </p>

      <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
        <Link to="/shop" className="btn-gold">
          Shop Collection <ArrowRight size={14} />
        </Link>
        <Link to="/virtual-studio" className="btn-outline-gold">
          Virtual Studio
        </Link>
      </div>
    </div>
  </section>
);

export default PowerCTA;
