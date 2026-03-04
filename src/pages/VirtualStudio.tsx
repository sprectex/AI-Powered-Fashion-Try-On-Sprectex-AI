import React, { useState, useRef } from "react";
import { toast } from "react-hot-toast";
import { Upload, Sparkles, RotateCcw, Download } from "lucide-react";
import "./VirtualStudio.css";

const bestSellers = [
  { id: 1, name: "Classic Beige Suit", image: "/assets/kurti1.png" },
  { id: 2, name: "Traditional Gharara", image: "/assets/gharara.png" },
  { id: 3, name: "Modern Grey Suit", image: "/assets/greysuit.png" },
  { id: 4, name: "Elegant Gold Outfit", image: "/assets/gold.png" },
];

const VirtualStudio: React.FC = () => {
  const [userImage, setUserImage] = useState<string | null>(null);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [recentTries, setRecentTries] = useState<string[]>([]);
  const [selectedStyle, setSelectedStyle] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setUserImage(url);
    setResultImage(null);
    toast.success("Photo uploaded successfully");
  };

  const handleStyleSelect = (name: string) => {
    setSelectedStyle(name);
    // Yahan notification show hogi jab outfit select hoga
    toast(`Outfit Selected: ${name}`, {
      icon: '👗',
      style: { borderRadius: '10px', background: '#333', color: '#fff' },
    });
  };

  const handleProcess = () => {
    if (!userImage) return toast.error("Please upload your photo first");
    if (!selectedStyle) return toast.error("Select an outfit from Best Sellers");
    
    setIsProcessing(true);
    toast.loading("AI Stylist is working...", { id: "processing" });

    setTimeout(() => {
      setResultImage(userImage);
      setRecentTries((prev) => [userImage, ...prev].slice(0, 4));
      setIsProcessing(false);
      toast.dismiss("processing");
      toast.success("New Look Generated! ✨");
    }, 4000);
  };

  const handleSave = () => {
    if (!resultImage) return toast.error("Nothing to save yet");
    const link = document.createElement("a");
    link.href = resultImage;
    link.download = "Lamsah-AI-Look.png";
    link.click();
    toast.success("PNG saved to device");
  };

  return (
    <div className="studio-30-50-20">
      {/* 30% - BEST SELLERS */}
      <aside className="panel-left">
        <h4 className="panel-title">Best Sellers</h4>
        <div className="cards-grid">
          {bestSellers.map((item) => (
            <div
              key={item.id}
              className={`style-card ${selectedStyle === item.name ? "active" : ""}`}
              onClick={() => handleStyleSelect(item.name)}
            >
              <img src={item.image} alt={item.name} />
              <span>{item.name}</span>
            </div>
          ))}
        </div>
      </aside>

      {/* 50% - MIRROR WORKSPACE */}
      <main className="workspace-center">
        <div className={`mirror-frame ${isProcessing ? "is-scanning" : ""}`}>
          {!userImage ? (
            <div className="upload-zone" onClick={() => fileInputRef.current?.click()}>
              <input type="file" hidden ref={fileInputRef} onChange={handleUpload} accept="image/*" />
              <div className="upload-content">
                <div className="icon-plus">+</div>
                <h3>Identity Upload</h3>
                <p>Click to upload a full-body portrait</p>
              </div>
            </div>
          ) : (
            <div className="image-container">
              <img src={resultImage || userImage} className="main-preview" alt="User Preview" />
              {isProcessing && <div className="scanning-bar" />}
            </div>
          )}
        </div>

        <div className="control-bar">
          <button className="btn-icon" title="Reset" onClick={() => {setUserImage(null); setSelectedStyle(null);}}>
            <RotateCcw size={20} />
          </button>
          <button className="btn-main" onClick={handleProcess} disabled={isProcessing}>
            <Sparkles size={18} /> {isProcessing ? "Styling..." : "Generate AI Look"}
          </button>
          <button className="btn-icon" title="Save PNG" onClick={handleSave}>
            <Download size={20} />
          </button>
        </div>
      </main>

      {/* 20% - HISTORY */}
      <aside className="panel-right">
        <h4 className="panel-title">Recent History</h4>
        <div className="history-stack">
          {recentTries.length === 0 ? <p className="muted-text">No history available</p> : 
            recentTries.map((img, i) => (
              <div key={i} className="history-item">
                <img src={img} alt="Recent Try" />
              </div>
            ))
          }
        </div>
      </aside>
    </div>
  );
};

export default VirtualStudio;