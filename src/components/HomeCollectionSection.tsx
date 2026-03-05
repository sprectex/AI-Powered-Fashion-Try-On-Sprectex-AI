import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ShoppingBag, Check, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAppDispatch } from "../hooks";
import { addProductToTheCart } from "../features/cart/cartSlice";
import toast from "react-hot-toast";

// 1. INTERFACE DEFINITION
interface Product {
  id: number;
  title: string;
  price: string;
  image: string;
  category: string;
}

// 2. DATA ARRAY (Defined outside to avoid ReferenceError)
const products: Product[] = [
  { id: 1, title: "Ethereal Elegance", price: "329", image: "Elegance.png", category: "COUTURE" },
  { id: 2, title: "Summer Zest Embroidered Kurti", price: "249", image: "kurti2.png", category: "ETHNIC" },
  { id: 3, title: "Professional Grace", price: "199", image: "office.png", category: "ESSENTIALS" },
  { id: 4, title: "Midnight Elegance", price: "450", image: "chiffon.png", category: "COUTURE" },
  { id: 5, title: "Urban Elegance Skirt Set", price: "180", image: "skirt.png", category: "ESSENTIALS" },
  { id: 6, title: "Embroidered Shalwar Kameez", price: "299", image: "kameez.png", category: "ETHNIC" },
];

const HomeCollectionSection: React.FC = () => {
  const [showAll, setShowAll] = useState(false);
  const [cartToast, setCartToast] = useState<{show: boolean, name: string}>({ show: false, name: "" });
  
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  // Logic to show 3 or all products
  const visibleProducts = showAll ? products : products.slice(0, 3);

  const handleAddToCart = (product: Product) => {
    dispatch(addProductToTheCart({
      id: product.id,
      title: product.title,
      price: product.price, 
      image: product.image,
      quantity: 1,
      stock: true
    }));

    setCartToast({ show: true, name: product.title });
    setTimeout(() => setCartToast({ show: false, name: "" }), 3000);
    toast.success(`${product.title} added to bag!`);
  };

  const handleTryOn = (product: Product) => {
    navigate("/quick-try-on", { state: { product } });
  };

  return (
    <section className="w-full py-16 md:py-32 bg-[#f2e8da] relative overflow-hidden">
      <div className="max-w-[1440px] mx-auto px-6 md:px-12">
        
        {/* Header Section */}
        <div className="mb-12 md:mb-20">
          <span className="text-[9px] md:text-[10px] font-bold tracking-[0.4em] md:tracking-[0.5em] text-black/40 uppercase mb-3 md:mb-4 block">
            Curated Selection
          </span>
          <h2 className="text-4xl sm:text-5xl md:text-7xl font-serif text-black leading-tight tracking-tighter">
            The Autumn <br /> 
            <span className="italic font-light text-black/70">Collection</span>
          </h2>
        </div>

        {/* Product Grid - Responsive Columns */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 md:gap-x-12 gap-y-12 md:gap-y-20">
          <AnimatePresence mode="popLayout">
            {visibleProducts.map((product) => (
              <motion.div
                key={product.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                viewport={{ once: true }}
                className="group"
              >
                {/* Image & Buttons Overlay */}
                <div className="relative aspect-[3/4] overflow-hidden bg-[#ebe1d1] mb-6 md:mb-8 shadow-sm">
                  <img
                    src={`/assets/${product.image}`}
                    alt={product.title}
                    className="w-full h-full object-cover transition-transform duration-[1.5s] md:group-hover:scale-110"
                  />

                  {/* Buttons: Visible on Mobile, Hover on Desktop */}
                  <div className="absolute inset-x-0 bottom-0 p-3 md:p-4 translate-y-0 md:translate-y-full md:group-hover:translate-y-0 transition-transform duration-500 flex flex-col gap-2 bg-gradient-to-t from-black/40 via-black/5 to-transparent md:bg-none">
                    <button 
                      onClick={() => handleAddToCart(product)}
                      className="w-full bg-black text-white py-3 md:py-4 text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] flex items-center justify-center gap-2 hover:bg-neutral-800 transition-colors"
                    >
                      <ShoppingBag size={14} /> Add to Cart
                    </button>
                    
                    <button 
                      onClick={() => handleTryOn(product)}
                      className="w-full bg-white text-black py-3 md:py-4 text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] flex items-center justify-center gap-2 hover:bg-neutral-100 transition-colors shadow-lg"
                    >
                      <Sparkles size={14} className="text-amber-500" /> Virtual Try-On
                    </button>
                  </div>
                </div>

                {/* Product Data (Title & Price) */}
                <div className="flex justify-between items-start gap-4">
                  <div className="flex-1">
                    <h3 className="text-xl md:text-2xl font-serif text-black mb-1 leading-tight">
                      {product.title}
                    </h3>
                    <p className="text-[9px] md:text-[10px] font-bold text-black/30 tracking-widest uppercase">
                      {product.category}
                    </p>
                  </div>
                  <p className="text-lg md:text-xl font-light text-black">${product.price}</p>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Action: Discover More */}
        <div className="mt-16 md:mt-32 text-center">
          <button 
            onClick={() => setShowAll(!showAll)}
            className="text-[10px] md:text-[11px] font-bold tracking-[0.3em] md:tracking-[0.4em] uppercase border-b-2 border-black pb-2 hover:opacity-50 transition-all"
          >
            {showAll ? "Show Less" : "Discover Full Collection"}
          </button>
        </div>
      </div>

      {/* CUSTOM TOAST */}
      <AnimatePresence>
        {cartToast.show && (
          <motion.div 
            initial={{ y: 100, x: "-50%", opacity: 0 }}
            animate={{ y: -20, x: "-50%", opacity: 1 }}
            exit={{ y: 100, x: "-50%", opacity: 0 }}
            className="fixed bottom-0 left-1/2 z-50 bg-black text-white px-6 py-3 rounded-full flex items-center gap-3 shadow-2xl w-[90%] max-w-[320px] justify-center"
          >
            <div className="bg-green-500 rounded-full p-1">
              <Check size={10} className="text-white" />
            </div>
            <span className="text-[9px] md:text-[10px] font-bold tracking-widest uppercase truncate">
              {cartToast.name} Added
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

export default HomeCollectionSection;