import React, { forwardRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ShoppingBag, Check, Sparkles, Heart } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAppDispatch } from "../hooks";
import { addProductToTheCart } from "../features/cart/cartSlice";
import toast from "react-hot-toast";
import { isItemSaved, toggleSavedItem } from "../utils/savedItems";

// 1. INTERFACE DEFINITION
interface Product {
  id: number;
  title: string;
  price: string;
  image: string;
  category: string;
  images?: string[];
  description?: string;
}

// 2. DATA ARRAY (6 curated home pieces; Search merges with Shop = 18 total)
export const HOME_COLLECTION_PRODUCTS: Product[] = [
  {
    id: 1,
    title: "Ethereal Elegance",
    price: "329",
    image: "Elegance.png",
    category: "PARTY WEAR",
    description:
      "Floor-sweeping evening piece with sculptural drape - made for candlelit rooms, cameras, and quiet luxury.",
  },
  {
    id: 2,
    title: "Summer Zest Embroidered Kurti",
    price: "249",
    image: "kurti2.png",
    category: "CASUAL WEAR",
    description:
      "Sun-washed kurti with playful embroidery - breathable color for markets, lunches, and long summer days.",
  },
  {
    id: 3,
    title: "PJ Set",
    price: "199",
    image: "pj.png",
    category: "CASUAL WEAR",
    images: ["pj.png", "pj-1.png"],
    description:
      "Coordinated PJ set in soft fabric with tailored piping - rest-day polish that still feels like a retreat.",
  },
  {
    id: 4,
    title: "Midnight Elegance",
    price: "450",
    image: "chiffon.png",
    category: "TRADITIONAL WEAR",
    images: ["chiffon.png", "chiffon-1.png", "chiffon-2.png"],
    description:
      "Sheer-tiered chiffon in deep tones - movement and mist for formal teas and moonlit occasions.",
  },
  {
    id: 5,
    title: "Urban Elegance Skirt Set",
    price: "180",
    image: "skirt.png",
    category: "FORMAL WEAR",
    description:
      "Modern skirt co-ord with sharp proportion - from gallery openings to rooftop dinners without a wardrobe change.",
  },
  {
    id: 6,
    title: "Chiffon Long Frock",
    price: "299",
    image: "lalic.png",
    category: "PARTY WEAR",
    images: ["lalic.png", "lalic-1.png"],
    description:
      "Light chiffon long frock with refined detailing - fluid length for evenings and celebrations.",
  },
];

type CollectionProductCardProps = {
  product: Product;
  onAddToCart: (product: Product) => void;
  onTryOn: (product: Product) => void;
};

const CollectionProductCard = forwardRef<HTMLDivElement, CollectionProductCardProps>(
  function CollectionProductCard({ product, onAddToCart, onTryOn }, ref) {
  const gallery = product.images?.length ? product.images : [product.image];
  const [activeIdx, setActiveIdx] = useState(0);
  const [saved, setSaved] = useState(() => isItemSaved(product.id));
  const displayFile = gallery[Math.min(activeIdx, gallery.length - 1)];

  const onToggleSave = (e: React.MouseEvent) => {
    e.stopPropagation();
    const nowSaved = toggleSavedItem({
      id: product.id,
      title: product.title,
      image: displayFile,
      price: product.price,
      category: product.category,
    });
    setSaved(nowSaved);
    toast.success(nowSaved ? "Added to saved items" : "Removed from saved items");
  };

  return (
    <motion.div
      ref={ref}
      layout
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      viewport={{ once: true }}
      className="group"
    >
      <div className="relative aspect-[3/4] overflow-hidden bg-[#e2dfd8] mb-6 md:mb-8 shadow-sm">
        <img
          src={`/assets/${displayFile}`}
          alt={product.title}
          className="w-full h-full object-cover transition-transform duration-[1.5s] md:group-hover:scale-110"
        />

        <button
          type="button"
          onClick={onToggleSave}
          aria-label={saved ? "Remove from saved items" : "Add to saved items"}
          className={`absolute right-3 top-3 z-[2] flex h-9 w-9 items-center justify-center rounded-full border transition-colors md:h-10 md:w-10 ${
            saved
              ? "border-[#5c3d4a]/40 bg-[#f3ecef] text-[#5c3d4a]"
              : "border-black/10 bg-white/90 text-black/70 hover:bg-white"
          }`}
        >
          <Heart size={15} fill={saved ? "currentColor" : "none"} />
        </button>

        {gallery.length > 1 && (
          <div
            className="absolute top-3 left-0 right-0 flex justify-center gap-1.5 z-[1]"
            onClick={(e) => e.stopPropagation()}
          >
            {gallery.map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`View image ${i + 1}`}
                onClick={() => setActiveIdx(i)}
                className={`h-1.5 rounded-full transition-all ${
                  activeIdx === i ? "w-6 bg-white" : "w-1.5 bg-white/50 hover:bg-white/80"
                }`}
              />
            ))}
          </div>
        )}

        <div className="absolute inset-x-0 bottom-0 p-3 md:p-4 translate-y-0 md:translate-y-full md:group-hover:translate-y-0 transition-transform duration-500 flex flex-col gap-2 bg-gradient-to-t from-black/40 via-black/5 to-transparent md:bg-none">
          <button
            onClick={() => onAddToCart(product)}
            className="w-full bg-black text-white py-3 md:py-4 text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] flex items-center justify-center gap-2 hover:bg-neutral-800 transition-colors"
          >
            <ShoppingBag size={14} /> Add to Cart
          </button>

          <button
            onClick={() => onTryOn(product)}
            className="w-full bg-white text-black py-3 md:py-4 text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] flex items-center justify-center gap-2 hover:bg-neutral-100 transition-colors shadow-lg"
          >
            <Sparkles size={14} className="text-amber-500" /> Virtual Try-On
          </button>
        </div>
      </div>

      <div className="flex justify-between items-start gap-4">
        <div className="flex-1">
          <h3 className="text-xl md:text-2xl font-serif text-black mb-1 leading-tight">{product.title}</h3>
          <p className="text-[9px] md:text-[10px] font-bold text-black/30 tracking-widest uppercase">
            {product.category}
          </p>
        </div>
        <p className="text-lg md:text-xl font-light text-black">${product.price}</p>
      </div>
    </motion.div>
  );
});

CollectionProductCard.displayName = "CollectionProductCard";

const HomeCollectionSection: React.FC = () => {
  const [showAll, setShowAll] = useState(false);
  const [cartToast, setCartToast] = useState<{show: boolean, name: string}>({ show: false, name: "" });
  
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  // Logic to show 3 or all products
  const visibleProducts = showAll ? HOME_COLLECTION_PRODUCTS : HOME_COLLECTION_PRODUCTS.slice(0, 3);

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
    navigate("/quick-try-on", {
      state: {
        product: {
          id: product.id,
          title: product.title,
          category: product.category,
          price: product.price,
          image: product.image,
          ...(product.images?.length ? { images: product.images } : {}),
          ...(product.description ? { description: product.description } : {}),
        },
      },
    });
  };

  return (
    <section className="w-full max-w-[100vw] py-16 md:py-32 bg-[#eceae6] relative overflow-x-hidden">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 md:px-12">
        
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
              <CollectionProductCard
                key={product.id}
                product={product}
                onAddToCart={handleAddToCart}
                onTryOn={handleTryOn}
              />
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