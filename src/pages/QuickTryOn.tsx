import React, { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "react-hot-toast";
import customFetch from "../axios/custom";
import rawDb from "../data/db.json";
import {
  ArrowLeft,
  Sparkles,
  Download,
  RotateCcw,
  Heart,
  ShieldCheck,
  RefreshCcw,
  Ruler,
  Shirt,
  X,
  Mail,
  MessageCircle,
  Facebook,
  Share2,
} from "lucide-react";
import { useAppDispatch } from "../hooks";
import { addProductToTheCart } from "../features/cart/cartSlice";
import {
  requestVirtualTryOn,
  resolveCatalogueImageUrl,
  type LightxSegmentationType,
} from "../utils/lightxClient";
import { productToCartStockFields } from "../utils/stock";
import {
  canUseNativeShare,
  copyLinkForShare,
  shareEmail,
  shareFacebook,
  shareNative,
  shareWhatsApp,
} from "../utils/socialShare";
import "./QuickTryOn.css";

type ProductState = {
  id: number | string;
  image: string;
  images?: string[];
  title: string;
  category?: string;
  price: string | number;
  /** Per-piece copy from catalogue or API */
  description?: string;
};

const DEFAULT_TRY_ON_DESCRIPTION =
  "Sophisticated and timeless, this piece is crafted to flatter real silhouettes with elegant structure and refined drape.";

const DEFAULT_TRY_ON_PRODUCT: ProductState = {
  id: "signature-placeholder",
  image: "pink.png",
  title: "Signature Collection",
  category: "Premium Wear",
  price: "$129.00",
  description: DEFAULT_TRY_ON_DESCRIPTION,
};

type DbProductRow = (typeof rawDb.products)[number];

function recordToProductState(row: {
  id: string | number;
  title: string;
  price: string | number;
  image: string;
  images?: string[];
  category?: string;
  description?: string;
}): ProductState {
  const img = typeof row.image === "string" ? row.image.replace(/^\/?assets\//, "") : String(row.image);
  return {
    id: row.id,
    title: row.title,
    category: row.category ?? "",
    price: row.price,
    image: img,
    images: row.images,
    description: row.description,
  };
}

type SavedItem = {
  id: string;
  title: string;
  image: string;
  price: string;
  category?: string;
};

const SAVED_ITEMS_KEY = "lamsah_saved_items";
const COLOR_OPTIONS = [
  { key: "default", label: "Default", swatch: "#d6c7b4" },
  { key: "black", label: "Black", swatch: "#181818" },
];

/** Absolute URL for LightX (catalogue under /assets or full product URL). */
function getStyleImageUrlForTryOn(product: ProductState): string {
  const raw = product.image.trim();
  if (/^https?:\/\//i.test(raw)) return raw;
  const path = raw.startsWith("/") ? raw : `/assets/${raw.replace(/^\/?assets\//, "")}`;
  return resolveCatalogueImageUrl(path);
}

/** LightX: 0 upper, 1 lower, 2 full  -  heuristic from title/category. */
function guessSegmentation(product: ProductState): LightxSegmentationType {
  const t = `${product.category ?? ""} ${product.title ?? ""}`.toLowerCase();
  if (/\b(jean|jeans|pant|trouser|skirt|short|bottom)\b/i.test(t)) return 1;
  if (/\b(dress|gown|jumpsuit|frock|midi|maxi)\b/i.test(t)) return 2;
  if (/\b(shirt|tee|top|blouse|sweater|knit|jacket|coat|hoodie|crop)\b/i.test(t)) return 0;
  return 2;
}

function formatPriceUSD(price: string | number): string {
  const cleaned = String(price).replace(/[^\d.]/g, "");
  const parsed = Number(cleaned);
  if (Number.isFinite(parsed) && parsed > 0) {
    return `$${parsed.toFixed(2)}`;
  }
  return String(price).trim().startsWith("$")
    ? String(price).trim()
    : `$${String(price).trim()}`;
}

function normalizeAssetPath(rawPath: string): string {
  if (!rawPath) return "";
  if (/^https?:\/\//i.test(rawPath)) return rawPath;
  if (rawPath.startsWith("/assets/")) return rawPath;
  return `/assets/${rawPath.replace(/^\/?assets\//, "")}`;
}

/**
 * Filenames like blackbodycon.png / BlackDress.png are already the black SKU.
 * Appending "-black" would point at a non-existent asset and breaks LightX fetch.
 */
function isAlreadyBlackGarmentFilenameBase(base: string): boolean {
  return /^black(?![.-])/i.test(base);
}

function buildColorImagePath(rawPath: string, colorKey: string): string {
  if (colorKey === "default") return normalizeAssetPath(rawPath);
  if (!rawPath || /^https?:\/\//i.test(rawPath)) return rawPath;
  const normalized = rawPath.replace(/^\/?assets\//, "");
  const dot = normalized.lastIndexOf(".");
  const base = dot > -1 ? normalized.slice(0, dot) : normalized;
  const ext = dot > -1 ? normalized.slice(dot) : ".png";
  if (colorKey === "black" && isAlreadyBlackGarmentFilenameBase(base)) {
    return normalizeAssetPath(normalized);
  }
  return `/assets/${base}-${colorKey}${ext}`;
}

async function imageExists(src: string): Promise<boolean> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(true);
    img.onerror = () => resolve(false);
    img.src = src;
  });
}

const QuickTryOn: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const dispatch = useAppDispatch();

  const productIdFromQuery = searchParams.get("productId") ?? searchParams.get("id");
  const { product: stateProduct } = (location.state as { product?: ProductState } | null) || {};
  const [resolvedByQuery, setResolvedByQuery] = useState<ProductState | null>(null);

  useEffect(() => {
    if (!productIdFromQuery) {
      setResolvedByQuery(null);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const { data } = await customFetch.get<DbProductRow>(`/products/${encodeURIComponent(productIdFromQuery)}`);
        if (!cancelled && data && data.id != null) {
          setResolvedByQuery(recordToProductState(data));
          return;
        }
      } catch {
        /* use bundled db */
      }
      const row = rawDb.products.find((p) => String(p.id) === String(productIdFromQuery));
      if (!cancelled && row) {
        setResolvedByQuery(recordToProductState(row));
      } else if (!cancelled) {
        setResolvedByQuery(null);
        toast.error("Could not load that dress — check the link or pick an item from Shop.");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [productIdFromQuery]);

  const productResolved: ProductState =
    resolvedByQuery ?? (productIdFromQuery ? undefined : stateProduct) ?? DEFAULT_TRY_ON_PRODUCT;

  const [userImg, setUserImg] = useState<string | null>(null);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [selectedSize, setSelectedSize] = useState("M");
  const [isProcessing, setIsProcessing] = useState(false);
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const [age, setAge] = useState(""); // Age state
  const [aiSize, setAiSize] = useState<string | null>(null);
  const [galleryImages, setGalleryImages] = useState<string[]>([]);
  const [selectedColor, setSelectedColor] = useState("default");

  const fileInputRef = useRef<HTMLInputElement>(null);
  const sizes = ["XS", "S", "M", "L", "XL"];
  const selectedColorBaseImage = useMemo(
    () => buildColorImagePath(productResolved.image, selectedColor),
    [productResolved.image, selectedColor]
  );
  const previewGallery = useMemo(
    () =>
      galleryImages.length
        ? galleryImages
        : [normalizeAssetPath(selectedColorBaseImage)],
    [galleryImages, selectedColorBaseImage]
  );
  const [activeThumb, setActiveThumb] = useState(0);
  const displayPrice = formatPriceUSD(productResolved.price);
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  const productKey = String(productResolved.id);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (userImg) URL.revokeObjectURL(userImg);
    setResultImage(null);
    setUserImg(URL.createObjectURL(file));
  };

  const startAI = async () => {
    if (!userImg) return toast.error("Please upload your photo first");
    setIsProcessing(true);
    toast.loading("Creating your look… this may take up to a minute or two.", {
      id: "quick-try-processing",
    });
    try {
      const personRes = await fetch(userImg);
      const personBlob = await personRes.blob();
      const stylePath =
        previewGallery.length > 0
          ? previewGallery[Math.min(activeThumb, previewGallery.length - 1)]
          : normalizeAssetPath(selectedColorBaseImage);
      const styleImageUrl = /^https?:\/\//i.test(stylePath)
        ? stylePath
        : resolveCatalogueImageUrl(normalizeAssetPath(stylePath));
      const { outputUrl } = await requestVirtualTryOn({
        personBlob,
        styleImageUrl,
        segmentationType: guessSegmentation(productResolved),
      });
      setResultImage(outputUrl);
      toast.success("AI styling complete! ✨");
    } catch (err) {
      console.error(err);
      toast.error(err instanceof Error ? err.message : "Virtual try-on failed");
    } finally {
      setIsProcessing(false);
      toast.dismiss("quick-try-processing");
    }
  };

  const handleSave = () => {
    const src = resultImage || userImg;
    if (!src) return toast.error("Nothing to save!");
    const link = document.createElement("a");
    link.href = src;
    link.download = `my-style-${String(productResolved.title).replace(/\s+/g, "-").toLowerCase()}.png`;
    link.click();
    toast.success("Saved to gallery!");
  };

  const handleAddToBag = async () => {
    let stockMeta: { stock: boolean; stockQty?: number } = { stock: true };
    if (String(productResolved.id) !== "signature-placeholder") {
      try {
        const { data } = await customFetch.get<DbProductRow>(
          `/products/${encodeURIComponent(String(productResolved.id))}`
        );
        stockMeta = productToCartStockFields(data as { stock?: number | boolean; is_active?: boolean });
      } catch {
        /* offline / static */
      }
    }
    const cartId =
      typeof productResolved.id === "number"
        ? productResolved.id
        : /^\d+$/.test(String(productResolved.id))
          ? Number(productResolved.id)
          : String(productResolved.id);

    dispatch(
      addProductToTheCart({
        id: cartId,
        title: productResolved.title,
        price: String(productResolved.price).replace("$", ""),
        image: normalizeAssetPath(selectedColorBaseImage).replace("/assets/", ""),
        quantity: 1,
        category: productResolved.category,
        ...stockMeta,
      })
    );
    toast.success(`${productResolved.title} added to bag! 🛍️`);
  };

  const getQuickTryPageUrl = () =>
    `${window.location.origin}/quick-try-on?productId=${encodeURIComponent(productKey)}`;

  const buildTryOnShare = () => {
    const tryOnUrl = getQuickTryPageUrl();
    const previewLine =
      resultImage && /^https?:\/\//i.test(resultImage)
        ? `AI try-on result: ${resultImage}`
        : "Virtual try-on preview (open the link to see the piece).";
    const body = [
      `I tried on "${productResolved.title}" at Lamsah Mirror.`,
      "",
      previewLine,
      "",
      tryOnUrl,
    ].join("\n");
    return { body, subject: `My Lamsah try-on: ${productResolved.title}` };
  };

  const openWhatsAppShare = () => {
    const { body } = buildTryOnShare();
    shareWhatsApp(body);
    toast.success("Opening WhatsApp…");
  };

  const openEmailShare = async () => {
    const { subject, body } = buildTryOnShare();
    await shareEmail(subject, body);
    toast.success("Opening Gmail — message also copied to clipboard");
  };

  const handleFacebookShare = () => {
    shareFacebook(getQuickTryPageUrl());
    toast.success("Opening Facebook…");
  };

  const handleCopyShareLink = async () => {
    const ok = await copyLinkForShare(getQuickTryPageUrl());
    if (ok) toast.success("Link copied");
    else toast.error("Could not copy link");
  };

  const handleNativeShare = async () => {
    if (!canUseNativeShare()) {
      await handleCopyShareLink();
      return;
    }
    const url = getQuickTryPageUrl();
    const { subject, body } = buildTryOnShare();
    const result = await shareNative({
      title: subject,
      text: body,
      url,
      imageSrc: resultImage || userImg,
    });
    if (result === "unsupported" || result === "error") {
      await handleCopyShareLink();
      return;
    }
    if (result === "shared") toast.success("Shared");
  };

  const getAISize = () => {
    const w = Number(weight);
    const h = Number(height);
    const a = Number(age);
    if (!w || !h || !a) return toast.error("Please enter height, weight, and age");
    let size = w < 50 ? "XS" : w < 65 ? "S" : w < 80 ? "M" : w < 95 ? "L" : "XL";
    setAiSize(size);
    setSelectedSize(size);
    toast.success(`AI recommends size ${size} for age ${a}`);
  };

  const openSizeGuide = () => setIsSizeGuideOpen(true);
  const closeSizeGuide = () => setIsSizeGuideOpen(false);

  const readSavedItems = (): SavedItem[] => {
    try {
      const raw = localStorage.getItem(SAVED_ITEMS_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  const writeSavedItems = (items: SavedItem[]) => {
    localStorage.setItem(SAVED_ITEMS_KEY, JSON.stringify(items));
  };

  const toggleSavedItem = () => {
    const savedItems = readSavedItems();
    const exists = savedItems.some((item) => item.id === productKey);

    if (exists) {
      const next = savedItems.filter((item) => item.id !== productKey);
      writeSavedItems(next);
      setIsSaved(false);
      toast.success("Removed from saved items");
      return;
    }

    const nextItem: SavedItem = {
      id: productKey,
      title: productResolved.title,
      image: normalizeAssetPath(selectedColorBaseImage),
      price: displayPrice,
      category: productResolved.category,
    };
    writeSavedItems([nextItem, ...savedItems]);
    setIsSaved(true);
    toast.success("Added to saved items");
  };

  useEffect(() => {
    let isCancelled = false;

    const loadGallery = async () => {
      if (productResolved.images?.length) {
        const normalized = productResolved.images.map((img) => {
          if (/^https?:\/\//i.test(img)) return img;
          if (selectedColor === "default") return normalizeAssetPath(img);
          const clean = img.replace(/^\/?assets\//, "");
          const dot = clean.lastIndexOf(".");
          const base = dot > -1 ? clean.slice(0, dot) : clean;
          const ext = dot > -1 ? clean.slice(dot) : ".png";
          return normalizeAssetPath(`${base}-${selectedColor}${ext}`);
        });
        const checks = await Promise.all(normalized.map((src) => imageExists(src)));
        const existing = normalized.filter((_, idx) => checks[idx]);
        if (!isCancelled) {
          setGalleryImages(existing.length ? existing : productResolved.images.map(normalizeAssetPath));
          setActiveThumb(0);
        }
        return;
      }

      const defaultMain = normalizeAssetPath(productResolved.image);
      const main = normalizeAssetPath(selectedColorBaseImage);
      if (/^https?:\/\//i.test(main)) {
        if (!isCancelled) {
          setGalleryImages([main]);
          setActiveThumb(0);
        }
        return;
      }

      const cleanDefault = defaultMain.replace(/^\/assets\//, "");
      const dot = cleanDefault.lastIndexOf(".");
      const base = dot > -1 ? cleanDefault.slice(0, dot) : cleanDefault;
      const ext = dot > -1 ? cleanDefault.slice(dot) : "";

      // Auto-gallery naming convention in /assets:
      // default: dress.png, dress-1.png ...
      // black: dress-black.png + both index styles:
      //   dress-black-1.png and dress-1-black.png
      const baseCandidates = Array.from(new Set([base, base.toLowerCase()]));
      const candidates =
        selectedColor === "default"
          ? baseCandidates.flatMap((name) => [
              `/assets/${name}${ext}`,
              ...Array.from({ length: 8 }, (_, i) => `/assets/${name}-${i + 1}${ext}`),
            ])
          : baseCandidates.flatMap((name) => [
              `/assets/${name}-${selectedColor}${ext}`,
              ...Array.from({ length: 8 }, (_, i) => `/assets/${name}-${selectedColor}-${i + 1}${ext}`),
              ...Array.from({ length: 8 }, (_, i) => `/assets/${name}-${i + 1}-${selectedColor}${ext}`),
            ]);

      const checks = await Promise.all(candidates.map((src) => imageExists(src)));
      let existing = candidates.filter((_, idx) => checks[idx]);
      if (!existing.length && selectedColor !== "default") {
        const defaultBase = base;
        const defaultExt = ext;
        const fallbackBases = Array.from(new Set([defaultBase, defaultBase.toLowerCase()]));
        const fallbackCandidates = fallbackBases.flatMap((name) => [
          `/assets/${name}${defaultExt}`,
          ...Array.from({ length: 8 }, (_, i) => `/assets/${name}-${i + 1}${defaultExt}`),
        ]);
        const fallbackChecks = await Promise.all(fallbackCandidates.map((src) => imageExists(src)));
        existing = fallbackCandidates.filter((_, idx) => fallbackChecks[idx]);
      }
      const uniqueExisting = Array.from(new Set(existing));

      if (!isCancelled) {
        setGalleryImages(uniqueExisting.length ? uniqueExisting : [main]);
        setActiveThumb(0);
      }
    };

    loadGallery();
    return () => {
      isCancelled = true;
    };
  }, [productResolved.image, productResolved.images, selectedColor, selectedColorBaseImage]);

  useEffect(() => {
    if (activeThumb >= previewGallery.length) {
      setActiveThumb(0);
    }
  }, [activeThumb, previewGallery.length]);

  useEffect(() => {
    const savedItems = readSavedItems();
    setIsSaved(savedItems.some((item) => item.id === productKey));
  }, [productKey]);

  return (
    <div className="quicktry">
      <div className="quicktry-shell">
        <div className="qt-page-actions">
          <button className="qt-back-btn" onClick={() => navigate(-1)}>
            <ArrowLeft size={16} />
            Back
          </button>
          <button className="qt-saved-btn" onClick={() => navigate("/saved-items")}>
            <Heart size={14} />
            Saved
          </button>
        </div>
        <section className="qt-product-stage">
          <div className="qt-thumb-rail">
            {previewGallery.map((img, idx) => (
              <button
                key={`${img}-${idx}`}
                className={`qt-thumb ${activeThumb === idx ? "is-active" : ""}`}
                onClick={() => setActiveThumb(idx)}
                aria-label={`View image ${idx + 1}`}
              >
                <img
                  src={img}
                  alt={`${productResolved.title} thumbnail`}
                  loading="lazy"
                  decoding="async"
                />
              </button>
            ))}
          </div>

          <div className="qt-main-image-card">
            <button
              className={`qt-like-float ${isSaved ? "is-saved" : ""}`}
              onClick={toggleSavedItem}
              aria-label={isSaved ? "remove from saved items" : "add to saved items"}
            >
              <Heart size={15} fill={isSaved ? "currentColor" : "none"} />
            </button>
            <img
              src={previewGallery[activeThumb]}
              alt={productResolved.title}
              className="qt-main-image"
              loading="eager"
              decoding="async"
            />
          </div>
        </section>

        <section className="qt-product-copy">
          <p className="qt-category">{productResolved.category || "Formal Wear"}</p>
          <h2 className="qt-title">{productResolved.title}</h2>
          <div className="qt-rating-row">
            <span className="qt-stars">★★★★☆</span>
            <span className="qt-rating-text">4.8 (128 reviews)</span>
          </div>
          <p className="qt-price">{displayPrice}</p>
          <p className="qt-description">
            {productResolved.description?.trim() || DEFAULT_TRY_ON_DESCRIPTION}
          </p>

          <div className="qt-size-block">
            <div className="qt-size-row">
              <span>Select Color</span>
            </div>
            <div className="qt-color-grid">
              {COLOR_OPTIONS.map((color) => (
                <button
                  key={color.key}
                  className={`qt-color-btn ${selectedColor === color.key ? "active" : ""}`}
                  onClick={() => {
                    setSelectedColor(color.key);
                    setResultImage(null);
                  }}
                  aria-label={`Select ${color.label} color`}
                >
                  <span
                    className="qt-color-swatch"
                    style={{ backgroundColor: color.swatch }}
                  />
                  {color.label}
                </button>
              ))}
            </div>
          </div>

          <div className="qt-size-block">
            <div className="qt-size-row">
              <span>Select Size</span>
              <button className="qt-guide-btn" onClick={openSizeGuide}>
                <Ruler size={14} />
                Size Guide
              </button>
            </div>
            <div className="qt-size-grid">
              {sizes.map((s) => (
                <button
                  key={s}
                  className={`qt-size-btn ${selectedSize === s ? "active" : ""}`}
                  onClick={() => setSelectedSize(s)}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="qt-tailor-card">
            <h3 className="qt-tailor-title">
              <Sparkles size={15} />
              AI Personal Tailor
            </h3>
            <p className="qt-tailor-subtitle">Get the perfect fit. We tailor it for you.</p>
            <div className="qt-tailor-form">
              <input
                type="number"
                placeholder="Ht (cm)"
                value={height}
                onChange={(e) => setHeight(e.target.value)}
              />
              <input
                type="number"
                placeholder="Wt (kg)"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
              />
              <input
                type="number"
                placeholder="Age"
                value={age}
                onChange={(e) => setAge(e.target.value)}
              />
              <button className="qt-match-btn" onClick={getAISize}>
                Match My Size
              </button>
            </div>
            <p className="qt-fit-accuracy">95% size accuracy</p>
            {aiSize && <p className="qt-ai-result">Recommended size: {aiSize}</p>}
          </div>

          <button className="qt-add-bag-btn" onClick={handleAddToBag}>
            <Shirt size={15} />
            ADD TO BAG
          </button>

          <div className="qt-service-points">
            <span>
              <RefreshCcw size={14} /> Easy Returns
            </span>
            <span>
              <ShieldCheck size={14} /> Secure Payment
            </span>
          </div>
        </section>

        <aside className="qt-ai-panel">
          <h3 className="qt-ai-heading">AI LOOK PREVIEW</h3>
          <div className={`qt-preview-frame ${isProcessing ? "scanning" : ""}`}>
            {!userImg ? (
              <div className="qt-upload-zone" onClick={() => fileInputRef.current?.click()}>
                <input
                  type="file"
                  hidden
                  ref={fileInputRef}
                  onChange={handleUpload}
                  accept="image/*"
                />
                <div className="qt-upload-plus">+</div>
                <p>Upload photo to try on</p>
              </div>
            ) : (
              <img
                src={resultImage || userImg}
                className="qt-preview-image"
                alt="Try-on result"
                loading="eager"
                decoding="async"
              />
            )}
            {isProcessing && <div className="qt-scanner" />}
          </div>

          <button
            className="qt-generate-btn"
            onClick={startAI}
            disabled={isProcessing || !userImg}
          >
            <Sparkles size={15} />
            {isProcessing ? "Generating..." : "Generate AI Look"}
          </button>

          <div className="qt-preview-actions" role="group" aria-label="Photo and sharing actions">
            <div className="qt-action-toolbar">
              <button
                type="button"
                className="qt-action-btn qt-action-btn--reset"
                onClick={() => {
                  if (userImg) URL.revokeObjectURL(userImg);
                  setUserImg(null);
                  setResultImage(null);
                }}
                aria-label="Clear photo and generated look"
              >
                <span className="qt-action-btn__icon" aria-hidden>
                  <RotateCcw size={15} strokeWidth={2} />
                </span>
                <span className="qt-action-btn__label">Reset</span>
              </button>
              <button
                type="button"
                className="qt-action-btn qt-action-btn--save"
                onClick={handleSave}
                disabled={!userImg && !resultImage}
                aria-label="Download image"
              >
                <span className="qt-action-btn__icon" aria-hidden>
                  <Download size={15} strokeWidth={2} />
                </span>
                <span className="qt-action-btn__label">Download</span>
              </button>
            </div>
            <div className="qt-action-share">
              <span className="qt-action-share__kicker">Share</span>
              <div className="qt-action-share__grid">
                <button
                  type="button"
                  className="qt-action-btn qt-action-btn--whatsapp"
                  onClick={openWhatsAppShare}
                  title="Share via WhatsApp"
                  aria-label="Share via WhatsApp"
                >
                  <span className="qt-action-btn__icon" aria-hidden>
                    <MessageCircle size={15} strokeWidth={2} />
                  </span>
                  <span className="qt-action-btn__label">WhatsApp</span>
                </button>
                <button
                  type="button"
                  className="qt-action-btn qt-action-btn--email"
                  onClick={openEmailShare}
                  title="Share via email"
                  aria-label="Share via email"
                >
                  <span className="qt-action-btn__icon" aria-hidden>
                    <Mail size={15} strokeWidth={2} />
                  </span>
                  <span className="qt-action-btn__label">Email</span>
                </button>
                <button
                  type="button"
                  className="qt-action-btn qt-action-btn--facebook"
                  onClick={handleFacebookShare}
                  title="Share on Facebook"
                  aria-label="Share on Facebook"
                >
                  <span className="qt-action-btn__icon" aria-hidden>
                    <Facebook size={15} strokeWidth={2} />
                  </span>
                  <span className="qt-action-btn__label">Facebook</span>
                </button>
                <button
                  type="button"
                  className="qt-action-btn qt-action-btn--native"
                  onClick={() => void handleCopyShareLink()}
                  title="Copy share link"
                  aria-label="Copy share link"
                >
                  <span className="qt-action-btn__icon" aria-hidden>
                    <Share2 size={15} strokeWidth={2} />
                  </span>
                  <span className="qt-action-btn__label">Copy link</span>
                </button>
                {canUseNativeShare() && (
                  <button
                    type="button"
                    className="qt-action-btn qt-action-btn--native qt-action-btn--span2"
                    onClick={() => void handleNativeShare()}
                    title="Share using your device"
                    aria-label="Share using your device"
                  >
                    <span className="qt-action-btn__icon" aria-hidden>
                      <Share2 size={15} strokeWidth={2} />
                    </span>
                    <span className="qt-action-btn__label">Share sheet</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="qt-highlights">
            <h4>Photo Guidelines</h4>
            <ul>
              <li>Use a full-body photo with your entire outfit visible.</li>
              <li>Stand straight facing the camera in good lighting.</li>
              <li>Avoid mirror selfies, heavy filters, or blurry shots.</li>
              <li>Use a plain background for cleaner AI try-on results.</li>
            </ul>
          </div>
        </aside>
      </div>

      {isSizeGuideOpen && (
        <div className="qt-sizeguide-overlay" onClick={closeSizeGuide}>
          <div
            className="qt-sizeguide-modal"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Size guide image"
          >
            <button
              className="qt-sizeguide-close"
              onClick={closeSizeGuide}
              aria-label="Close size guide"
            >
              <X size={16} />
            </button>
            <img
              src="/assets/sizeguide.png"
              alt="Size guide"
              className="qt-sizeguide-image cursor-pointer"
              title="Tap image to close"
              loading="lazy"
              decoding="async"
              onClick={closeSizeGuide}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default QuickTryOn;