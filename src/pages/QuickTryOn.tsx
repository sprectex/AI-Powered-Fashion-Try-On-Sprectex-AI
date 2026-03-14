import React, { useState, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { ArrowLeft, Sparkles, Download, RotateCcw } from "lucide-react";
import { useAppDispatch } from "../hooks"; // Path apne project ke hisab se check karlein
import { addProductToTheCart } from "../features/cart/cartSlice"; // Path check karlein
import "./QuickTryOn.css";

const QuickTryOn: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  
  const { product } = location.state || {
    product: {
      id: Date.now(),
      image: "pink.png",
      title: "Signature Collection",
      category: "Premium Wear",
      price: "$129.00"
    }
  };

  const [userImg, setUserImg] = useState<string | null>(null);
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
    if (file) setUserImg(URL.createObjectURL(file));
  };

  const startAI = () => {
    if (!userImg) return toast.error("Please upload your photo first");
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      toast.success("AI Styling Complete! ✨");
    }, 3500);
  };

  const handleSave = () => {
    if (!userImg) return toast.error("Nothing to save!");
    const link = document.createElement("a");
    link.href = userImg;
    link.download = `my-style-${product?.title.replace(/\s+/g, '-').toLowerCase()}.png`;
    link.click();
    toast.success("Saved to gallery!");
  };

  // Cart logic
  const handleAddToBag = () => {
    dispatch(addProductToTheCart({
      id: product.id,
      title: product.title,
      price: product.price.toString().replace('$', ''),
      image: product.image.replace('/assets/', ''),
      quantity: 1,
      stock: true
    }));
    toast.success(`${product.title} added to bag! 🛍️`);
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
            src={product.image.startsWith('http') ? product.image : `/assets/${product.image.replace('/assets/', '')}`} 
            alt={product.title} 
            className="main-dress-img"
            style={{ width: '100%', height: '100%', objectFit: 'contain' }} 
          />
        </div>

        <div className="product-text-content">
          <span className="product-category">{product.category}</span>
          <h1 className="serif-title">{product.title}</h1>
          <p className="price-tag">{product.price}</p>

          <div className="size-section">
            <span className="label">Select Size</span>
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
            <img src={userImg} className="preview" alt="User" />
          )}
          {isProcessing && <div className="scanner" />}
        </div>

        <div className="action-hub">
          <button className="action-icon-btn" onClick={() => setUserImg(null)}><RotateCcw size={20} /><span>Reset</span></button>
          
          <button className="btn primary generate-btn" onClick={startAI} disabled={isProcessing || !userImg}>
            <Sparkles size={18} />
            {isProcessing ? "Styling..." : "Generate AI Look"}
          </button>

          <button className="action-icon-btn" onClick={handleSave} disabled={!userImg}>
            <Download size={20} />
            <span>Save</span>
          </button>
        </div>
      </main>
    </div>
  );
};

export default QuickTryOn;