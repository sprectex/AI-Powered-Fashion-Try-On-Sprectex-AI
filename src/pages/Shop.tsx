import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ShoppingBag, Check, Sparkles, Heart } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAppDispatch } from "../hooks"; // Hook import karein
import { addProductToTheCart } from "../features/cart/cartSlice"; // Action import karein
import toast from "react-hot-toast";
import customFetch from "../axios/custom";
import { HOME_COLLECTION_PRODUCTS } from "../components/HomeCollectionSection";
import { productToCartStockFields } from "../utils/stock";
import { isItemSaved, toggleSavedItem } from "../utils/savedItems";

interface Product {
  id: number | string;
  title: string;
  price: string;
  image: string;
  category: string;
  images?: string[];
  description?: string;
  stock?: number | boolean;
  is_active?: boolean;
}

/** 12 items  -  keep in sync with Search (Shop + Home = 18). */
export const SHOP_PAGE_PRODUCTS: Product[] = [
  // TRADITIONAL WEAR
  {
    id: 10,
    title: "Royal Pink Frok",
    price: "350",
    image: "pinkfrok.png",
    category: "TRADITIONAL WEAR",
    description:
      "Tiered frok in vivid pink with ornate accents - statement traditional wear for weddings and festive calendars.",
  },
  {
    id: 11,
    title: "Embellished Maksi",
    price: "180",
    image: "Premium.png",
    category: "TRADITIONAL WEAR",
    description:
      "Embellished maksi with controlled shine and a structured bodice - grandeur that still lets you move comfortably.",
  },
  {
    id: 12,
    title: "Classic Lehnga",
    price: "550",
    image: "lehnga.png",
    category: "TRADITIONAL WEAR",
    description:
      "Layered lehnga with rich volume and a timeless silhouette - the reception look you will wear on repeat.",
  },
  // FORMAL WEAR
  {
    id: 13,
    title: "Midnight Tuxedo",
    price: "499",
    image: "greylong.png",
    category: "FORMAL WEAR",
    description:
      "Tailored midnight tux with satin lapels - sharp lines for galas, dinners, and black-tie evenings.",
  },
  {
    id: 14,
    title: "White Blazer",
    price: "145",
    image: "white.png",
    category: "FORMAL WEAR",
    description:
      "Crisp white blazer with a relaxed structure - pairs with denim or tailored trousers for elevated daytime dressing.",
  },
  {
    id: 15,
    title: "Charcoal Wool Blazer",
    price: "275",
    image: "blue.png",
    category: "FORMAL WEAR",
    description:
      "Deep charcoal wool blazer - warm enough for commutes, polished enough for after-work plans.",
  },
  // CASUAL WEAR
  {
    id: 16,
    title: "Linen Day Dress",
    price: "120",
    image: "kurti1.png",
    category: "CASUAL WEAR",
    description:
      "Light linen dress with an airy line - effortless for warm days, markets, and weekend travel.",
  },
  {
    id: 17,
    title: "Minimalist Tunic",
    price: "95",
    image: "kurti4.png",
    category: "CASUAL WEAR",
    description:
      "Minimal tunic with quiet detailing - the easy piece that still feels considered.",
  },
  {
    id: 18,
    title: "Knitted Cardigan",
    price: "110",
    image: "kurti3.png",
    category: "CASUAL WEAR",
    description:
      "Cozy knit with clean edges - layer over dresses or tees when the evening cools.",
  },
  // PARTY WEAR
  {
    id: 19,
    title: "Sequined Bodycon Dress",
    price: "299",
    image: "blackbodycon.png",
    category: "PARTY WEAR",
    description:
      "Sequined bodycon that catches every light - built for celebrations that run past midnight.",
  },
  {
    id: 20,
    title: "Emerald Velvet Wrap",
    price: "380",
    image: "redvelvet.png",
    category: "PARTY WEAR",
    description:
      "Jewel-toned velvet wrap with a plush drape - winter parties and formal tables alike.",
  },
  {
    id: 21,
    title: "Ivory Satin Blouse",
    price: "420",
    image: "Silk.png",
    category: "PARTY WEAR",
    description:
      "Ivory satin blouse with liquid movement - elevates skirts, trousers, or layered under tailoring.",
  },
];

type ShopProductCardProps = {
  product: Product;
  onAddToCart: (product: Product) => void;
  onTryOn: (product: Product) => void;
};

const ShopProductCard: React.FC<ShopProductCardProps> = ({
  product,
  onAddToCart,
  onTryOn,
}) => {
  const gallery = product.images?.length ? product.images : [product.image];
  const [activeIdx, setActiveIdx] = useState(0);
  const [saved, setSaved] = useState(() => isItemSaved(product.id));
  const displayFile = gallery[Math.min(activeIdx, gallery.length - 1)];
  const src = displayFile.startsWith("/assets/") ? displayFile : `/assets/${displayFile}`;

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
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="group"
    >
      <div className="relative aspect-[3/4] overflow-hidden bg-[#e2dfd8] mb-8">
        <img
          src={src}
          alt={product.title}
          className="w-full h-full object-cover transition-transform duration-[1.5s] group-hover:scale-110"
        />

        <button
          type="button"
          onClick={onToggleSave}
          aria-label={saved ? "Remove from saved items" : "Add to saved items"}
          className={`absolute right-3 top-3 z-[2] flex h-10 w-10 items-center justify-center rounded-full border transition-colors ${
            saved
              ? "border-[#5c3d4a]/40 bg-[#f3ecef] text-[#5c3d4a]"
              : "border-black/10 bg-white/90 text-black/70 hover:bg-white"
          }`}
        >
          <Heart size={16} fill={saved ? "currentColor" : "none"} />
        </button>

        {gallery.length > 1 && (
          <div
            className="absolute top-3 left-0 right-0 flex justify-center gap-1.5 z-[1] pointer-events-none"
          >
            {gallery.map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`View image ${i + 1}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveIdx(i);
                }}
                className={`pointer-events-auto h-1.5 rounded-full transition-all ${
                  activeIdx === i ? "w-6 bg-white" : "w-1.5 bg-white/50 hover:bg-white/80"
                }`}
              />
            ))}
          </div>
        )}

        <div className="absolute inset-x-0 bottom-0 p-4 translate-y-full group-hover:translate-y-0 transition-transform duration-500 flex flex-col gap-2">
          <button
            onClick={() => onAddToCart(product)}
            className="w-full bg-black text-white py-4 text-[10px] font-bold uppercase tracking-[0.2em] flex items-center justify-center gap-2 hover:bg-neutral-800 transition-colors"
          >
            <ShoppingBag size={14} /> Add to Cart
          </button>

          <button
            onClick={() => onTryOn(product)}
            className="w-full bg-white text-black py-4 text-[10px] font-bold uppercase tracking-[0.2em] flex items-center justify-center gap-2 hover:bg-neutral-100 transition-colors shadow-lg"
          >
            <Sparkles size={14} className="text-amber-500" /> Virtual Try-On
          </button>
        </div>
      </div>

      <div className="flex justify-between items-start">
        <div>
          <h4 className="text-xl font-sans font-medium text-black mb-1">{product.title}</h4>
          <p className="text-[9px] font-bold text-black/30 tracking-widest uppercase">{product.category}</p>
        </div>
        <p className="text-lg font-light text-black">${product.price.replace("$", "")}</p>
      </div>
    </motion.div>
  );
};

const Shop = () => {
  const [cartToast, setCartToast] = useState<{show: boolean, name: string}>({ show: false, name: "" });
  const [products, setProducts] = useState<Product[]>(SHOP_PAGE_PRODUCTS);
  const navigate = useNavigate();
  const dispatch = useAppDispatch(); // Initialize dispatch
  const homeIds = useMemo(
    () => new Set(HOME_COLLECTION_PRODUCTS.map((p) => Number(p.id))),
    []
  );
  const shopOnlyProducts = useMemo(
    () => products.filter((p) => !homeIds.has(Number(p.id))),
    [products, homeIds]
  );
  const categories = useMemo(
    () => Array.from(new Set(shopOnlyProducts.map((p) => p.category))).sort(),
    [shopOnlyProducts]
  );

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const { data } = await customFetch.get<Product[]>("/products");
        if (Array.isArray(data) && data.length > 0) {
          setProducts(data);
        }
      } catch {
        // Keep static list fallback.
      }
    };
    fetchProducts();
  }, []);

  const handleAddToCart = (product: Product) => {
    // 1. Redux store mein product bhejein
    dispatch(addProductToTheCart({
      id: product.id,
      title: product.title,
      price: product.price.replace('$', ''), // Price se $ sign hata kar bhejein calculation ke liye
      image: product.image.replace('/assets/', ''), // Sirf image name bhejein
      quantity: 1,
      ...productToCartStockFields(product),
    }));

    // 2. Local Toast animation
    setCartToast({ show: true, name: product.title });
    setTimeout(() => setCartToast({ show: false, name: "" }), 3000);

    // 3. Global Toast notification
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
    <div className="w-full min-h-screen bg-[#eceae6] pt-20 pb-20">
      <div className="max-w-[1440px] mx-auto px-6 md:px-12">
        <div className="mb-20 text-center">
          <span className="text-[10px] font-bold tracking-[0.5em] text-black/40 uppercase mb-4 block">AI Mirror Shop</span>
          <h2 className="text-6xl md:text-8xl font-sans font-semibold text-black leading-tight tracking-tighter">
            Our <span className="font-light text-black/70">Categories</span>
          </h2>
        </div>

        {categories.map((cat) => (
          <div key={cat} className="mb-32">
            <div className="flex items-center gap-4 mb-12">
              <h3 className="text-sm font-bold tracking-[0.3em] uppercase whitespace-nowrap">{cat}</h3>
              <div className="h-[1px] w-full bg-black/10"></div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-x-12 gap-y-20">
              {shopOnlyProducts.filter((p) => p.category === cat).map((product) => (
                <ShopProductCard
                  key={product.id}
                  product={product}
                  onAddToCart={handleAddToCart}
                  onTryOn={handleTryOn}
                />
              ))}
            </div>
          </div>
        ))}
      </div>

      <AnimatePresence>
        {cartToast.show && (
          <motion.div 
            initial={{ y: 100, x: "-50%", opacity: 0 }} 
            animate={{ y: -40, x: "-50%", opacity: 1 }} 
            exit={{ y: 100, x: "-50%", opacity: 0 }} 
            className="fixed bottom-0 left-1/2 z-50 bg-black text-white px-8 py-4 rounded-full flex items-center gap-4 shadow-2xl min-w-[320px] justify-center font-sans"
          >
            <div className="bg-green-500 rounded-full p-1"><Check size={12} className="text-white" /></div>
            <span className="text-[11px] font-bold tracking-widest uppercase">{cartToast.name} Added to Bag</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Shop;