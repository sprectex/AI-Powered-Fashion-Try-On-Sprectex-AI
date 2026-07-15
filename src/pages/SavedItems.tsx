import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Heart, Sparkles, Trash2 } from "lucide-react";
import {
  normalizeSavedImage,
  readSavedItems,
  writeSavedItems,
  type SavedItem,
} from "../utils/savedItems";

const SavedItems = () => {
  const navigate = useNavigate();
  const [items, setItems] = useState<SavedItem[]>([]);

  const refresh = () => setItems(readSavedItems());

  useEffect(() => {
    refresh();
    const onStorage = (e: StorageEvent) => {
      if (e.key === "lamsah_saved_items") refresh();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const hasItems = useMemo(() => items.length > 0, [items.length]);

  const removeItem = (id: string) => {
    const next = items.filter((item) => item.id !== id);
    writeSavedItems(next);
    setItems(next);
  };

  const clearAll = () => {
    writeSavedItems([]);
    setItems([]);
  };

  return (
    <section className="min-h-screen bg-[#f2e8da] pb-20 pt-24">
      <div className="mx-auto max-w-[1280px] px-6 md:px-10">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-black/45">
              Your wishlist
            </p>
            <h1 className="mt-2 font-serif text-4xl tracking-tight text-[#171513] md:text-5xl">
              Saved Items
            </h1>
            <p className="mt-2 text-sm text-black/55">
              {items.length} item{items.length === 1 ? "" : "s"} saved
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => navigate("/shop")}
              className="rounded-full border border-black/15 bg-white px-5 py-2 text-xs font-semibold uppercase tracking-[0.08em] text-black/75"
            >
              Continue Shopping
            </button>
            {hasItems && (
              <button
                type="button"
                onClick={clearAll}
                className="rounded-full border border-[#8d273f]/30 bg-[#fff6f8] px-5 py-2 text-xs font-semibold uppercase tracking-[0.08em] text-[#8d273f]"
              >
                Clear All
              </button>
            )}
          </div>
        </div>

        {!hasItems ? (
          <div className="rounded-2xl border border-black/10 bg-white/80 px-6 py-20 text-center shadow-sm">
            <Heart className="mx-auto mb-4 text-black/35" size={28} />
            <p className="font-serif text-2xl text-[#1f1b18]">No saved items yet</p>
            <p className="mt-2 text-sm text-black/55">
              Tap the heart on Shop, Home, or Quick Try-On to save pieces here.
            </p>
            <button
              type="button"
              onClick={() => navigate("/shop")}
              className="mt-6 rounded-full bg-black px-6 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-white"
            >
              Explore Products
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <article
                key={item.id}
                className="overflow-hidden rounded-2xl border border-black/10 bg-[#fbfaf8] shadow-[0_8px_22px_rgba(0,0,0,0.06)]"
              >
                <div className="aspect-[3/4] bg-[#efe8de]">
                  <img
                    src={normalizeSavedImage(item.image)}
                    alt={item.title}
                    className="h-full w-full object-cover"
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <div className="space-y-3 p-5">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-black/45">
                    {item.category || "Product"}
                  </p>
                  <h2 className="font-serif text-2xl leading-tight text-[#171513]">
                    {item.title}
                  </h2>
                  <p className="text-lg font-medium text-black/85">{item.price}</p>

                  <div className="flex gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() =>
                        navigate(`/quick-try-on?productId=${encodeURIComponent(item.id)}`, {
                          state: { product: item },
                        })
                      }
                      className="flex-1 rounded-full bg-black px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.09em] text-white"
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <Sparkles size={14} />
                        Try On
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      className="rounded-full border border-black/15 bg-white px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-black/75"
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <Trash2 size={14} />
                        Remove
                      </span>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default SavedItems;
