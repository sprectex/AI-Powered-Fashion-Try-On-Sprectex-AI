import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { HiChevronUp } from "react-icons/hi2";
import { Search as SearchIcon, ShoppingBag, Sparkles, SlidersHorizontal } from "lucide-react";
import toast from "react-hot-toast";
import { useAppDispatch } from "../hooks";
import { addProductToTheCart } from "../features/cart/cartSlice";
import { type ShopCatalogProduct } from "../features/shop/shopSlice";
import { HOME_COLLECTION_PRODUCTS } from "../components/HomeCollectionSection";
import { SHOP_PAGE_PRODUCTS } from "./Shop";
import customFetch from "../axios/custom";
import { productToCartStockFields } from "../utils/stock";

/** Shop catalogue row + optional multi-image set from home. */
type SearchCatalogProduct = ShopCatalogProduct & {
  images?: string[];
  stock?: number | boolean;
  is_active?: boolean;
};

function toSearchCatalogProduct(p: {
  id: number;
  title: string;
  price: string;
  image: string;
  category: string;
  images?: string[];
  description?: string;
}): SearchCatalogProduct {
  const priceStr = p.price.trim().startsWith("$") ? p.price.trim() : `$${p.price.trim()}`;
  const raw = p.image.trim();
  const image =
    raw.startsWith("/assets/") || raw.startsWith("http")
      ? raw
      : `/assets/${raw.replace(/^\/?assets\//, "")}`;
  const base: SearchCatalogProduct = {
    id: p.id,
    title: p.title,
    price: priceStr,
    image,
    category: p.category,
    ...(p.description ? { description: p.description } : {}),
  };
  return p.images?.length ? { ...base, images: p.images } : base;
}

const SORT_OPTIONS = [
  { value: "default", label: "Featured" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "name", label: "Name A-Z" },
] as const;

type SortValue = (typeof SORT_OPTIONS)[number]["value"];

function parsePrice(price: string): number {
  return parseFloat(price.replace(/[$,]/g, "")) || 0;
}

/** Must exist under `public/assets/`  -  used if a catalogue path 404s. */
const FALLBACK_PRODUCT_IMAGE = "/assets/tshirt.png";

function productImageSrc(p: SearchCatalogProduct): string {
  const img = p.image.trim();
  if (img.startsWith("/assets/") || img.startsWith("http")) return img;
  if (img.startsWith("/")) return img;
  return `/assets/${img}`;
}

function sortChunk(chunk: SearchCatalogProduct[], sort: SortValue): SearchCatalogProduct[] {
  const arr = [...chunk];
  if (sort === "price-asc") {
    arr.sort((a, b) => parsePrice(a.price) - parsePrice(b.price));
  } else if (sort === "price-desc") {
    arr.sort((a, b) => parsePrice(b.price) - parsePrice(a.price));
  } else if (sort === "name") {
    arr.sort((a, b) => a.title.localeCompare(b.title));
  }
  return arr;
}

const Search = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const queryFromUrl = searchParams.get("query") ?? "";
  const categoryParam = (searchParams.get("category") ?? "all").toLowerCase();
  const sortParam = (searchParams.get("sort") ?? "default") as SortValue;
  const sort =
    SORT_OPTIONS.some((o) => o.value === sortParam) ? sortParam : "default";

  const [draftQuery, setDraftQuery] = useState(queryFromUrl);
  /** Raw /products API rows (empty if fetch failed — then we use static shop list like Shop.tsx). */
  const [apiShopProducts, setApiShopProducts] = useState<SearchCatalogProduct[]>([]);

  const homeIds = useMemo(
    () => new Set(HOME_COLLECTION_PRODUCTS.map((p) => Number(p.id))),
    []
  );

  useEffect(() => {
    const fetchShopProducts = async () => {
      try {
        const { data } = await customFetch.get<
          Array<{
            id: number | string;
            title: string;
            price: string;
            image: string;
            category: string;
            images?: string[];
            description?: string;
            stock?: number | boolean;
            is_active?: boolean;
          }>
        >("/products");
        if (Array.isArray(data)) {
          const mapped = data
            .map((p) => ({
              ...toSearchCatalogProduct({
                ...p,
                id: typeof p.id === "number" ? p.id : Number(p.id) || 0,
              }),
              stock: p.stock,
              is_active: p.is_active,
            }))
            .filter((p) => p.id !== 0);
          setApiShopProducts(mapped);
        }
      } catch {
        setApiShopProducts([]);
      }
    };
    fetchShopProducts();
  }, []);

  const searchCatalog = useMemo(() => {
    const homeRows = HOME_COLLECTION_PRODUCTS.map(toSearchCatalogProduct);
    const shopSource: SearchCatalogProduct[] =
      apiShopProducts.length > 0
        ? apiShopProducts
        : SHOP_PAGE_PRODUCTS.map((p) =>
            toSearchCatalogProduct({
              id: typeof p.id === "number" ? p.id : Number(p.id) || 0,
              title: p.title,
              price: p.price,
              image: p.image.replace(/^\/?assets\//, ""),
              category: p.category,
              ...(p.images?.length ? { images: p.images } : {}),
              ...(p.description ? { description: p.description } : {}),
            })
          ).filter((p) => p.id !== 0);

    const shopOnlyRows = shopSource.filter((p) => !homeIds.has(Number(p.id)));
    return [...homeRows, ...shopOnlyRows];
  }, [apiShopProducts, homeIds]);

  const categoryChips = useMemo(
    () => ["All", ...Array.from(new Set(searchCatalog.map((p) => p.category))).sort()],
    [searchCatalog]
  );
  const catalogOrder = useMemo(
    () => new Map(searchCatalog.map((p, i) => [p.id, i])),
    [searchCatalog]
  );

  useEffect(() => {
    setDraftQuery(queryFromUrl);
  }, [queryFromUrl]);

  useEffect(() => {
    const t = window.setTimeout(() => {
      const next = draftQuery.trim();
      const current = (searchParams.get("query") ?? "").trim();
      if (next === current) return;
      setSearchParams(
        (prev) => {
          const p = new URLSearchParams(prev);
          if (next) p.set("query", next);
          else p.delete("query");
          return p;
        },
        { replace: true }
      );
    }, 400);
    return () => window.clearTimeout(t);
  }, [draftQuery, searchParams, setSearchParams]);

  const selectedCategory =
    categoryParam === "all"
      ? "All"
      : categoryChips.find((c) => c.toLowerCase() === categoryParam) ?? "All";

  const filteredProducts = useMemo(() => {
    const q = draftQuery.trim().toLowerCase();
    let list = [...searchCatalog];

    if (selectedCategory !== "All") {
      list = list.filter(
        (p) => p.category.toUpperCase() === selectedCategory.toUpperCase()
      );
    }

    if (q) {
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      );
    }

    if (sort === "default") {
      list.sort((a, b) => (catalogOrder.get(a.id) ?? 0) - (catalogOrder.get(b.id) ?? 0));
      return list;
    }

    return sortChunk(list, sort);
  }, [draftQuery, selectedCategory, sort, searchCatalog, catalogOrder]);

  const total = filteredProducts.length;

  const setCategory = useCallback(
    (cat: string) => {
      setSearchParams(
        (prev) => {
          const p = new URLSearchParams(prev);
          if (cat === "All") p.delete("category");
          else p.set("category", cat);
          return p;
        },
        { replace: true }
      );
    },
    [setSearchParams]
  );

  const setSort = useCallback(
    (value: SortValue) => {
      setSearchParams(
        (prev) => {
          const p = new URLSearchParams(prev);
          if (value === "default") p.delete("sort");
          else p.set("sort", value);
          return p;
        },
        { replace: true }
      );
    },
    [setSearchParams]
  );

  const clearFilters = () => {
    setDraftQuery("");
    setSearchParams({}, { replace: true });
  };

  const handleAddToCart = (product: SearchCatalogProduct) => {
    dispatch(
      addProductToTheCart({
        id: product.id,
        title: product.title,
        price: product.price.replace("$", ""),
        image: product.image.replace(/^\/assets\//, ""),
        quantity: 1,
        ...productToCartStockFields(product),
      })
    );
    toast.success(`${product.title} added to bag!`);
  };

  const handleTryOn = (product: SearchCatalogProduct) => {
    navigate("/quick-try-on", {
      state: {
        product: {
          id: product.id,
          title: product.title,
          category: product.category,
          price: product.price,
          image: product.image.replace(/^\/assets\//, ""),
          ...(product.images?.length ? { images: product.images } : {}),
          ...(product.description ? { description: product.description } : {}),
        },
      },
    });
  };

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSearchParams(
      (prev) => {
        const p = new URLSearchParams(prev);
        const next = draftQuery.trim();
        if (next) p.set("query", next);
        else p.delete("query");
        return p;
      },
      { replace: true }
    );
  };

  return (
    <div className="w-full min-h-screen bg-[#f2e8da] pt-20 pb-24">
      <div className="max-w-[1440px] mx-auto px-6 md:px-12">
        <div className="mb-12 text-center md:text-left">
          <span className="text-[10px] font-bold tracking-[0.5em] text-black/40 uppercase mb-4 block">
            Lamsah Mirror
          </span>
          <h1 className="text-4xl md:text-6xl font-serif text-black leading-tight tracking-tighter mb-4">
            Search <span className="italic font-light text-black/70">&amp; filter</span>
          </h1>
          <p className="text-sm text-black/50 max-w-xl">
            Full catalogue: home collection ({HOME_COLLECTION_PRODUCTS.length}) plus shop-only pieces (
            {Math.max(0, searchCatalog.length - HOME_COLLECTION_PRODUCTS.length)}) —{" "}
            <strong className="text-black/70">{searchCatalog.length}</strong> total. Same split as Shop + Home.
            Search by name, filter by category, or sort. Filters sync with the URL.
          </p>
        </div>

        <div
          id="gridTop"
          className="rounded-2xl bg-white/60 border border-black/5 p-6 md:p-8 mb-10 shadow-sm"
        >
          <form onSubmit={handleSearchSubmit} className="flex flex-col gap-6">
            <div className="flex flex-col md:flex-row gap-4 md:items-center">
              <div className="relative flex-1">
                <SearchIcon
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-black/30"
                  size={20}
                  aria-hidden
                />
                <input
                  type="search"
                  value={draftQuery}
                  onChange={(e) => setDraftQuery(e.target.value)}
                  placeholder="Search dresses, formal wear, party…"
                  className="w-full pl-12 pr-4 py-4 rounded-xl bg-[#f2e8da]/80 border border-black/10 text-black placeholder:text-black/35 focus:outline-none focus:ring-2 focus:ring-black/20"
                  aria-label="Search products"
                />
              </div>
              <button
                type="submit"
                className="px-8 py-4 rounded-xl bg-black text-white text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-neutral-800 transition-colors shrink-0"
              >
                Search
              </button>
            </div>

            <div className="flex flex-col lg:flex-row lg:items-center gap-6 lg:gap-10">
              <div className="flex items-center gap-2 text-black/50 shrink-0">
                <SlidersHorizontal size={18} aria-hidden />
                <span className="text-[10px] font-bold uppercase tracking-[0.2em]">
                  Category
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {categoryChips.map((cat) => {
                  const active =
                    cat === "All"
                      ? selectedCategory === "All"
                      : selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`px-4 py-2 rounded-full text-[10px] font-bold uppercase tracking-[0.15em] transition-colors ${
                        active
                          ? "bg-black text-white"
                          : "bg-[#f2e8da] text-black/70 hover:bg-black/10"
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-2 border-t border-black/10">
              <label className="flex items-center gap-3 text-sm text-black/70">
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/40">
                  Sort
                </span>
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value as SortValue)}
                  className="rounded-lg border border-black/15 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black/20"
                >
                  {SORT_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </label>
              <button
                type="button"
                onClick={clearFilters}
                className="text-sm text-black/50 underline underline-offset-4 hover:text-black self-start sm:self-auto"
              >
                Clear all filters
              </button>
            </div>
          </form>
        </div>

        <p className="text-sm text-black/50 mb-8">
          {total === 0 ? (
            <>No products match your filters.</>
          ) : (
            <>
              <strong className="text-black">{total}</strong>{" "}
              {total === 1 ? "result" : "results"}
              {draftQuery.trim() ? (
                <>
                  {" "}
                  for &ldquo;{draftQuery.trim()}&rdquo;
                </>
              ) : null}
            </>
          )}
        </p>

        {total > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-x-12 gap-y-20">
            {filteredProducts.map((product) => (
              <motion.div
                key={`${String(product.id)}-${product.title}`}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="group"
              >
                <Link
                  to={`/quick-try-on?productId=${encodeURIComponent(String(product.id))}`}
                  className="block"
                >
                  <div className="relative aspect-[3/4] overflow-hidden bg-[#ebe1d1] mb-8">
                    <img
                      src={productImageSrc(product)}
                      alt={product.title}
                      className="w-full h-full object-cover transition-transform duration-[1.5s] group-hover:scale-110 bg-[#ebe1d1]"
                      onError={(e) => {
                        const el = e.currentTarget;
                        if (el.dataset.fallbackApplied === "1") return;
                        el.dataset.fallbackApplied = "1";
                        el.src = FALLBACK_PRODUCT_IMAGE;
                      }}
                    />
                    <div className="absolute inset-x-0 bottom-0 p-4 translate-y-full group-hover:translate-y-0 transition-transform duration-500 flex flex-col gap-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          handleAddToCart(product);
                        }}
                        className="w-full bg-black text-white py-4 text-[10px] font-bold uppercase tracking-[0.2em] flex items-center justify-center gap-2 hover:bg-neutral-800 transition-colors"
                      >
                        <ShoppingBag size={14} /> Add to Cart
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          handleTryOn(product);
                        }}
                        className="w-full bg-white text-black py-4 text-[10px] font-bold uppercase tracking-[0.2em] flex items-center justify-center gap-2 hover:bg-neutral-100 transition-colors shadow-lg"
                      >
                        <Sparkles size={14} className="text-amber-500" /> Virtual Try-On
                      </button>
                    </div>
                  </div>
                </Link>

                <div className="flex justify-between items-start gap-4">
                  <div>
                    <Link to={`/quick-try-on?productId=${encodeURIComponent(String(product.id))}`}>
                      <h2 className="text-xl font-serif text-black mb-1 hover:underline">
                        {product.title}
                      </h2>
                    </Link>
                    <p className="text-[9px] font-bold text-black/30 tracking-widest uppercase">
                      {product.category}
                    </p>
                  </div>
                  <p className="text-lg font-medium text-black tabular-nums shrink-0">
                    {product.price}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {total > 0 && (
          <div className="px-2 mt-16 mb-12 text-center">
            <a
              href="#gridTop"
              className="inline-flex justify-center items-center text-lg gap-2 text-black/70 hover:text-black"
            >
              Back to top <HiChevronUp />
            </a>
          </div>
        )}
      </div>
    </div>
  );
};

export default Search;
