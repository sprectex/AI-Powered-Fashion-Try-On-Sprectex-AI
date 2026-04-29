import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import customFetch from "../axios/custom";

type ProductRecord = {
  id: number | string;
  title: string;
  price: string | number;
  image: string;
  category: string;
  description?: string;
  images?: string[];
  color_variants?: Array<{
    color: string;
    swatch?: string;
    image_url?: string;
  }>;
  stock?: number | boolean;
  is_active?: boolean;
};

type ProductForm = {
  title: string;
  price: string;
  image: string;
  category: string;
  description: string;
  imagesCsv: string;
  blackImagesCsv: string;
  variantsText: string;
  stock: string;
  isActive: boolean;
};

const ADMIN_SESSION_KEY = "lamsah_admin_session";
const ADMIN_PASSWORD = (import.meta.env.VITE_ADMIN_PANEL_PASSWORD as string | undefined)?.trim();

const INITIAL_FORM: ProductForm = {
  title: "",
  price: "",
  image: "",
  category: "CASUAL WEAR",
  description: "",
  imagesCsv: "",
  blackImagesCsv: "",
  variantsText: "",
  stock: "0",
  isActive: true,
};

function parseVariants(text: string): ProductRecord["color_variants"] {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [color, swatch, imageUrl] = line.split("|").map((p) => p.trim());
      if (!color) return null;
      return {
        color,
        ...(swatch ? { swatch } : {}),
        ...(imageUrl ? { image_url: imageUrl } : {}),
      };
    })
    .filter((row): row is NonNullable<ProductRecord["color_variants"]>[number] => Boolean(row));
}

function variantsToText(variants: ProductRecord["color_variants"]): string {
  if (!variants?.length) return "";
  return variants.map((v) => [v.color, v.swatch ?? "", v.image_url ?? ""].join("|")).join("\n");
}

function assetUrl(fileName?: string): string {
  if (!fileName) return "";
  return fileName.startsWith("/assets/") ? fileName : `/assets/${fileName}`;
}

function toBlackVariantLines(csv: string): string[] {
  return csv
    .split(",")
    .map((x) => x.trim())
    .filter((x) => x && x.toLowerCase().endsWith("-black.png"))
    .map((x) => `black|#111111|${x}`);
}

const AdminProducts = () => {
  const [authorized, setAuthorized] = useState(() => localStorage.getItem(ADMIN_SESSION_KEY) === "ok");
  const [passwordInput, setPasswordInput] = useState("");
  const [products, setProducts] = useState<ProductRecord[]>([]);
  const [form, setForm] = useState<ProductForm>(INITIAL_FORM);
  const [editingId, setEditingId] = useState<number | string | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [mainUploadNames, setMainUploadNames] = useState<string[]>([]);
  const [blackUploadNames, setBlackUploadNames] = useState<string[]>([]);

  const isEdit = editingId !== null;
  const sortedProducts = useMemo(
    () => [...products].sort((a, b) => String(a.title).localeCompare(String(b.title))),
    [products]
  );

  const loadProducts = async () => {
    setLoading(true);
    try {
      const { data } = await customFetch.get<ProductRecord[]>("/products");
      setProducts(Array.isArray(data) ? data : []);
    } catch {
      toast.error("Could not load products");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (authorized) loadProducts();
  }, [authorized]);

  const resetForm = () => {
    setForm(INITIAL_FORM);
    setEditingId(null);
    setMainUploadNames([]);
    setBlackUploadNames([]);
  };

  const onField = (key: keyof ProductForm, value: string | boolean) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const onMainImagePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;
    const fileNames = files.map((f) => f.name);
    setMainUploadNames(fileNames);
    const [main, ...rest] = fileNames;
    const currentMain = form.image.trim();
    const nextMain = currentMain || main || "";
    if (!currentMain && main) onField("image", main);
    const merged = Array.from(
      new Set([
        ...form.imagesCsv
          .split(",")
          .map((x) => x.trim())
          .filter(Boolean),
        ...(currentMain ? fileNames : rest),
      ])
    ).filter((name) => name !== nextMain);
    onField("imagesCsv", merged.join(", "));
    if (!currentMain && main) {
      toast.success(`Main image set: ${main}`);
    } else {
      toast.success(`${fileNames.length} image name(s) auto-filled`);
    }
  };

  const onBlackImagesPick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;
    const blackOnly = files.map((f) => f.name).filter((n) => n.toLowerCase().endsWith("-black.png"));
    if (!blackOnly.length) {
      toast.error("Please select files ending with -black.png");
      return;
    }
    setBlackUploadNames(blackOnly);
    const merged = Array.from(
      new Set([
        ...form.blackImagesCsv
          .split(",")
          .map((x) => x.trim())
          .filter(Boolean),
        ...blackOnly,
      ])
    );
    onField("blackImagesCsv", merged.join(", "));
    const currentVariants = parseVariants(form.variantsText);
    const blackVariantRows = blackOnly.map((name) => ({
      color: "black",
      swatch: "#111111",
      image_url: name,
    }));
    const mergedVariants = [...currentVariants];
    blackVariantRows.forEach((row) => {
      const exists = mergedVariants.some(
        (v) => v.color.toLowerCase() === "black" && (v.image_url ?? "").toLowerCase() === row.image_url.toLowerCase()
      );
      if (!exists) mergedVariants.push(row);
    });
    onField("variantsText", variantsToText(mergedVariants));
    toast.success(`${blackOnly.length} black image name(s) auto-filled`);
  };

  const onLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ADMIN_PASSWORD) {
      toast.error("Missing VITE_ADMIN_PANEL_PASSWORD in env");
      return;
    }
    if (passwordInput.trim() !== ADMIN_PASSWORD) {
      toast.error("Wrong admin password");
      return;
    }
    localStorage.setItem(ADMIN_SESSION_KEY, "ok");
    setAuthorized(true);
    setPasswordInput("");
    toast.success("Admin unlocked");
  };

  const onLogout = () => {
    localStorage.removeItem(ADMIN_SESSION_KEY);
    setAuthorized(false);
    resetForm();
    setProducts([]);
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.price.trim() || !form.image.trim() || !form.category.trim()) {
      toast.error("Title, price, image, and category are required");
      return;
    }

    const payload = {
      title: form.title.trim(),
      price: form.price.trim(),
      image: form.image.trim(),
      category: form.category.trim(),
      description: form.description.trim(),
      images: form.imagesCsv
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean),
      color_variants: [
        ...parseVariants(form.variantsText),
        ...toBlackVariantLines(form.blackImagesCsv).map((line) => {
          const [color, swatch, image_url] = line.split("|");
          return { color, swatch, image_url };
        }),
      ].filter(
        (item, idx, arr) =>
          idx === arr.findIndex((x) => x.color === item.color && (x.image_url ?? "") === (item.image_url ?? ""))
      ),
      stock: Number(form.stock) || 0,
      is_active: form.isActive,
    };

    setSaving(true);
    try {
      if (isEdit) {
        await customFetch.put(`/products/${editingId}`, { id: editingId, ...payload });
        toast.success("Product updated");
      } else {
        await customFetch.post("/products", payload);
        toast.success("Product created");
      }
      await loadProducts();
      resetForm();
    } catch {
      toast.error("Could not save product");
    } finally {
      setSaving(false);
    }
  };

  const onEdit = (p: ProductRecord) => {
    setEditingId(p.id);
    setForm({
      title: p.title ?? "",
      price: String(p.price ?? ""),
      image: p.image ?? "",
      category: p.category ?? "",
      description: p.description ?? "",
      imagesCsv: p.images?.join(", ") ?? "",
      blackImagesCsv:
        p.color_variants
          ?.filter((v) => v.color.toLowerCase() === "black" && (v.image_url ?? "").toLowerCase().endsWith("-black.png"))
          .map((v) => v.image_url as string)
          .join(", ") ?? "",
      variantsText: variantsToText(p.color_variants),
      stock: String(typeof p.stock === "number" ? p.stock : p.stock ? 1 : 0),
      isActive: p.is_active ?? true,
    });
    setMainUploadNames([]);
    setBlackUploadNames([]);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const onDelete = async (id: number | string) => {
    if (!window.confirm("Delete this product?")) return;
    try {
      await customFetch.delete(`/products/${id}`);
      setProducts((prev) => prev.filter((x) => x.id !== id));
      if (editingId === id) resetForm();
      toast.success("Product deleted");
    } catch {
      toast.error("Could not delete product");
    }
  };

  if (!authorized) {
    return (
      <section className="min-h-screen bg-[#f2e8da] px-5 py-12">
        <div className="mx-auto max-w-lg rounded-2xl border border-black/10 bg-white/70 p-6">
          <p className="text-[10px] font-bold uppercase tracking-[0.35em] text-black/40">Admin Only</p>
          <h1 className="mt-2 text-3xl font-serif">Admin Login</h1>
          {!ADMIN_PASSWORD ? (
            <p className="mt-3 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900">
              Missing `VITE_ADMIN_PANEL_PASSWORD` in `.env.local`.
            </p>
          ) : null}
          <form onSubmit={onLogin} className="mt-4 space-y-3">
            <input
              type="password"
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              placeholder="Admin password"
              className="w-full rounded-lg border border-black/15 bg-white px-3 py-2"
            />
            <button className="w-full rounded-lg bg-black px-4 py-2 text-sm font-semibold text-white">
              Unlock Admin Panel
            </button>
          </form>
        </div>
      </section>
    );
  }

  return (
    <section className="min-h-screen bg-[#f2e8da] px-5 py-10 md:px-12">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 border-b border-black/10 pb-6">
          <p className="text-[10px] font-bold uppercase tracking-[0.35em] text-black/40">Admin Panel</p>
          <h1 className="mt-2 text-3xl font-serif md:text-5xl">Manage Products</h1>
          <p className="mt-2 text-sm text-black/60">
            CRUD products with image, gallery images, description, category, stock, and color variants.
          </p>
          <button
            onClick={onLogout}
            className="mt-3 rounded-lg border border-black/20 px-3 py-1.5 text-xs hover:bg-black/5"
          >
            Logout Admin
          </button>
        </div>

        <form onSubmit={onSubmit} className="grid gap-4 rounded-2xl border border-black/10 bg-white/70 p-5 md:grid-cols-2">
          <input value={form.title} onChange={(e) => onField("title", e.target.value)} placeholder="Title" className="rounded-lg border border-black/15 bg-white px-3 py-2" />
          <input value={form.price} onChange={(e) => onField("price", e.target.value)} placeholder='Price (e.g. 299 or "$299")' className="rounded-lg border border-black/15 bg-white px-3 py-2" />
          <input value={form.category} onChange={(e) => onField("category", e.target.value)} placeholder="Category" className="rounded-lg border border-black/15 bg-white px-3 py-2" />
          <input value={form.stock} onChange={(e) => onField("stock", e.target.value)} placeholder="Stock" type="number" className="rounded-lg border border-black/15 bg-white px-3 py-2" />
          <input value={form.image} onChange={(e) => onField("image", e.target.value)} placeholder="Main image (e.g. kurti2.png)" className="rounded-lg border border-black/15 bg-white px-3 py-2 md:col-span-2" />
          <div className="rounded-lg border border-dashed border-black/25 bg-white/60 px-3 py-3 text-sm md:col-span-2">
            <p className="mb-2 text-xs text-black/60">Main images upload box (multi-select): first file = main image, rest = gallery</p>
            <input type="file" accept="image/*" multiple onChange={onMainImagePick} className="w-full text-xs" />
            <p className="mt-2 text-[11px] text-black/60">
              {mainUploadNames.length ? `${mainUploadNames.length} file(s): ${mainUploadNames.join(", ")}` : "No file chosen"}
            </p>
          </div>
          <input value={form.imagesCsv} onChange={(e) => onField("imagesCsv", e.target.value)} placeholder="Gallery images CSV (e.g. kurti2.png, kurti2-2.png)" className="rounded-lg border border-black/15 bg-white px-3 py-2 md:col-span-2" />
          <input
            value={form.blackImagesCsv}
            onChange={(e) => onField("blackImagesCsv", e.target.value)}
            placeholder="Black variant images CSV (must end with -black.png)"
            className="rounded-lg border border-black/15 bg-white px-3 py-2 md:col-span-2"
          />
          <div className="rounded-lg border border-dashed border-black/25 bg-white/60 px-3 py-3 text-sm md:col-span-2">
            <p className="mb-2 text-xs text-black/60">Black images upload box (only files ending in -black.png)</p>
            <input type="file" accept="image/*" multiple onChange={onBlackImagesPick} className="w-full text-xs" />
            <p className="mt-2 text-[11px] text-black/60">
              {blackUploadNames.length ? `${blackUploadNames.length} file(s): ${blackUploadNames.join(", ")}` : "No file chosen"}
            </p>
          </div>
          <div className="md:col-span-2">
            <p className="mb-2 text-xs text-black/60">Preview</p>
            <div className="flex flex-wrap gap-2">
              {form.image ? (
                <img
                  src={assetUrl(form.image)}
                  alt="main preview"
                  className="h-20 w-16 rounded border border-black/10 object-cover bg-[#ebe1d1]"
                />
              ) : null}
              {form.imagesCsv
                .split(",")
                .map((x) => x.trim())
                .filter(Boolean)
                .map((img) => (
                  <img
                    key={img}
                    src={assetUrl(img)}
                    alt={img}
                    className="h-20 w-16 rounded border border-black/10 object-cover bg-[#ebe1d1]"
                  />
                ))}
              {form.blackImagesCsv
                .split(",")
                .map((x) => x.trim())
                .filter(Boolean)
                .map((img) => (
                  <img
                    key={`black-${img}`}
                    src={assetUrl(img)}
                    alt={img}
                    className="h-20 w-16 rounded border border-black/10 object-cover bg-[#ebe1d1] ring-2 ring-black/20"
                  />
                ))}
            </div>
          </div>
          <textarea value={form.description} onChange={(e) => onField("description", e.target.value)} placeholder="Description" rows={3} className="rounded-lg border border-black/15 bg-white px-3 py-2 md:col-span-2" />
          <textarea
            value={form.variantsText}
            onChange={(e) => onField("variantsText", e.target.value)}
            rows={4}
            placeholder={"Color variants (one per line): color|swatch|image_url\nExample: black|#111111|kurti2-black.png"}
            className="rounded-lg border border-black/15 bg-white px-3 py-2 md:col-span-2"
          />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={form.isActive} onChange={(e) => onField("isActive", e.target.checked)} />
            Active product
          </label>
          <div className="flex gap-3 md:justify-end">
            {isEdit ? (
              <button type="button" onClick={resetForm} className="rounded-lg border border-black/15 px-4 py-2 text-sm hover:bg-black/5">
                Cancel edit
              </button>
            ) : null}
            <button type="submit" disabled={saving} className="rounded-lg bg-black px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">
              {saving ? "Saving..." : isEdit ? "Update product" : "Add product"}
            </button>
          </div>
        </form>

        <div className="mt-8 overflow-hidden rounded-2xl border border-black/10 bg-white/70">
          <div className="flex items-center justify-between border-b border-black/10 px-4 py-3">
            <h2 className="text-lg font-semibold">Products</h2>
            <span className="text-xs uppercase tracking-wider text-black/50">{products.length} total</span>
          </div>
          {loading ? (
            <p className="p-5 text-sm text-black/60">Loading products...</p>
          ) : sortedProducts.length === 0 ? (
            <p className="p-5 text-sm text-black/60">No products found.</p>
          ) : (
            <div className="divide-y divide-black/10">
              {sortedProducts.map((p) => (
                <div key={String(p.id)} className="grid gap-3 px-4 py-4 md:grid-cols-[1fr_auto] md:items-center">
                  <div className="flex items-start gap-3">
                    <img
                      src={assetUrl(p.image)}
                      alt={p.title}
                      className="h-16 w-12 shrink-0 rounded border border-black/10 object-cover bg-[#ebe1d1]"
                    />
                    <div>
                    <p className="text-base font-semibold">{p.title}</p>
                    <p className="text-xs text-black/60">{p.category} | {p.price}</p>
                    <p className="text-xs text-black/50">
                      image: {p.image} | gallery: {p.images?.length ?? 0} | variants: {p.color_variants?.length ?? 0}
                    </p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => onEdit(p)} className="rounded-md border border-black/20 px-3 py-1.5 text-xs hover:bg-black/5">Edit</button>
                    <button onClick={() => onDelete(p.id)} className="rounded-md border border-red-300 px-3 py-1.5 text-xs text-red-700 hover:bg-red-50">Delete</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default AdminProducts;
