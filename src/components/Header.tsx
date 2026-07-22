import { HiBars3 } from "react-icons/hi2";
import SidebarMenu from "./SidebarMenu";
import { useState } from "react";

const navLinks = [
  { href: "#catalogue", label: "Catalogue" },
  { href: "#studio", label: "Try On" },
  { href: "#how-it-works", label: "How it works" },
];

const Header = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const scrollTo = (href: string) => {
    const id = href.replace("#", "");
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <>
      <header className="relative z-50 border-b border-white/[0.08] bg-obsidian py-4 font-sans md:py-6">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-4 text-zinc-100 md:px-12">
          <div className="flex flex-1 items-center">
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="group flex items-center gap-2 md:gap-3 hover:text-gold"
              type="button"
            >
              <HiBars3 className="text-xl md:text-2xl" />
              <span className="mt-0.5 hidden text-[9px] font-bold uppercase tracking-[0.3em] sm:block md:text-[10px] md:tracking-[0.4em]">
                Menu
              </span>
            </button>
          </div>

          <div className="flex-[2] text-center">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="inline-flex items-center justify-center gap-1 text-2xl font-sans font-semibold tracking-tighter sm:text-3xl md:gap-2 md:text-5xl"
            >
              <span className="font-light text-zinc-100">AI</span>
              <span className="font-extralight text-gold">Mirror</span>
            </a>
          </div>

          <div className="hidden flex-1 items-center justify-end gap-6 md:flex">
            {navLinks.map((link) => (
              <button
                key={link.href}
                type="button"
                onClick={() => scrollTo(link.href)}
                className="text-[10px] font-bold uppercase tracking-[0.25em] text-zinc-400 hover:text-gold"
              >
                {link.label}
              </button>
            ))}
          </div>

          <div className="flex flex-1 justify-end md:hidden">
            <button
              type="button"
              onClick={() => scrollTo("#studio")}
              className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold"
            >
              Try On
            </button>
          </div>
        </div>
      </header>

      <SidebarMenu isSidebarOpen={isSidebarOpen} setIsSidebarOpen={setIsSidebarOpen} />
    </>
  );
};

export default Header;
