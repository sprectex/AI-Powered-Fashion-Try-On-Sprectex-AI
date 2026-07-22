const Footer = () => {
  const currentYear = new Date().getFullYear();

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <footer className="bg-obsidian-surface pt-16 pb-12 font-sans">
      <div className="mx-auto max-w-[1440px] px-6 md:px-12">
        <div className="flex flex-col items-center border-b border-white/[0.06] pb-12 text-center">
          <p className="mb-4 text-[10px] font-bold uppercase tracking-[0.4em] text-gold">AI MIRROR</p>
          <h2 className="mb-6 text-4xl font-semibold tracking-tighter text-zinc-100 md:text-6xl">
            Fashion try-on, <span className="font-light text-gold">reimagined</span>
          </h2>
          <div className="flex flex-wrap justify-center gap-4">
            <button type="button" onClick={() => scrollTo("catalogue")} className="btn-outline-gold">
              Catalogue
            </button>
            <button type="button" onClick={() => scrollTo("studio")} className="btn-gold">
              Open Studio
            </button>
            <button type="button" onClick={() => scrollTo("book-api")} className="btn-outline-gold">
              Book API
            </button>
          </div>
        </div>

        <div className="flex w-full flex-col items-center justify-between gap-6 pt-8 md:flex-row">
          <p className="text-[10px] uppercase tracking-widest text-zinc-600">
            © {currentYear} AI MIRROR — Virtual fashion try-on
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
