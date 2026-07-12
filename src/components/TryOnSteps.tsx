import React from "react";
import { motion } from "framer-motion";
import { Sparkles, Scan, ShoppingBag } from "lucide-react";

const steps = [
  {
    step: "01",
    title: "Choose your look",
    body: "Browse silhouettes and fabrics - the collection or the studio, your pace.",
    Icon: Sparkles,
  },
  {
    step: "02",
    title: "See it in motion",
    body: "Preview drape and line in the virtual frame before you commit.",
    Icon: Scan,
  },
  {
    step: "03",
    title: "Make it yours",
    body: "Add to bag and complete checkout when the fit feels right.",
    Icon: ShoppingBag,
  },
];

const ease = [0.22, 1, 0.36, 1] as const;

const TryOnSteps: React.FC = () => {
  return (
    <section
      className="relative border-y border-black/[0.06] bg-[#f2e8da] py-16 md:py-22"
      aria-labelledby="try-on-steps-heading"
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.03] mix-blend-multiply"
        style={{
          backgroundImage:
            "url(https://www.transparenttextures.com/patterns/felt.png)",
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1440px] px-6 md:px-12">
        <motion.div
          className="mb-12 md:mb-16"
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, ease }}
          viewport={{ once: true, amount: 0.45 }}
        >
          <div className="mb-5 flex items-center gap-4">
            <div className="h-px w-12 bg-gradient-to-r from-[#b84d6a] to-[#b84d6a]/30 md:w-16" />
            <span className="text-[9px] font-bold uppercase tracking-[0.42em] text-black/38 md:text-[10px] md:tracking-[0.48em]">
              Virtual try-on
            </span>
          </div>
          <h2
            id="try-on-steps-heading"
            className="max-w-xl font-serif text-3xl tracking-tight text-[#141414] md:text-4xl lg:text-[2.75rem] lg:leading-[1.1]"
          >
            Three quiet steps
            <span className="mt-1 block font-light italic text-black/55">
              from browse to bag.
            </span>
          </h2>
        </motion.div>

        <div className="grid gap-10 md:grid-cols-3 md:gap-6 lg:gap-10">
          {steps.map(({ step, title, body, Icon }, i) => (
            <motion.div
              key={step}
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, ease, delay: i * 0.08 }}
              viewport={{ once: true, amount: 0.35 }}
              className="relative border-t border-black/10 pt-8 md:border-t-0 md:border-l md:border-black/10 md:pt-0 md:pl-8 lg:pl-10 first:md:border-l-0 first:md:pl-0"
            >
              <div className="mb-5 flex items-center justify-between gap-4 md:mb-6">
                <span className="font-serif text-sm italic text-[#b84d6a]/90 md:text-base">
                  {step}
                </span>
                <div className="flex h-11 w-11 items-center justify-center rounded-full border border-black/[0.08] bg-white/60 shadow-sm">
                  <Icon
                    className="text-black/55"
                    size={20}
                    strokeWidth={1.25}
                    aria-hidden
                  />
                </div>
              </div>
              <h3 className="mb-3 font-serif text-xl tracking-tight text-[#141414] md:text-[1.35rem]">
                {title}
              </h3>
              <p className="text-sm font-light leading-relaxed text-black/50 md:text-[0.9375rem] md:leading-[1.75]">
                {body}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TryOnSteps;
