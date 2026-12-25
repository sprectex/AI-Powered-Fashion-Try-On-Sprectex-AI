import OfficialSiteLink from "./OfficialSiteLink";

const Footer = () => {
  const currentYear = new Date().getFullYear();

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <footer className="bg-obsidian-surface pt-24 pb-16 font-sans md:pt-32">
      <div className="page-wrap">
        <div className="flex flex-col items-center border-b border-[rgba(225,6,0,0.12)] pb-16 text-center">
          <img src="/assets/sprectex-logo.png" alt="Sprectex AI" className="mb-6 h-20 w-auto" />
          <p className="mb-5 text-[11px] font-bold uppercase tracking-[0.38em] text-gold">SPRECTEX AI</p>
          <h2 className="mb-8 max-w-3xl text-4xl font-semibold tracking-tighter text-[#1a1214] md:text-5xl">
            Try-on for stores, <span className="font-light text-gold">not a clothing shop</span>
          </h2>
          <div className="flex flex-wrap justify-center gap-4">
            <button type="button" onClick={() => scrollTo("products")} className="btn-outline-gold">
              Products
            </button>
            <button type="button" onClick={() => scrollTo("how-it-works")} className="btn-outline-gold">
              How it works
            </button>
            <button type="button" onClick={() => scrollTo("studio")} className="btn-gold">
              Open Studio
            </button>
            <button type="button" onClick={() => scrollTo("book-api")} className="btn-outline-gold">
              Book a demo
            </button>
            <OfficialSiteLink className="btn-gold">
              Visit www.sprectexai.com
            </OfficialSiteLink>
          </div>
          <p className="mt-8 text-sm text-[#5c4a4e]">
            Official website:{" "}
            <OfficialSiteLink className="font-semibold text-gold underline underline-offset-4">
              www.sprectexai.com
            </OfficialSiteLink>
          </p>
        </div>

        <div className="flex w-full flex-col items-center justify-between gap-6 pt-10 md:flex-row">
          <p className="text-[10px] uppercase tracking-widest text-zinc-600">
            © {currentYear} SPRECTEX AI — Virtual fashion try-on
          </p>
          <p className="text-[10px] uppercase tracking-[0.22em] text-zinc-500">
            Powered by <span className="font-semibold text-gold">Sprectex AI</span>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
