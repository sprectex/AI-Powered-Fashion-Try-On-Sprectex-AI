import { useEffect, useState } from "react";
import { HiXMark } from "react-icons/hi2";
import { Sparkles } from "lucide-react";

interface SidebarMenuProps {
  isSidebarOpen: boolean;
  setIsSidebarOpen: (prev: boolean) => void;
}

const sections = [
  { id: "catalogue", label: "Catalogue" },
  { id: "studio", label: "Virtual Try-On" },
  { id: "how-it-works", label: "How it works" },
];

const SidebarMenu = ({ isSidebarOpen, setIsSidebarOpen }: SidebarMenuProps) => {
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    if (isSidebarOpen) {
      setIsAnimating(true);
    } else {
      const timer = setTimeout(() => setIsAnimating(false), 300);
      return () => clearTimeout(timer);
    }
  }, [isSidebarOpen]);

  const closeSidebar = () => setIsSidebarOpen(false);

  const goTo = (id: string) => {
    closeSidebar();
    window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 50);
  };

  return (
    <>
      {(isSidebarOpen || isAnimating) && (
        <div
          className={`fixed left-0 top-0 z-50 h-full w-64 border-r border-white/10 bg-obsidian-surface font-sans shadow-2xl ${
            isSidebarOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex justify-end p-2">
            <HiXMark
              className="cursor-pointer text-3xl text-zinc-300 hover:text-gold"
              onClick={closeSidebar}
            />
          </div>

          <div className="mt-2 flex justify-center px-4">
            <button
              type="button"
              onClick={() => {
                closeSidebar();
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="text-center text-3xl font-light uppercase leading-tight tracking-[2px] text-zinc-100"
            >
              AI <br /> <span className="text-sm tracking-[6px] text-gold">Mirror</span>
            </button>
          </div>

          <div className="mt-10 flex w-full flex-col items-center">
            <button
              type="button"
              onClick={() => goTo("studio")}
              className="flex w-full items-center justify-center gap-2 border-y border-gold/20 bg-gold py-4 text-xs font-bold uppercase tracking-widest text-obsidian"
            >
              <Sparkles size={14} />
              Try On Now
            </button>

            {sections.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => goTo(item.id)}
                className="w-full border-b border-white/[0.06] py-4 text-center text-xs font-semibold uppercase tracking-widest text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-100"
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="absolute bottom-10 w-full text-center opacity-40">
            <p className="text-[10px] uppercase tracking-[4px] text-zinc-500">Fashion Try-On</p>
          </div>
        </div>
      )}
    </>
  );
};

export default SidebarMenu;
