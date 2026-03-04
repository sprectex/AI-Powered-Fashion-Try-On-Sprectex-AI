import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ShoppingBag, Check, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAppDispatch } from "../hooks";
import { addProductToTheCart } from "../features/cart/cartSlice";
import toast from "react-hot-toast";

interface Product {
  id: number;
  title: string;
  price: string;
  image: string;
  category: string;
}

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

  const visibleProducts = showAll ? products : products.slice(0, 3);

  const handleAddToCart = (product: Product) => {
    // Redux Action Dispatch
    dispatch(addProductToTheCart({
      id: product.id,
      title: product.title,
      price: product.price, // Number ya string depend karta hai aapke slice par
      image: product.image,
      quantity: 1,
      stock: true
    }));

    // Show Local Animation Toast
    setCartToast({ show: true, name: product.title });
    setTimeout(() => setCartToast({ show: false, name: "" }), 3000);

    // Show Global Toast
    toast.success(`${product.title} added to bag!`);
  };

  const handleTryOn = (product: Product) => {
    navigate("/quick-try-on", { state: { product } });
  };

  return (
    <section className="w-full py-32 bg-[#f2e8da] relative">
      <div className="max-w-[1440px] mx-auto px-6 md:px-12">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-end mb-20 gap-8">
          <div className="max-w-2xl">
            <span className="text-[10px] font-bold tracking-[0.5em] text-black/40 uppercase mb-4 block">
              Curated Selection
            </span>
            <h2 className="text-6xl md:text-7xl font-serif text-black leading-tight tracking-tighter">
              The Autumn <br /> <span className="italic font-light text-black/70">Collection</span>
            </h2>
          </div>
        </div>

        {/* Grid Container */}
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-x-12 gap-y-20">
          <AnimatePresence mode="popLayout">
            {visibleProducts.map((product) => (
              <motion.div
                key={product.id}
                layout
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                className="group"
              >
                <div className="relative aspect-[3/4] overflow-hidden bg-[#ebe1d1] mb-8">
                  <img
                    src={`/assets/${product.image}`}
                    alt={product.title}
                    className="w-full h-full object-cover transition-transform duration-[1.5s] group-hover:scale-110"
                  />

                  {/* Action Buttons Overlay */}
                  <div className="absolute inset-x-0 bottom-0 p-4 translate-y-full group-hover:translate-y-0 transition-transform duration-500 flex flex-col gap-2">
                    <button 
                      onClick={() => handleAddToCart(product)}
                      className="w-full bg-black text-white py-4 text-[10px] font-bold uppercase tracking-[0.2em] flex items-center justify-center gap-2 hover:bg-neutral-800 transition-colors"
                    >
                      <ShoppingBag size={14} /> Add to Cart
                    </button>
                    
                    <button 
                      onClick={() => handleTryOn(product)}
                      className="w-full bg-white text-black py-4 text-[10px] font-bold uppercase tracking-[0.2em] flex items-center justify-center gap-2 hover:bg-neutral-100 transition-colors shadow-lg"
                    >
                      <Sparkles size={14} className="text-amber-500" /> Virtual Try-On
                    </button>
                  </div>
                </div>

                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-2xl font-serif text-black mb-1">{product.title}</h3>
                    <p className="text-[10px] font-bold text-black/30 tracking-widest uppercase">{product.category}</p>
                  </div>
                  <p className="text-xl font-light text-black">${product.price}</p>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* View More Button */}
        <div className="mt-32 text-center">
          <button 
            onClick={() => setShowAll(!showAll)}
            className="text-[11px] font-bold tracking-[0.4em] uppercase border-b-2 border-black pb-2 hover:opacity-50 transition-all"
          >
            {showAll ? "Show Less" : "Discover Full Collection"}
          </button>
        </div>
      </div>

      {/* TOAST NOTIFICATION */}
      <AnimatePresence>
        {cartToast.show && (
          <motion.div 
            initial={{ y: 100, x: "-50%", opacity: 0 }}
            animate={{ y: -40, x: "-50%", opacity: 1 }}
            exit={{ y: 100, x: "-50%", opacity: 0 }}
            className="fixed bottom-0 left-1/2 z-50 bg-black text-white px-8 py-4 rounded-full flex items-center gap-4 shadow-2xl min-w-[320px] justify-center"
          >
            <div className="bg-green-500 rounded-full p-1">
              <Check size={12} className="text-white" />
            </div>
            <span className="text-[11px] font-bold tracking-widest uppercase">
              {cartToast.name} Added to Bag
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

export default HomeCollectionSection;