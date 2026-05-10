import React from "react";
import { motion } from "framer-motion";

interface Testimonial {
  quote: string;
  name: string;
  detail: string;
}

const testimonials: Testimonial[] = [
  {
    quote:
      "The virtual studio changed how I shop.I could see drape and proportion before ordering. The pieces arrived exactly as I imagined.",
    name: "Ayesha K.",
    detail: "Karachi",
  },
  {
    quote:
      "Impeccable finishing and fabrics that feel considered. This is the first online boutique where silhouette truly matched the photos.",
    name: "Sara M.",
    detail: "Lahore",
  },
  {
    quote:
      "Quiet luxury, thoughtful packaging, and a try-on flow that feels personal. I have already come back twice this season.",
    name: "Noor F.",
    detail: "Islamabad",
  },
];

const ease = [0.22, 1, 0.36, 1] as const;

const SocialProof: React.FC = () => {
  return (
    <section
      className="relative w-full overflow-hidden border-t border-black/[0.06] bg-[#f2e8da] py-16 md:py-28"
      aria-labelledby="social-proof-heading"
    >
      <div
        className="pointer-events-none absolute inset-0 bg-repeat opacity-[0.3] mix-blend-normal"
        style={{
          backgroundImage: "url('/assets/flowers.png')",
          backgroundSize: "420px 420px",
          backgroundPosition: "center",
        }}
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/20 via-transparent to-white/10" />

      <div className="relative z-10 mx-auto w-full max-w-[1440px] min-w-0 px-4 sm:px-6 md:px-12">
        <motion.div
          className="mb-12 text-center md:mb-16"
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, ease }}
          viewport={{ once: true, amount: 0.35 }}
        >
          <div className="mb-5 flex items-center justify-center gap-4">
            <div className="h-px w-12 bg-gradient-to-r from-transparent to-[#C5A059]/70 md:w-16" />
            <span className="text-[9px] font-bold uppercase tracking-[0.45em] text-[#5c574e] md:text-[10px] md:tracking-[0.5em]">
              Social proof
            </span>
            <div className="h-px w-12 bg-gradient-to-l from-transparent to-[#C5A059]/70 md:w-16" />
          </div>
          <h2
            id="social-proof-heading"
            className="font-serif text-3xl leading-tight tracking-tighter text-[#141414] sm:text-4xl md:text-5xl lg:text-6xl"
          >
            Words in the{" "}
            <span className="italic font-light text-black/70">mirror</span>
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-[0.9375rem] font-normal leading-[1.65] text-[#3d3a36] md:text-base md:leading-relaxed">
            Real voices from clients who value fit, fabric, and the calm of
            choosing with confidence.
          </p>
          <div className="mx-auto mt-7 flex max-w-3xl flex-wrap items-center justify-center gap-x-5 gap-y-2 border-y border-black/10 py-3 text-[0.76rem] uppercase tracking-[0.12em] text-[#3f3a33] sm:gap-x-7 md:mt-8 md:text-[0.8rem]">
            <span className="font-semibold text-[#23211f]">4.9/5 average rating</span>
            <span className="hidden text-black/35 sm:inline">•</span>
            <span>2,000+ try-ons</span>
            <span className="hidden text-black/35 sm:inline">•</span>
            <span>1,200+ happy clients</span>
          </div>
        </motion.div>

        <div className="grid gap-6 sm:grid-cols-2 sm:gap-8 lg:grid-cols-3 lg:gap-10">
          {testimonials.map((t, i) => (
            <motion.article
              key={t.name}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, ease, delay: i * 0.08 }}
              viewport={{ once: true, amount: 0.25 }}
              className="flex flex-col rounded-sm border border-black/10 bg-[#fbf6ef] p-8 shadow-[0_16px_48px_-24px_rgba(0,0,0,0.14)] ring-1 ring-black/[0.04] md:p-9"
            >
              <div
                className="mb-6 flex gap-0.5 text-[#b8924a]"
                aria-label="5 out of 5 stars"
              >
                {Array.from({ length: 5 }).map((_, j) => (
                  <span key={j} className="text-[15px] leading-none" aria-hidden>
                    ★
                  </span>
                ))}
              </div>
              <blockquote
                className="mb-8 flex-1 text-[1.0625rem] font-normal leading-[1.72] text-[#1f1d1b] antialiased md:text-[1.125rem] md:leading-[1.75]"
                style={{ fontFamily: '"Merriweather", Georgia, serif' }}
              >
                “{t.quote}”
              </blockquote>
              <footer className="border-t border-black/10 pt-6">
                <p className="text-[0.8125rem] font-semibold uppercase tracking-[0.12em] text-[#2a2826]">
                  {t.name}
                </p>
                <p className="mt-1.5 text-[0.75rem] font-medium text-[#5a554c]">
                  {t.detail}
                </p>
              </footer>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default SocialProof;
