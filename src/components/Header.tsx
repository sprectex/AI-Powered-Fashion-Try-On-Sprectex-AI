import { HiBars3 } from "react-icons/hi2";
import { HiOutlineUser, HiOutlineMagnifyingGlass, HiOutlineShoppingBag } from "react-icons/hi2";
import { Link } from "react-router-dom";
import SidebarMenu from "./SidebarMenu";
import { useState } from "react";
import { useAppSelector } from "../hooks";

const Header = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  // Products select kar rahe hain taake cart badge show ho sake
  const { productsInCart } = useAppSelector((state) => state.cart);

  return (
    <>
      {/* 'relative' use karne se header page ke flow mein rehta hai. 
          Isse Hero section header ke niche se shuru hoga aur koi space nahi bachegi.
      */}
      <header className="relative z-50 bg-[#f2e8da] py-6 md:py-8 border-b border-black/5">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12 flex justify-between items-center text-black">
          
          {/* Left: Menu Trigger */}
          <div className="flex-1 flex items-center">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="group flex items-center gap-3 hover:opacity-50 transition-all duration-300"
            >
              <HiBars3 className="text-2xl" />
              <span className="hidden lg:block text-[10px] font-bold uppercase tracking-[0.4em] mt-0.5">
                Menu
              </span>
            </button>
          </div>

          {/* Center: Branding */}
          <div className="flex-[2] text-center">
            <Link
              to="/"
              className="text-3xl md:text-5xl font-serif tracking-tighter flex items-center justify-center gap-2"
            >
              <span className="font-light text-black transition-all">
                Lamsah
              </span>
              <span className="italic font-extralight text-black/50">
                Mirror
              </span>
            </Link>
          </div>

          {/* Right: Actions */}
          <div className="flex-1 flex justify-end items-center gap-5 md:gap-8">
            {/* Search Link */}
            <Link to="/search" className="hover:scale-110 transition-transform">
              <HiOutlineMagnifyingGlass className="text-2xl" />
            </Link>
            
            {/* Order History (Since it's Open Source/No Login) */}
            <Link 
              to="/order-history" 
              className="hover:scale-110 transition-transform flex items-center gap-1 group"
              title="Order History"
            >
              <HiOutlineUser className="text-2xl" />
              <span className="hidden xl:block text-[9px] font-bold uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">
                Orders
              </span>
            </Link>

            {/* Shopping Bag with Badge */}
            <Link to="/cart" className="relative group">
              <HiOutlineShoppingBag className="text-2xl group-hover:scale-110 transition-transform" />
              {productsInCart && productsInCart.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-black text-white text-[8px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                  {productsInCart.length}
                </span>
              )}
            </Link>
          </div>
        </div>
      </header>

      {/* Hero section ab bilkul is header ke foran baad shuru hoga.
          Aapko kisi extra spacer div ki zaroorat nahi hai.
      */}

      <SidebarMenu 
        isSidebarOpen={isSidebarOpen} 
        setIsSidebarOpen={setIsSidebarOpen} 
      />
    </>
  );
};

export default Header;