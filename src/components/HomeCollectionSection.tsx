import React, { forwardRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ShoppingBag, Check, Heart } from "lucide-react";
import { useAppDispatch } from "../hooks";
import { addProductToTheCart } from "../features/cart/cartSlice";
import toast from "react-hot-toast";
import { isItemSaved, toggleSavedItem } from "../utils/savedItems";
import { selectOutfitForStudio } from "../utils/aiMirrorStudioBridge";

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

// 2. DATA ARRAY — new try-on catalogue looks
export const HOME_COLLECTION_PRODUCTS: Product[] = [
  {
    id: 1,
    title: "Blue Bloom Midi",
    price: "189",
    image: "dress-floral-midi.png",
    category: "CASUAL WEAR",
    description:
      "Cream midi with blue floral print, square neck, and puff sleeves — cottagecore ease for daytime plans.",
  },
  {
    id: 2,
    title: "Noir Wrap Midi",
    price: "219",
    image: "dress-black-wrap.png",
    category: "PARTY WEAR",
    description:
      "Black wrap midi with square neck, puff sleeves, and a side tie — sharp evening silhouette.",
  },
  {
    id: 3,
    title: "Lilac Lace Midi",
    price: "229",
    image: "dress-lilac-lace.png",
    category: "PARTY WEAR",
    description:
      "Lavender midi with ruffled collar, lace bodice panels, and a cascading side ruffle.",
  },
  {
    id: 4,
    title: "Taupe Long Coat",
    price: "349",
    image: "coat-taupe-long.png",
    category: "FORMAL WEAR",
    description:
      "Tailored taupe longline coat with notched lapels and hourglass waist — structured layering.",
  },
  {
    id: 5,
    title: "Mauve Cascade Gown",
    price: "329",
    image: "dress-mauve-maxi.png",
    category: "PARTY WEAR",
    description:
      "Dusty-pink floor-length gown with bishop sleeves and cascade ruffle — soft formal drama.",
  },
  {
    id: 6,
    title: "Blush & Sky Co-ord",
    price: "279",
    image: "set-pink-blue-co-ord.png",
    category: "FORMAL WEAR",
    description:
      "Pink pleated blouse with pearl buttons and floral embroidery, paired with a powder-blue cascade maxi skirt.",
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
      <div className="relative mb-6 aspect-[3/4] overflow-hidden bg-black shadow-sm md:mb-8">
        <img
          src={`/assets/${displayFile}`}
          alt={product.title}
          className="h-full w-full object-contain transition-transform duration-[1.5s] md:group-hover:scale-105"
        />

        <button
          type="button"
          onClick={onToggleSave}
          aria-label={saved ? "Remove from saved items" : "Add to saved items"}
          className={`absolute right-3 top-3 z-[2] flex h-9 w-9 items-center justify-center rounded-full border md:h-10 md:w-10 ${
            saved
              ? "border-gold/50 bg-gold/20 text-gold"
              : "border-white/20 bg-black/50 text-zinc-200"
          }`}
        >
          <Heart size={15} fill={saved ? "currentColor" : "none"} />
        </button>

        {gallery.length > 1 && (
          <div
            className="absolute top-3 left-0 right-0 z-[1] flex justify-center gap-1.5"
            onClick={(e) => e.stopPropagation()}
          >
            {gallery.map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`View image ${i + 1}`}
                onClick={() => setActiveIdx(i)}
                className={`h-1.5 rounded-full ${
                  activeIdx === i ? "w-6 bg-gold" : "w-1.5 bg-white/40"
                }`}
              />
            ))}
          </div>
        )}

        <div className="absolute inset-x-0 bottom-0 flex translate-y-0 flex-col gap-2 bg-gradient-to-t from-black/80 via-black/30 to-transparent p-3 md:translate-y-full md:p-4 md:group-hover:translate-y-0">
          <button
            onClick={() => onAddToCart(product)}
            className="flex w-full items-center justify-center gap-2 bg-obsidian py-3 text-[9px] font-bold uppercase tracking-[0.2em] text-zinc-100 md:py-4 md:text-[10px]"
          >
            <ShoppingBag size={14} /> Add to Cart
          </button>

          <button
            onClick={() => onTryOn(product)}
            className="flex w-full items-center justify-center gap-2 bg-gold py-3 text-[9px] font-bold uppercase tracking-[0.2em] text-obsidian md:py-4 md:text-[10px]"
          >
            Virtual Try-On
          </button>
        </div>
      </div>

      <div className="flex justify-between items-start gap-4">
        <div className="flex-1">
          <h3 className="mb-1 text-xl font-sans font-medium leading-tight text-zinc-100 md:text-2xl">{product.title}</h3>
          <p className="text-[9px] font-bold uppercase tracking-widest text-zinc-500 md:text-[10px]">
            {product.category}
          </p>
        </div>
        <p className="text-lg font-light text-gold md:text-xl">${product.price}</p>
      </div>
    </motion.div>
  );
});

CollectionProductCard.displayName = "CollectionProductCard";

const HomeCollectionSection: React.FC = () => {
  const [showAll, setShowAll] = useState(false);
  const [cartToast, setCartToast] = useState<{show: boolean, name: string}>({ show: false, name: "" });
  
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
    selectOutfitForStudio({
      id: product.id,
      name: product.title,
      image: product.image,
      hem: "hip",
    });
    toast.success(`Selected ${product.title} — scroll to studio & upload your photo`);
  };

  return (
    <section className="relative w-full max-w-[100vw] overflow-x-hidden bg-obsidian py-16 md:py-32">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 md:px-12">
        
        {/* Header Section */}
        <div className="mb-12 md:mb-20">
          <span className="mb-3 block text-[9px] font-bold uppercase tracking-[0.4em] text-gold md:mb-4 md:text-[10px] md:tracking-[0.5em]">
            Try-On Catalogue
          </span>
          <h2 className="text-4xl font-sans font-semibold leading-tight tracking-tighter text-zinc-100 sm:text-5xl md:text-7xl">
            Choose a look <br /> 
            <span className="font-light text-gold">Try it on</span>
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
            className="fixed bottom-0 left-1/2 z-50 bg-black text-white px-6 py-3 rounded-full flex items-center gap-3 shadow-2xl w-[90%] max-w-[320px] justify-center font-sans"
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