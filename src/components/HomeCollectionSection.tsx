import React, { forwardRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Heart } from "lucide-react";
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
  {
    id: 7,
    title: "Sky Shirt Dress",
    price: "199",
    image: "dress-sky-shirt.png",
    category: "CASUAL WEAR",
    description:
      "Powder-blue shirt dress with a waist tie and tiered hem — easy daytime polish.",
  },
  {
    id: 8,
    title: "Crimson Velvet Gown",
    price: "389",
    image: "redvelvet.png",
    category: "PARTY WEAR",
    description:
      "Off-shoulder red velvet gown with a draped bodice and a long train for evening events.",
  },
  {
    id: 9,
    title: "Blush Tulle Gown",
    price: "359",
    image: "pinkfrok.png",
    category: "PARTY WEAR",
    description:
      "Soft pink tulle gown with a fitted bodice and full skirt — light, romantic volume.",
  },
  {
    id: 10,
    title: "Noir Column Dress",
    price: "249",
    image: "blackbodycon.png",
    category: "PARTY WEAR",
    description:
      "Black long-sleeve column dress with a square neck — clean line for night plans.",
  },
  {
    id: 11,
    title: "Ivory Silk Wrap",
    price: "299",
    image: "Silk.png",
    category: "FORMAL WEAR",
    description:
      "Ivory silk wrap gown with bishop sleeves and a waist sash — fluid formal drape.",
  },
  {
    id: 12,
    title: "Pearl Blazer Dress",
    price: "269",
    image: "white.png",
    category: "FORMAL WEAR",
    description:
      "White double-breasted blazer dress with gold buttons — sharp tailoring in a short line.",
  },
  {
    id: 13,
    title: "Emerald Lehenga",
    price: "429",
    image: "lehnga.png",
    category: "FORMAL WEAR",
    description:
      "Emerald lehenga with gold embroidery, cropped blouse, and a full flared skirt.",
  },
  {
    id: 14,
    title: "Azure Long Coat",
    price: "339",
    image: "blue.png",
    category: "FORMAL WEAR",
    description:
      "Structured azure long coat with notched lapels — a cool layer over evening looks.",
  },
];

type CollectionProductCardProps = {
  product: Product;
  onTryOn: (product: Product) => void;
};

const CollectionProductCard = forwardRef<HTMLDivElement, CollectionProductCardProps>(
  function CollectionProductCard({ product, onTryOn }, ref) {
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
      <div className="relative mb-6 aspect-[3/4] overflow-hidden bg-[#fff5f6] shadow-sm md:mb-8">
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
            onClick={() => onTryOn(product)}
            className="flex w-full items-center justify-center gap-2 bg-gold py-3 text-[9px] font-bold uppercase tracking-[0.2em] text-white md:py-4 md:text-[10px]"
          >
            Try this look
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
        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-gold">Sample look</p>
      </div>
    </motion.div>
  );
});

CollectionProductCard.displayName = "CollectionProductCard";

const HomeCollectionSection: React.FC = () => {
  const [showAll, setShowAll] = useState(false);

  // Show two rows first, then the full collection
  const visibleProducts = showAll ? HOME_COLLECTION_PRODUCTS : HOME_COLLECTION_PRODUCTS.slice(0, 6);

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
    <section className="section-pad relative w-full max-w-[100vw] overflow-x-hidden bg-white">
      <div className="page-wrap">
        
        {/* Header Section */}
        <div className="mb-16 max-w-3xl md:mb-20">
          <span className="section-label mb-5 block">
            Sample catalogue
          </span>
          <h2 className="section-title">
            Demo looks <span className="font-light text-gold">for try-on</span>
          </h2>
          <p className="section-subtitle mt-6 max-w-xl">
            These garments are examples only. They show how a brand catalogue appears inside Sprectex AI. Nothing here is for sale.
          </p>
        </div>

        {/* Product Grid - Responsive Columns */}
        <div className="grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2 md:gap-x-10 lg:grid-cols-3 lg:gap-y-20">
          <AnimatePresence mode="popLayout">
            {visibleProducts.map((product) => (
              <CollectionProductCard
                key={product.id}
                product={product}
                onTryOn={handleTryOn}
              />
            ))}
          </AnimatePresence>
        </div>

        {/* Action: Discover More */}
        <div className="mt-20 text-center md:mt-28">
          <button 
            onClick={() => setShowAll(!showAll)}
            className="text-[11px] font-bold tracking-[0.28em] uppercase border-b-2 border-black pb-2 hover:opacity-50 transition-all"
          >
            {showAll ? "Show Less" : "Discover Full Collection"}
          </button>
        </div>
      </div>
    </section>
  );
};

export default HomeCollectionSection;