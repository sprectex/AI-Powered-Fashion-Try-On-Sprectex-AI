import { useEffect, useState } from "react";
import { HiXMark } from "react-icons/hi2";
import { Link } from "react-router-dom";
import { Sparkles } from "lucide-react"; // AI feel dene ke liye icon

interface SidebarMenuProps {
  isSidebarOpen: boolean;
  setIsSidebarOpen: (prev: boolean) => void;
}

const SidebarMenu = ({
  isSidebarOpen,
  setIsSidebarOpen,
}: SidebarMenuProps) => {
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

  return (
    <>
      {(isSidebarOpen || isAnimating) && (
        <div
          className={`fixed top-0 left-0 w-64 z-50 h-full transition-transform duration-300 ease-in-out shadow-lg transform border-r border-black ${
            isSidebarOpen ? "translate-x-0" : "-translate-x-full"
          }`}
          style={{ backgroundColor: '#eceae6' }}
        >
          {/* Close Button */}
          <div className="flex justify-end p-2">
            <HiXMark
              className="text-3xl cursor-pointer hover:rotate-90 transition-transform duration-200"
              onClick={closeSidebar}
            />
          </div>

          {/* Logo */}
          <div className="flex justify-center mt-2 px-4">
            <Link
              to="/"
              onClick={closeSidebar}
              className="text-3xl font-light tracking-[2px] text-center leading-tight uppercase"
            >
              Lamsah <br /> <span className="text-sm tracking-[6px] opacity-50">Mirror</span>
            </Link>
          </div>

          {/* Navigation Links */}
          <div className="flex flex-col items-center mt-10 w-full">
            
            {/* VIRTUAL STUDIO LINK (Highlighted) */}
            <Link
              to="/virtual-studio"
              onClick={closeSidebar}
              className="py-4 border-y border-black/10 w-full flex items-center justify-center gap-2 bg-black text-white hover:bg-zinc-800 transition-colors tracking-widest uppercase text-xs font-bold"
            >
              <Sparkles size={14} className="text-yellow-400" />
              Virtual Studio
            </Link>

            <Link
              to="/"
              onClick={closeSidebar}
              className="py-4 border-b border-black/5 w-full text-center hover:bg-black/5 transition-colors tracking-widest uppercase text-xs font-semibold"
            >
              Home
            </Link>

            <Link
              to="/shop"
              onClick={closeSidebar}
              className="py-4 border-b border-black/5 w-full text-center hover:bg-black/5 transition-colors tracking-widest uppercase text-xs font-semibold"
            >
              Shop
            </Link>

            <Link
              to="/search"
              onClick={closeSidebar}
              className="py-4 border-b border-black/5 w-full text-center hover:bg-black/5 transition-colors tracking-widest uppercase text-xs font-semibold"
            >
              Search
            </Link>

            <Link
              to="/cart"
              onClick={closeSidebar}
              className="py-4 border-b border-black/5 w-full text-center hover:bg-black/5 transition-colors tracking-widest uppercase text-xs font-semibold"
            >
              Cart
            </Link>

            <Link
              to="/saved-items"
              onClick={closeSidebar}
              className="py-4 border-b border-black/5 w-full text-center hover:bg-black/5 transition-colors tracking-widest uppercase text-xs font-semibold"
            >
              Saved Items
            </Link>

            <Link
              to="/order-history"
              onClick={closeSidebar}
              className="py-4 border-b border-black/5 w-full text-center hover:bg-black/5 transition-colors tracking-widest uppercase text-xs font-semibold"
            >
              Orders
            </Link>
          </div>

          {/* Footer inside sidebar */}
          <div className="absolute bottom-10 w-full text-center opacity-30">
            <p className="text-[10px] tracking-[4px] uppercase">Premium Tailoring</p>
          </div>
        </div>
      )}
    </>
  );
};

export default SidebarMenu;