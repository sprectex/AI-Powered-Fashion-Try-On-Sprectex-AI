import React, { useState, useRef, useEffect, useCallback } from "react";
import type { NormalizedLandmark } from "@mediapipe/tasks-vision";
import { toast } from "react-hot-toast";
import { Sparkles, RotateCcw, Download, MessageCircle, Mail, Facebook, Share2 } from "lucide-react";
import { getPoseLandmarker } from "../utils/poseLandmarkerSingleton";
import { paintPoseOverlay, clearPoseOverlay } from "../utils/paintPoseOverlay";
import { paintGarmentWarp, clearGarmentCanvas } from "../utils/paintGarmentWarp";
import type { HemMode } from "../utils/torsoQuadFromPose";
import { requestVirtualTryOn, resolveCatalogueImageUrl, type LightxSegmentationType } from "../utils/lightxClient";
import {
  canUseNativeShare,
  copyLinkForShare,
  shareEmail,
  shareFacebook,
  shareNative,
  shareWhatsApp,
} from "../utils/socialShare";
import "./VirtualStudio.css";

type PoseStatus = "idle" | "loading" | "ok" | "none" | "error";

type DressOption = { id: number; name: string; image: string; hem: HemMode; file?: File };

const bestSellers: DressOption[] = [
  { id: 1, name: "Solid Brown Kameez", image: "/assets/shalwarkameez.jpg", hem: "hip" },
  { id: 2, name: "Denim Frock", image: "/assets/frok.jpg", hem: "knee" },
  { id: 3, name: "Floral Long Top", image: "/assets/redvelvet.png", hem: "waist" },
];

/** LightX segmentationType: 0 upper, 1 lower, 2 full  -  maps catalogue hem hints. */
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
  const [uploadedDress, setUploadedDress] = useState<DressOption | null>(null);
  const [poseStatus, setPoseStatus] = useState<PoseStatus>("idle");
  const [garmentApplying, setGarmentApplying] = useState(false);
  const [mannequinYaw, setMannequinYaw] = useState(0);
  const [mannequinZoom, setMannequinZoom] = useState(1);
  const [mannequinAutoSpin, setMannequinAutoSpin] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const dressInputRef = useRef<HTMLInputElement>(null);
  const imageContainerRef = useRef<HTMLDivElement>(null);
  const previewImageRef = useRef<HTMLImageElement>(null);
  const garmentCanvasRef = useRef<HTMLCanvasElement>(null);
  const poseCanvasRef = useRef<HTMLCanvasElement>(null);
  const landmarksRef = useRef<NormalizedLandmark[] | null>(null);
  const mannequinDragRef = useRef<{ active: boolean; x: number }>({ active: false, x: 0 });
  const workspaceAnchorRef = useRef<HTMLDivElement>(null);
  const introVideoRef = useRef<HTMLVideoElement>(null);

  const getSelectedDress = useCallback((): DressOption | null => {
    if (!selectedStyle) return null;
    if (uploadedDress && selectedStyle === uploadedDress.name) return uploadedDress;
    return bestSellers.find((b) => b.name === selectedStyle) ?? null;
  }, [selectedStyle, uploadedDress]);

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
    const item = getSelectedDress();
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
  }, [selectedStyle, getSelectedDress]);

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

  const handleDressUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadedDress((prev) => {
      if (prev?.image.startsWith("blob:")) URL.revokeObjectURL(prev.image);
      return prev;
    });
    const url = URL.createObjectURL(file);
    const uploaded: DressOption = {
      id: 4,
      name: file.name.replace(/\.[^/.]+$/, "") || "Uploaded Dress",
      image: url,
      hem: "hip",
      file,
    };
    setUploadedDress(uploaded);
    setSelectedStyle(uploaded.name);
    toast.success("Dress uploaded and selected");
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
        toast.error("No body pose detected  -  try a clearer full-body photo");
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

  useEffect(() => {
    return () => {
      if (userImage) URL.revokeObjectURL(userImage);
      if (uploadedDress?.image.startsWith("blob:")) URL.revokeObjectURL(uploadedDress.image);
    };
  }, [userImage, uploadedDress]);

  useEffect(() => {
    if (!mannequinAutoSpin) return;
    const timer = window.setInterval(() => {
      setMannequinYaw((prev) => (prev >= 180 ? -180 : prev + 2));
    }, 40);
    return () => window.clearInterval(timer);
  }, [mannequinAutoSpin]);

  const handleStyleSelect = (name: string) => {
    setSelectedStyle((prev) => {
      if (prev === name) {
        toast("Outfit cleared  -  pose overlay back on", { icon: "✓" });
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
   * Dev proxy: POST /api/lightx/virtual-try-on  -  set LIGHTX_API_KEY in .env.local only.
   * Catalogue URL must be fetchable by the dev server (same origin / absolute URL to your site).
   */
  const handleProcess = async () => {
    if (!userImage) return toast.error("Please upload your photo first");
    if (!selectedStyle) return toast.error("Select an outfit from Best Sellers");
    const item = getSelectedDress();
    if (!item) return toast.error("Invalid outfit selection");

    setIsProcessing(true);
    toast.loading("Creating your look… this may take up to a minute or two.", { id: "processing" });

    try {
      const personRes = await fetch(userImage);
      const personBlob = await personRes.blob();
      const styleImageUrl = item.file ? undefined : resolveCatalogueImageUrl(item.image);
      const { outputUrl } = await requestVirtualTryOn({
        personBlob,
        styleBlob: item.file,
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
    const src = resultImage || userImage;
    if (!src) return toast.error("Nothing to download yet");
    const link = document.createElement("a");
    link.href = src;
    link.download = resultImage ? "Lamsah-AI-Look.png" : "Lamsah-studio-photo.png";
    link.click();
    toast.success("Saved to your device");
  };

  const getStudioPageUrl = () => `${window.location.origin}/virtual-studio`;

  const buildStudioShare = () => {
    const pageUrl = getStudioPageUrl();
    const lines = ["I'm trying outfits in Lamsah Virtual Studio.", pageUrl];
    if (selectedStyle) lines.splice(1, 0, `Outfit: ${selectedStyle}`);
    return { subject: "Lamsah Virtual Studio", body: lines.join("\n\n") };
  };

  const openWhatsAppShare = () => {
    const { body } = buildStudioShare();
    shareWhatsApp(body);
    toast.success("Opening WhatsApp…");
  };

  const openEmailShare = async () => {
    const { subject, body } = buildStudioShare();
    await shareEmail(subject, body);
    toast.success("Opening Gmail — message also copied to clipboard");
  };

  const handleFacebookShare = () => {
    shareFacebook(getStudioPageUrl());
    toast.success("Opening Facebook…");
  };

  const handleCopyShareLink = async () => {
    const ok = await copyLinkForShare(getStudioPageUrl());
    if (ok) toast.success("Link copied");
    else toast.error("Could not copy link");
  };

  const handleNativeShare = async () => {
    if (!canUseNativeShare()) {
      await handleCopyShareLink();
      return;
    }
    const url = getStudioPageUrl();
    const { subject, body } = buildStudioShare();
    const result = await shareNative({
      title: subject,
      text: body,
      url,
      imageSrc: resultImage || userImage,
    });
    if (result === "unsupported" || result === "error") {
      await handleCopyShareLink();
      return;
    }
    if (result === "shared") toast.success("Shared");
  };

  const aiWorking =
    Boolean(userImage) &&
    (poseStatus === "loading" || isProcessing || garmentApplying);
  const mannequinImage = resultImage || userImage;

  const scrollToWorkspace = useCallback(() => {
    workspaceAnchorRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  const scrollToHowItWorks = useCallback(() => {
    document.getElementById("vs-how-it-works")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  useEffect(() => {
    const el = introVideoRef.current;
    if (!el) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => {
      if (mq.matches) {
        el.pause();
        el.removeAttribute("autoplay");
      } else {
        el.setAttribute("autoplay", "");
        void el.play().catch(() => {});
      }
    };
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  return (
    <div className="virtual-studio-page">
      <section className="vs-intro" aria-labelledby="vs-intro-heading">
        <div className="vs-intro__shell">
          <div className="vs-intro__layout">
            <div className="vs-intro__copy">
              <h1 id="vs-intro-heading" className="vs-intro__title">
                Everything You Need for Fashion Content Creation
              </h1>
              <p className="vs-intro__desc">
                Pick a dress you love from our best sellers or by uploading your own piece, then add your full-body photo
                and preview how it looks on you. It's the easiest way to try different outfits on yourself before you buy.
              </p>
              <div className="vs-intro__actions">
                <button type="button" className="vs-intro__btn-primary" onClick={scrollToWorkspace}>
                  Try now
                </button>
                <button type="button" className="vs-intro__btn-link" onClick={scrollToHowItWorks}>
                  How it works
                </button>
              </div>
            </div>
            <div className="vs-intro__visual">
              <div className="vs-intro__dots" aria-hidden />
              <div className="vs-intro__cards">
                <div className="vs-intro__card vs-intro__card--pic vs-intro__card--knockout-dark">
                  <img
                    src="/assets/virtualstudio.png"
                    alt="Lilac wrap maxi dress for virtual try-on preview"
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <div className="vs-intro__card vs-intro__card--video">
                  <video
                    ref={introVideoRef}
                    className="vs-intro__video"
                    src="/assets/virtualstudio.mp4"
                    muted
                    loop
                    playsInline
                    autoPlay
                    preload="metadata"
                    disablePictureInPicture
                    disableRemotePlayback
                    controls={false}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="studio-30-50-20" ref={workspaceAnchorRef}>
        {/* 30% - BEST SELLERS */}
        <aside className="panel-left">
        <div className="panel-heading">
          <h4 className="panel-title">Best Sellers</h4>
          <p className="panel-subtitle">Pick one outfit or upload your own dress</p>
        </div>
        <div className="cards-grid">
          {bestSellers.map((item) => (
            <div
              key={item.id}
              className={`style-card ${selectedStyle === item.name ? "active" : ""}`}
              onClick={() => handleStyleSelect(item.name)}
            >
              <img src={item.image} alt={item.name} loading="lazy" decoding="async" />
              <span>{item.name}</span>
            </div>
          ))}
          <div
            className={`style-card style-card-upload ${
              uploadedDress && selectedStyle === uploadedDress.name ? "active" : ""
            }`}
            onClick={() => {
              if (uploadedDress) {
                handleStyleSelect(uploadedDress.name);
                return;
              }
              dressInputRef.current?.click();
            }}
          >
            {uploadedDress ? (
              <>
                <img
                  src={uploadedDress.image}
                  alt={uploadedDress.name}
                  loading="lazy"
                  decoding="async"
                />
                <span>{uploadedDress.name}</span>
                <button
                  type="button"
                  className="upload-card-action"
                  onClick={(e) => {
                    e.stopPropagation();
                    dressInputRef.current?.click();
                  }}
                >
                  Change image
                </button>
              </>
            ) : (
              <div className="upload-style-placeholder">
                <div className="upload-style-plus">+</div>
                <span>Upload Dress</span>
              </div>
            )}
            <input
              ref={dressInputRef}
              type="file"
              hidden
              accept="image/*"
              onChange={handleDressUpload}
            />
          </div>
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
                loading="eager"
                decoding="async"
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
              <span className="pose-status-shimmer">Detecting body pose  -  AI is scanning…</span>
            )}
            {garmentApplying && poseStatus === "ok" && (
              <span className="pose-status-shimmer">Placing garment  -  almost there…</span>
            )}
            {poseStatus === "ok" &&
              !garmentApplying &&
              (selectedStyle
                ? `Try-on: ${selectedStyle}  -  click again to show skeleton`
                : "Body pose detected  -  pick an outfit to fit")}
            {poseStatus === "none" && "No pose found  -  use a full-body photo"}
            {poseStatus === "error" && "Could not run pose detection"}
          </p>
        )}

        <div className="vs-control-stack">
          <button
            type="button"
            className="vs-generate-btn"
            onClick={handleProcess}
            disabled={isProcessing}
          >
            <Sparkles size={15} strokeWidth={2} />
            {isProcessing ? "Styling…" : "Generate AI Look"}
          </button>

          <div className="vs-preview-actions" role="group" aria-label="Photo and sharing actions">
            <div className="vs-action-toolbar">
              <button
                type="button"
                className="vs-action-btn vs-action-btn--reset"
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
                aria-label="Clear photo, pose, and generated look"
              >
                <span className="vs-action-btn__icon" aria-hidden>
                  <RotateCcw size={15} strokeWidth={2} />
                </span>
                <span className="vs-action-btn__label">Reset</span>
              </button>
              <button
                type="button"
                className="vs-action-btn vs-action-btn--save"
                onClick={handleSave}
                disabled={!userImage && !resultImage}
                aria-label="Download image"
              >
                <span className="vs-action-btn__icon" aria-hidden>
                  <Download size={15} strokeWidth={2} />
                </span>
                <span className="vs-action-btn__label">Download</span>
              </button>
            </div>
            <div className="vs-action-share">
              <span className="vs-action-share__kicker">Share</span>
              <div className="vs-action-share__grid">
                <button
                  type="button"
                  className="vs-action-btn vs-action-btn--whatsapp"
                  onClick={openWhatsAppShare}
                  title="Share via WhatsApp"
                  aria-label="Share via WhatsApp"
                >
                  <span className="vs-action-btn__icon" aria-hidden>
                    <MessageCircle size={15} strokeWidth={2} />
                  </span>
                  <span className="vs-action-btn__label">WhatsApp</span>
                </button>
                <button
                  type="button"
                  className="vs-action-btn vs-action-btn--email"
                  onClick={openEmailShare}
                  title="Share via email"
                  aria-label="Share via email"
                >
                  <span className="vs-action-btn__icon" aria-hidden>
                    <Mail size={15} strokeWidth={2} />
                  </span>
                  <span className="vs-action-btn__label">Email</span>
                </button>
                <button
                  type="button"
                  className="vs-action-btn vs-action-btn--facebook"
                  onClick={handleFacebookShare}
                  title="Share on Facebook"
                  aria-label="Share on Facebook"
                >
                  <span className="vs-action-btn__icon" aria-hidden>
                    <Facebook size={15} strokeWidth={2} />
                  </span>
                  <span className="vs-action-btn__label">Facebook</span>
                </button>
                <button
                  type="button"
                  className="vs-action-btn vs-action-btn--native"
                  onClick={() => void handleCopyShareLink()}
                  title="Copy share link"
                  aria-label="Copy share link"
                >
                  <span className="vs-action-btn__icon" aria-hidden>
                    <Share2 size={15} strokeWidth={2} />
                  </span>
                  <span className="vs-action-btn__label">Copy link</span>
                </button>
                {canUseNativeShare() && (
                  <button
                    type="button"
                    className="vs-action-btn vs-action-btn--native vs-action-btn--span2"
                    onClick={() => void handleNativeShare()}
                    title="Share using your device"
                    aria-label="Share using your device"
                  >
                    <span className="vs-action-btn__icon" aria-hidden>
                      <Share2 size={15} strokeWidth={2} />
                    </span>
                    <span className="vs-action-btn__label">Share sheet</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
        </main>

        {/* 20% - HISTORY */}
        <aside className="panel-right">
        <div className="panel-heading">
          <h4 className="panel-title">Recent History</h4>
          <p className="panel-subtitle">Your last generated looks</p>
        </div>
        <div className="history-stack">
          {recentTries.length === 0 ? <p className="muted-text">No history available</p> : 
            recentTries.map((img, i) => (
              <div key={i} className="history-item">
                <img src={img} alt="Recent Try" loading="lazy" decoding="async" />
              </div>
            ))
          }
        </div>
        </aside>
      </div>

      <section className="vs-preview" id="vs-how-it-works" aria-labelledby="vs-preview-heading">
        <div className="vs-preview__shell">
          <div className="vs-preview__grid">
            <div className="vs-preview__visual">
              <div className="vs-preview__stage-frame">
                <div className="vs-preview__dots" aria-hidden />
                <div className="mannequin-stage-wrap">
                  <div
                    className="mannequin-stage"
                    onPointerDown={(e) => {
                      if (!mannequinImage) return;
                      mannequinDragRef.current = { active: true, x: e.clientX };
                      setMannequinAutoSpin(false);
                      (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
                    }}
                    onPointerMove={(e) => {
                      if (!mannequinDragRef.current.active || !mannequinImage) return;
                      const deltaX = e.clientX - mannequinDragRef.current.x;
                      mannequinDragRef.current.x = e.clientX;
                      setMannequinYaw((prev) => {
                        const next = prev + deltaX * 0.28;
                        return Math.max(-55, Math.min(55, next));
                      });
                    }}
                    onPointerUp={(e) => {
                      mannequinDragRef.current.active = false;
                      (e.currentTarget as HTMLDivElement).releasePointerCapture(e.pointerId);
                    }}
                    onPointerCancel={() => {
                      mannequinDragRef.current.active = false;
                    }}
                  >
                    {mannequinImage ? (
                      <img
                        src={mannequinImage}
                        alt="AI mannequin preview"
                        className="mannequin-image"
                        loading="eager"
                        decoding="async"
                        style={{
                          transform: `perspective(1300px) rotateY(${mannequinYaw}deg) scale(${mannequinZoom})`,
                        }}
                      />
                    ) : (
                      <div className="mannequin-empty">
                        Generate an AI look and it will appear here as a vertical preview.
                      </div>
                    )}
                    {mannequinImage && <p className="mannequin-drag-hint">Drag left or right to rotate</p>}
                  </div>

                  <div className="mannequin-controls">
                    <button
                      type="button"
                      className="mannequin-btn"
                      onClick={() => setMannequinYaw(0)}
                    >
                      Front
                    </button>
                    <button
                      type="button"
                      className="mannequin-btn"
                      onClick={() => setMannequinYaw(-35)}
                    >
                      Left
                    </button>
                    <button
                      type="button"
                      className="mannequin-btn"
                      onClick={() => setMannequinYaw(35)}
                    >
                      Right
                    </button>
                    <label className="mannequin-zoom">
                      Zoom
                      <input
                        type="range"
                        min={0.8}
                        max={1.35}
                        step={0.01}
                        value={mannequinZoom}
                        onChange={(e) => setMannequinZoom(Number(e.target.value))}
                      />
                    </label>
                    <button
                      type="button"
                      className={`mannequin-btn ${mannequinAutoSpin ? "is-active" : ""}`}
                      onClick={() => setMannequinAutoSpin((prev) => !prev)}
                    >
                      {mannequinAutoSpin ? "Stop Spin" : "Auto Spin"}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="vs-preview__copy">
              <p className="vs-preview__eyebrow">3D fitting room</p>
              <h2 id="vs-preview-heading" className="vs-preview__title">
                A quiet mirror for <span className="vs-preview__title-accent">the final check</span>
              </h2>
              <p className="vs-preview__lead">
                After you generate upstairs, the outfit appears in this panel. Spin it, zoom the details, and settle
                on the silhouette before you buy.
              </p>
              <ul className="vs-preview__tips" aria-label="Preview controls">
                <li className="vs-preview__tip">
                  <span className="vs-preview__tip-label">Drag</span>
                  <span className="vs-preview__tip-text">Sweep sideways on the image to rotate.</span>
                </li>
                <li className="vs-preview__tip">
                  <span className="vs-preview__tip-label">Presets</span>
                  <span className="vs-preview__tip-text">Front, left, and right snaps plus zoom.</span>
                </li>
                <li className="vs-preview__tip">
                  <span className="vs-preview__tip-label">Spin</span>
                  <span className="vs-preview__tip-text">Auto Spin for a slow walk-around.</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default VirtualStudio;