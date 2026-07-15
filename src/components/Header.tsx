import { HiBars3 } from "react-icons/hi2";
import { HiOutlineUser, HiOutlineMagnifyingGlass, HiOutlineShoppingBag, HiOutlineHeart } from "react-icons/hi2";
import { Link } from "react-router-dom";
import SidebarMenu from "./SidebarMenu";
import { useState } from "react";
import { useAppSelector } from "../hooks";

const Header = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { productsInCart } = useAppSelector((state) => state.cart);

  return (
    <>
      <header className="relative z-50 bg-[#f2e8da] py-4 md:py-8 border-b border-black/5">
        <div className="max-w-[1440px] mx-auto px-4 md:px-12 flex justify-between items-center text-black">
          
          {/* Left: Menu Trigger - Flex 1 handles spacing */}
          <div className="flex-1 flex items-center">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="group flex items-center gap-2 md:gap-3 hover:opacity-50 transition-all duration-300"
            >
              <HiBars3 className="text-xl md:text-2xl" />
              <span className="hidden sm:block text-[9px] md:text-[10px] font-bold uppercase tracking-[0.3em] md:tracking-[0.4em] mt-0.5">
                Menu
              </span>
            </button>
          </div>

          {/* Center: Branding - Fluid font sizes for mobile */}
          <div className="flex-[2] text-center">
            <Link
              to="/"
              className="text-2xl sm:text-3xl md:text-5xl font-serif tracking-tighter flex items-center justify-center gap-1 md:gap-2"
            >
              <span className="font-light text-black transition-all">
                Lamsah
              </span>
              <span className="italic font-extralight text-black/50">
                Mirror
              </span>
            </Link>
          </div>

          {/* Right: Actions - Reduced gap on mobile */}
          <div className="flex-1 flex justify-end items-center gap-3 sm:gap-5 md:gap-8">
            
            {/* Search - Icon size adjusted */}
            <Link to="/search" className="hover:scale-110 transition-transform" aria-label="Search">
              <HiOutlineMagnifyingGlass className="text-xl md:text-2xl" />
            </Link>

            <Link
              to="/saved-items"
              className="hover:scale-110 transition-transform"
              title="Saved Items"
              aria-label="Saved Items"
            >
              <HiOutlineHeart className="text-xl md:text-2xl" />
            </Link>
            
            {/* Order History - Only visible label on large screens */}
            <Link 
              to="/order-history" 
              className="hover:scale-110 transition-transform flex items-center gap-1 group"
              title="Order History"
            >
              <HiOutlineUser className="text-xl md:text-2xl" />
              <span className="hidden xl:block text-[9px] font-bold uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">
                Orders
              </span>
            </Link>

            {/* Shopping Bag with Badge - Responsive Positioning */}
            <Link to="/cart" className="relative group">
              <HiOutlineShoppingBag className="text-xl md:text-2xl group-hover:scale-110 transition-transform" />
              {productsInCart && productsInCart.length > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-black text-white text-[7px] md:text-[8px] w-3.5 h-3.5 md:w-4 md:h-4 rounded-full flex items-center justify-center font-bold">
                  {productsInCart.length}
                </span>
              )}
            </Link>
          </div>
        </div>
      </header>

      <SidebarMenu 
        isSidebarOpen={isSidebarOpen} 
        setIsSidebarOpen={setIsSidebarOpen} 
      />
    </>
  );
};

export default Header;