import React, { useState, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { ArrowLeft, Sparkles, Download, RotateCcw } from "lucide-react";
import { useAppDispatch } from "../hooks"; // Path apne project ke hisab se check karlein
import { addProductToTheCart } from "../features/cart/cartSlice"; // Path check karlein
import {
  requestVirtualTryOn,
  resolveCatalogueImageUrl,
  type LightxSegmentationType,
} from "../utils/lightxClient";
import "./QuickTryOn.css";

type ProductState = {
  id: number | string;
  image: string;
  title: string;
  category?: string;
  price: string | number;
};

/** Absolute URL for LightX (catalogue under /assets or full product URL). */
function getStyleImageUrlForTryOn(product: ProductState): string {
  const raw = product.image.trim();
  if (/^https?:\/\//i.test(raw)) return raw;
  const path = raw.startsWith("/") ? raw : `/assets/${raw.replace(/^\/?assets\//, "")}`;
  return resolveCatalogueImageUrl(path);
}

/** LightX: 0 upper, 1 lower, 2 full — heuristic from title/category. */
function guessSegmentation(product: ProductState): LightxSegmentationType {
  const t = `${product.category ?? ""} ${product.title ?? ""}`.toLowerCase();
  if (/\b(jean|jeans|pant|trouser|skirt|short|bottom)\b/i.test(t)) return 1;
  if (/\b(dress|gown|jumpsuit|frock|midi|maxi)\b/i.test(t)) return 2;
  if (/\b(shirt|tee|top|blouse|sweater|knit|jacket|coat|hoodie|crop)\b/i.test(t)) return 0;
  return 2;
}

const QuickTryOn: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  
  const { product } = (location.state as { product?: ProductState } | null) || {};
  const productResolved: ProductState = product ?? {
    id: Date.now(),
    image: "pink.png",
    title: "Signature Collection",
    category: "Premium Wear",
    price: "$129.00",
  };

  const [userImg, setUserImg] = useState<string | null>(null);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [selectedSize, setSelectedSize] = useState("M");
  const [isProcessing, setIsProcessing] = useState(false);
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const [age, setAge] = useState(""); // Age state
  const [aiSize, setAiSize] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const sizes = ["XS", "S", "M", "L", "XL"];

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
    toast.loading("LightX try-on — often 15–90s, please wait…", { id: "quick-try-processing" });
    try {
      const personRes = await fetch(userImg);
      const personBlob = await personRes.blob();
      const styleImageUrl = getStyleImageUrlForTryOn(productResolved);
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

  // Cart logic
  const handleAddToBag = () => {
    dispatch(addProductToTheCart({
      id: typeof productResolved.id === "number" ? productResolved.id : Number(productResolved.id) || Date.now(),
      title: productResolved.title,
      price: String(productResolved.price).replace("$", ""),
      image: productResolved.image.replace("/assets/", ""),
      quantity: 1,
      stock: true
    }));
    toast.success(`${productResolved.title} added to bag! 🛍️`);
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

  return (
    <div className="studio">
      <button className="back-btn" onClick={() => navigate(-1)}>
        <ArrowLeft size={18} /> Back
      </button>

      <aside className="panel product-detail-panel">
        <div className="full-dress-view">
          <img
            src={
              productResolved.image.startsWith("http")
                ? productResolved.image
                : `/assets/${productResolved.image.replace("/assets/", "")}`
            }
            alt={productResolved.title}
            className="main-dress-img"
            loading="eager"
            decoding="async"
          />
        </div>

        <div className="product-text-content">
          <span className="product-category">{productResolved.category}</span>
          <h1 className="serif-title">{productResolved.title}</h1>
          <p className="price-tag">{productResolved.price}</p>

          <div className="size-section">
            <span className="label select-size-label">Select Size</span>
            <div className="size-grid">
              {sizes.map((s) => (
                <button
                  key={s}
                  className={`size-btn ${selectedSize === s ? "active" : ""}`}
                  onClick={() => setSelectedSize(s)}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="ai-size-box">
            <h3 className="ai-title"><Sparkles size={16} /> AI Personal Tailor</h3>
            <div className="ai-form">
              <input type="number" placeholder="Ht (cm)" value={height} onChange={(e) => setHeight(e.target.value)} />
              <input type="number" placeholder="Wt (kg)" value={weight} onChange={(e) => setWeight(e.target.value)} />
              <input type="number" placeholder="Age" value={age} onChange={(e) => setAge(e.target.value)} />
              <button className="btn primary ai-calc-btn" onClick={getAISize}>Match</button>
            </div>
          </div>

          <div className="purchase-actions">
            <button className="btn primary buy-btn" onClick={handleAddToBag}>ADD TO BAG</button>
          </div>
        </div>
      </aside>

      <main className="workspace">
        <div className={`mirror ${isProcessing ? "scanning" : ""}`}>
          {!userImg ? (
            <div className="upload-zone" onClick={() => fileInputRef.current?.click()}>
              <input type="file" hidden ref={fileInputRef} onChange={handleUpload} accept="image/*" />
              <div className="upload-plus">+</div>
              <p>Upload photo to try on</p>
            </div>
          ) : (
            <img
              src={resultImage || userImg}
              className="preview"
              alt="Try-on result"
              loading="eager"
              decoding="async"
            />
          )}
          {isProcessing && <div className="scanner" />}
        </div>

        <div className="action-hub">
          <button
            className="action-icon-btn"
            onClick={() => {
              if (userImg) URL.revokeObjectURL(userImg);
              setUserImg(null);
              setResultImage(null);
            }}
          >
            <RotateCcw size={20} />
            <span>Reset</span>
          </button>
          
          <button className="btn primary generate-btn" onClick={startAI} disabled={isProcessing || !userImg}>
            <Sparkles size={18} />
            {isProcessing ? "Styling..." : "Generate AI Look"}
          </button>

          <button className="action-icon-btn" onClick={handleSave} disabled={!userImg && !resultImage}>
            <Download size={20} />
            <span>Save</span>
          </button>
        </div>
      </main>
    </div>
  );
};

export default QuickTryOn;