import React, { useState, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { ArrowLeft, Upload, Sparkles, ShoppingBag } from "lucide-react";
import "./QuickTryOn.css";

const QuickTryOn: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const product = location.state?.product;

  const [userImg, setUserImg] = useState<string | null>(null);
  const [selectedSize, setSelectedSize] = useState("M");
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const sizes = ["XS", "S", "M", "L", "XL"];

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setUserImg(URL.createObjectURL(file));
  };

  const startAI = () => {
    if (!userImg) return toast.error("Please upload your photo");
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      toast.success("AI Styling Complete! ✨");
    }, 3500);
  };

  return (
    <div className="studio">
      <button className="back-btn" onClick={() => navigate(-1)}>
        <ArrowLeft size={18} /> Back
      </button>

      {/* LEFT SIDE: PRODUCT SHOWCASE */}
      <aside className="panel product-detail-panel">
        <div className="full-dress-view">
          <img src={product?.image} alt={product?.title} className="main-dress-img" />
        </div>
        
        <div className="product-text-content">
          <span className="product-category">{product?.category}</span>
          <h1 className="serif-title">{product?.title}</h1>
          <p className="price-tag">{product?.price}</p>
          <p className="description">
            Expertly tailored with premium fabric, this piece from our Autumn Collection 
            offers a blend of timeless elegance and modern comfort.
          </p>

          <div className="size-section">
            <div className="size-header">
              <span className="label">Select Size</span>
              <span className="recommendation">AI Suggestion: <b>Size M</b></span>
            </div>
            <div className="size-grid">
              {sizes.map((s) => (
                <button 
                  key={s} 
                  className={`size-btn ${selectedSize === s ? 'active' : ''}`}
                  onClick={() => setSelectedSize(s)}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="purchase-actions">
            <button className="btn primary buy-btn" onClick={() => toast.success("Proceeding to checkout")}>
              Buy Now
            </button>
            <button className="btn ghost cart-btn">
              <ShoppingBag size={20} />
            </button>
          </div>
        </div>
      </aside>

      {/* RIGHT SIDE: AI WORKSPACE (From your CSS) */}
      <main className="workspace">
        <div className={`mirror ${isProcessing ? "scanning" : ""}`}>
          {!userImg ? (
            <div className="upload-zone" onClick={() => fileInputRef.current?.click()}>
              <input type="file" hidden ref={fileInputRef} onChange={handleUpload} accept="image/*" />
              <div className="upload-plus">+</div>
              <p>Upload full-body photo</p>
            </div>
          ) : (
            <img src={userImg} className="preview" alt="User" />
          )}
          {isProcessing && <div className="scanner" />}
        </div>

        <div className="controls">
          <button className="btn ghost" onClick={() => setUserImg(null)}>Reset</button>
          <button className="btn primary" onClick={startAI} disabled={isProcessing}>
            <Sparkles size={16} style={{marginRight: '8px'}} />
            {isProcessing ? "Generating Look..." : "Generate Look"}
          </button>
        </div>
      </main>
    </div>
  );
};

export default QuickTryOn;