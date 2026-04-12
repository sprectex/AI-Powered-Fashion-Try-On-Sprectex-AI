import React, { useState, useRef, useEffect, useCallback } from "react";
import type { NormalizedLandmark } from "@mediapipe/tasks-vision";
import { toast } from "react-hot-toast";
import { Sparkles, RotateCcw, Download } from "lucide-react";
import { getPoseLandmarker } from "../utils/poseLandmarkerSingleton";
import { paintPoseOverlay, clearPoseOverlay } from "../utils/paintPoseOverlay";
import { paintGarmentWarp, clearGarmentCanvas } from "../utils/paintGarmentWarp";
import type { HemMode } from "../utils/torsoQuadFromPose";
import { requestVirtualTryOn, resolveCatalogueImageUrl, type LightxSegmentationType } from "../utils/lightxClient";
import "./VirtualStudio.css";

type PoseStatus = "idle" | "loading" | "ok" | "none" | "error";

const bestSellers: { id: number; name: string; image: string; hem: HemMode }[] = [
  { id: 1, name: "Solid Pink T-Shirt", image: "/assets/tshirt.png", hem: "hip" },
  { id: 2, name: "Denim Frock", image: "/assets/frok.jpg", hem: "knee" },
  { id: 3, name: "Floral Long Top", image: "/assets/top.jpg", hem: "waist" },
  { id: 4, name: "Grey Croptop", image: "/assets/croptop.jpg", hem: "crop" },
  { id: 5, name: "Brown Knit Sweater", image: "/assets/brown-knit-tryon.png", hem: "waist" },
  { id: 6, name: "Classic White Tee", image: "/assets/tshirt.png", hem: "hip" },
  { id: 7, name: "Rose Garden Blouse", image: "/assets/top.jpg", hem: "waist" },
  { id: 8, name: "Sporty Crop Tank", image: "/assets/croptop.jpg", hem: "crop" },
  { id: 9, name: "Tiered Denim Dress", image: "/assets/frok.jpg", hem: "knee" },
  { id: 10, name: "Cable Knit Pullover", image: "/assets/brown-knit-tryon.png", hem: "hip" },
  { id: 11, name: "Editorial Cut-out Dress", image: "/assets/WhatsApp_Image_2026-04-10_at_9.59.30_PM-removebg-preview.png", hem: "knee" },
  { id: 12, name: "Everyday Crew Neck", image: "/assets/tshirt.png", hem: "hip" },
  { id: 13, name: "Boho Floral Tunic", image: "/assets/top.jpg", hem: "waist" },
  { id: 14, name: "Minimal Crop", image: "/assets/croptop.jpg", hem: "crop" },
  { id: 15, name: "Weekend Denim Midi", image: "/assets/frok.jpg", hem: "knee" },
];

/** LightX segmentationType: 0 upper, 1 lower, 2 full — maps catalogue hem hints. */
function hemToSegmentation(hem: HemMode): LightxSegmentationType {
  switch (hem) {
    case "crop":
    case "waist":
      return 0;
    case "hip":
      return 2;
    case "knee":
    default:
      return 2;
  }
}

const STAR_POSITIONS = Array.from({ length: 28 }, (_, i) => ({
  left: `${(i * 17 + (i % 5) * 11) % 100}%`,
  top: `${(i * 23 + (i % 3) * 19) % 100}%`,
  delay: `${(i % 10) * 0.12}s`,
}));

const VirtualStudio: React.FC = () => {
  const [userImage, setUserImage] = useState<string | null>(null);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [recentTries, setRecentTries] = useState<string[]>([]);
  const [selectedStyle, setSelectedStyle] = useState<string | null>(null);
  const [poseStatus, setPoseStatus] = useState<PoseStatus>("idle");
  const [garmentApplying, setGarmentApplying] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageContainerRef = useRef<HTMLDivElement>(null);
  const previewImageRef = useRef<HTMLImageElement>(null);
  const garmentCanvasRef = useRef<HTMLCanvasElement>(null);
  const poseCanvasRef = useRef<HTMLCanvasElement>(null);
  const landmarksRef = useRef<NormalizedLandmark[] | null>(null);

  const applyGarmentLayer = useCallback((lm: NormalizedLandmark[] | null) => {
    const container = imageContainerRef.current;
    const imgEl = previewImageRef.current;
    const gCanvas = garmentCanvasRef.current;
    const pCanvas = poseCanvasRef.current;
    if (!container || !imgEl || !gCanvas || !imgEl.naturalWidth) return;

    const restorePoseSkeleton = () => {
      const lmNow = landmarksRef.current;
      if (pCanvas && lmNow?.length) {
        paintPoseOverlay(pCanvas, container, imgEl, lmNow);
      }
    };

    if (!lm?.length || !selectedStyle) {
      clearGarmentCanvas(gCanvas);
      restorePoseSkeleton();
      return;
    }
    const item = bestSellers.find((b) => b.name === selectedStyle);
    if (!item) {
      clearGarmentCanvas(gCanvas);
      restorePoseSkeleton();
      return;
    }
    setGarmentApplying(true);
    gCanvas.classList.remove("garment-reveal");
    const g = new Image();
    g.onload = () => {
      paintGarmentWarp(gCanvas, container, imgEl, lm, g, item.hem);
      if (poseCanvasRef.current) clearPoseOverlay(poseCanvasRef.current);
      setGarmentApplying(false);
      gCanvas.classList.add("garment-reveal");
      window.setTimeout(() => gCanvas.classList.remove("garment-reveal"), 900);
    };
    g.onerror = () => {
      clearGarmentCanvas(gCanvas);
      restorePoseSkeleton();
      setGarmentApplying(false);
      toast.error("Could not load outfit image (check public /assets files).");
    };
    g.src = item.image;
  }, [selectedStyle]);

  const redrawPose = useCallback(() => {
    const container = imageContainerRef.current;
    const img = previewImageRef.current;
    const canvas = poseCanvasRef.current;
    const lm = landmarksRef.current;
    if (!container || !img || !canvas || !lm?.length || !img.naturalWidth) return;
    paintPoseOverlay(canvas, container, img, lm);
  }, []);

  const redrawPoseAndGarment = useCallback(() => {
    if (selectedStyle && landmarksRef.current?.length) {
      applyGarmentLayer(landmarksRef.current);
    } else {
      redrawPose();
      applyGarmentLayer(landmarksRef.current);
    }
  }, [redrawPose, applyGarmentLayer, selectedStyle]);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (userImage) URL.revokeObjectURL(userImage);
    setPoseStatus("idle");
    landmarksRef.current = null;
    if (garmentCanvasRef.current) clearGarmentCanvas(garmentCanvasRef.current);
    const url = URL.createObjectURL(file);
    setUserImage(url);
    setResultImage(null);
    toast.success("Photo uploaded successfully");
  };

  const runPoseOnPreview = useCallback(async () => {
    const img = previewImageRef.current;
    const container = imageContainerRef.current;
    const canvas = poseCanvasRef.current;
    if (!img || !container || !canvas || !img.naturalWidth) return;

    setPoseStatus("loading");
    clearPoseOverlay(canvas);
    if (garmentCanvasRef.current) clearGarmentCanvas(garmentCanvasRef.current);

    try {
      const landmarker = await getPoseLandmarker();
      const result = landmarker.detect(img);
      const lm = result.landmarks[0];
      if (!lm?.length) {
        landmarksRef.current = null;
        setPoseStatus("none");
        toast.error("No body pose detected — try a clearer full-body photo");
        return;
      }
      landmarksRef.current = lm;
      setPoseStatus("ok");
      if (selectedStyle) {
        applyGarmentLayer(lm);
      } else {
        paintPoseOverlay(canvas, container, img, lm);
      }
    } catch (err) {
      console.error(err);
      landmarksRef.current = null;
      if (garmentCanvasRef.current) clearGarmentCanvas(garmentCanvasRef.current);
      setPoseStatus("error");
      toast.error("Pose detection failed");
    }
  }, [applyGarmentLayer, selectedStyle]);

  useEffect(() => {
    const container = imageContainerRef.current;
    if (!container || !userImage) return;

    const ro = new ResizeObserver(() => redrawPoseAndGarment());
    ro.observe(container);
    return () => ro.disconnect();
  }, [userImage, redrawPoseAndGarment]);

  useEffect(() => {
    applyGarmentLayer(landmarksRef.current);
  }, [selectedStyle, applyGarmentLayer]);

  const handleStyleSelect = (name: string) => {
    setSelectedStyle((prev) => {
      if (prev === name) {
        toast("Outfit cleared — pose overlay back on", { icon: "✓" });
        return null;
      }
      toast(`Outfit Selected: ${name}`, {
        icon: "👗",
        style: { borderRadius: "10px", background: "#333", color: "#fff" },
      });
      return name;
    });
  };

  /**
   * LightX Virtual Try-On (official flow): upload images via their API → aivirtualtryon → poll order-status.
   * Dev proxy: POST /api/lightx/virtual-try-on — set LIGHTX_API_KEY in .env.local only.
   * Catalogue URL must be fetchable by the dev server (same origin / absolute URL to your site).
   */
  const handleProcess = async () => {
    if (!userImage) return toast.error("Please upload your photo first");
    if (!selectedStyle) return toast.error("Select an outfit from Best Sellers");
    const item = bestSellers.find((b) => b.name === selectedStyle);
    if (!item) return toast.error("Invalid outfit selection");

    setIsProcessing(true);
    toast.loading("LightX try-on — often 15–90s, please wait…", { id: "processing" });

    try {
      const personRes = await fetch(userImage);
      const personBlob = await personRes.blob();
      const styleImageUrl = resolveCatalogueImageUrl(item.image);
      const { outputUrl } = await requestVirtualTryOn({
        personBlob,
        styleImageUrl,
        segmentationType: hemToSegmentation(item.hem),
      });
      setResultImage(outputUrl);
      setRecentTries((prev) => [outputUrl, ...prev].slice(0, 4));
      if (garmentCanvasRef.current) clearGarmentCanvas(garmentCanvasRef.current);
      toast.success("New look generated ✨");
    } catch (err) {
      console.error(err);
      toast.error(err instanceof Error ? err.message : "Virtual try-on failed");
    } finally {
      setIsProcessing(false);
      toast.dismiss("processing");
    }
  };

  const handleSave = () => {
    if (!resultImage) return toast.error("Nothing to save yet");
    const link = document.createElement("a");
    link.href = resultImage;
    link.download = "Lamsah-AI-Look.png";
    link.click();
    toast.success("PNG saved to device");
  };

  const aiWorking =
    Boolean(userImage) &&
    (poseStatus === "loading" || isProcessing || garmentApplying);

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
        <div
          className={`mirror-frame ${isProcessing ? "is-scanning" : ""} ${aiWorking ? "mirror-frame--ai-active" : ""}`}
        >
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
            <div className="image-container" ref={imageContainerRef}>
              <img
                ref={previewImageRef}
                src={resultImage || userImage}
                className="main-preview"
                alt="User Preview"
                onLoad={() => {
                  void runPoseOnPreview();
                }}
              />
              <canvas ref={garmentCanvasRef} className="garment-overlay-canvas" aria-hidden />
              <canvas ref={poseCanvasRef} className="pose-overlay-canvas" aria-hidden />

              <div
                className={`ai-working-overlay ${aiWorking ? "ai-working-overlay--visible" : ""}`}
                aria-hidden
              >
                <div className="ai-working-shimmer" />
                {STAR_POSITIONS.map((s, i) => (
                  <span
                    key={i}
                    className={`ai-star ai-star--${i % 4}`}
                    style={{
                      left: s.left,
                      top: s.top,
                      animationDelay: s.delay,
                    }}
                  />
                ))}
                <div className="ai-working-label">
                  {poseStatus === "loading" ? (
                    <>
                      <span className="ai-label-dot" aria-hidden />
                      Mapping body & pose
                    </>
                  ) : garmentApplying ? (
                    <>
                      <span className="ai-label-dot" aria-hidden />
                      Fitting outfit with AI
                    </>
                  ) : isProcessing ? (
                    <>
                      <span className="ai-label-dot" aria-hidden />
                      Generating your look
                    </>
                  ) : null}
                </div>
              </div>

              {isProcessing && <div className="scanning-bar" />}
            </div>
          )}
        </div>

        {userImage && (
          <p className="pose-status-line" role="status">
            {poseStatus === "loading" && (
              <span className="pose-status-shimmer">Detecting body pose — AI is scanning…</span>
            )}
            {garmentApplying && poseStatus === "ok" && (
              <span className="pose-status-shimmer">Placing garment — almost there…</span>
            )}
            {poseStatus === "ok" &&
              !garmentApplying &&
              (selectedStyle
                ? `Try-on: ${selectedStyle} — click again to show skeleton`
                : "Body pose detected — pick an outfit to fit")}
            {poseStatus === "none" && "No pose found — use a full-body photo"}
            {poseStatus === "error" && "Could not run pose detection"}
          </p>
        )}

        <div className="control-bar">
          <button
            className="btn-icon"
            title="Reset"
            onClick={() => {
              if (userImage) URL.revokeObjectURL(userImage);
              landmarksRef.current = null;
              if (poseCanvasRef.current) clearPoseOverlay(poseCanvasRef.current);
              if (garmentCanvasRef.current) clearGarmentCanvas(garmentCanvasRef.current);
              setPoseStatus("idle");
              setUserImage(null);
              setSelectedStyle(null);
              setResultImage(null);
            }}
          >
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