import React, { useState, useRef, useEffect, useCallback } from "react";
import type { NormalizedLandmark } from "@mediapipe/tasks-vision";
import { toast } from "react-hot-toast";
import { RotateCcw, Download, MessageCircle, Mail, Facebook, Share2 } from "lucide-react";
import { getPoseLandmarker } from "../utils/poseLandmarkerSingleton";
import { paintPoseOverlay, clearPoseOverlay } from "../utils/paintPoseOverlay";
import { clearGarmentCanvas } from "../utils/paintGarmentWarp";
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
import {
  AI_MIRROR_SELECT_OUTFIT,
  readPendingOutfit,
  type AiMirrorOutfitPayload,
} from "../utils/aiMirrorStudioBridge";
import "./VirtualStudio.css";

type PoseStatus = "idle" | "loading" | "ok" | "none" | "error";

type DressOption = {
  id: number;
  name: string;
  image: string;
  hem: HemMode;
  category: string;
  price?: string;
  file?: File;
};

const FIT_SHADES: { id: HemMode; label: string; tone: string }[] = [
  { id: "crop", label: "Crop Cut", tone: "#c5a059" },
  { id: "waist", label: "Waist Line", tone: "#e8b4b8" },
  { id: "hip", label: "Hip Drape", tone: "#8a7340" },
  { id: "knee", label: "Knee Length", tone: "#a78bfa" },
];

const bestSellers: DressOption[] = [
  {
    id: 1,
    name: "Blue Bloom Midi",
    image: "/assets/dress-floral-midi.png",
    hem: "knee",
    category: "Casual",
    price: "189",
  },
  {
    id: 2,
    name: "Noir Wrap Midi",
    image: "/assets/dress-black-wrap.png",
    hem: "knee",
    category: "Party",
    price: "219",
  },
  {
    id: 3,
    name: "Lilac Lace Midi",
    image: "/assets/dress-lilac-lace.png",
    hem: "knee",
    category: "Party",
    price: "229",
  },
  {
    id: 4,
    name: "Taupe Long Coat",
    image: "/assets/coat-taupe-long.png",
    hem: "knee",
    category: "Formal",
    price: "349",
  },
  {
    id: 5,
    name: "Mauve Cascade Gown",
    image: "/assets/dress-mauve-maxi.png",
    hem: "knee",
    category: "Party",
    price: "329",
  },
  {
    id: 6,
    name: "Blush & Sky Co-ord",
    image: "/assets/set-pink-blue-co-ord.png",
    hem: "knee",
    category: "Formal",
    price: "279",
  },
  {
    id: 7,
    name: "Sky Shirt Dress",
    image: "/assets/dress-sky-shirt.png",
    hem: "knee",
    category: "Casual",
    price: "199",
  },
  {
    id: 8,
    name: "Crimson Velvet Gown",
    image: "/assets/redvelvet.png",
    hem: "knee",
    category: "Party",
    price: "389",
  },
  {
    id: 9,
    name: "Blush Tulle Gown",
    image: "/assets/pinkfrok.png",
    hem: "knee",
    category: "Party",
    price: "359",
  },
  {
    id: 10,
    name: "Noir Column Dress",
    image: "/assets/blackbodycon.png",
    hem: "knee",
    category: "Party",
    price: "249",
  },
  {
    id: 11,
    name: "Ivory Silk Wrap",
    image: "/assets/Silk.png",
    hem: "knee",
    category: "Formal",
    price: "299",
  },
  {
    id: 12,
    name: "Pearl Blazer Dress",
    image: "/assets/white.png",
    hem: "hip",
    category: "Formal",
    price: "269",
  },
  {
    id: 13,
    name: "Emerald Lehenga",
    image: "/assets/lehnga.png",
    hem: "knee",
    category: "Formal",
    price: "429",
  },
  {
    id: 14,
    name: "Azure Long Coat",
    image: "/assets/blue.png",
    hem: "knee",
    category: "Formal",
    price: "339",
  },
];

const CATALOGUE_CATEGORIES = [
  { id: "ALL", label: "All Looks" },
  ...Array.from(new Set(bestSellers.map((d) => d.category))).map((c) => ({
    id: c,
    label: c,
  })),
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

type VirtualStudioProps = {
  /** When true, skip the marketing intro (used on the single AI Mirror home page). */
  embedded?: boolean;
};

const VirtualStudio: React.FC<VirtualStudioProps> = ({ embedded = false }) => {
  const [userImage, setUserImage] = useState<string | null>(null);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [recentTries, setRecentTries] = useState<string[]>([]);
  const [selectedStyle, setSelectedStyle] = useState<string | null>(null);
  const [uploadedDress, setUploadedDress] = useState<DressOption | null>(null);
  const [poseStatus, setPoseStatus] = useState<PoseStatus>("idle");
  const [mannequinYaw, setMannequinYaw] = useState(0);
  const [mannequinZoom, setMannequinZoom] = useState(1);
  const [mannequinAutoSpin, setMannequinAutoSpin] = useState(false);
  const [catalogueFilter, setCatalogueFilter] = useState("ALL");
  const [fitShade, setFitShade] = useState<HemMode>("hip");
  const [showBefore, setShowBefore] = useState(false);
  const [processPhase, setProcessPhase] = useState<string>("");
  const [resultVisible, setResultVisible] = useState(false);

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
  const processAbortRef = useRef<AbortController | null>(null);
  const processIdRef = useRef(0);

  const getSelectedDress = useCallback((): DressOption | null => {
    if (!selectedStyle) return null;
    if (uploadedDress && selectedStyle === uploadedDress.name) {
      return { ...uploadedDress, hem: fitShade };
    }
    const found = bestSellers.find((b) => b.name === selectedStyle);
    return found ? { ...found, hem: fitShade } : null;
  }, [selectedStyle, uploadedDress, fitShade]);

  const filteredCatalogue = bestSellers.filter(
    (d) => catalogueFilter === "ALL" || d.category === catalogueFilter
  );

  const activeDress = getSelectedDress();

  const redrawPose = useCallback(() => {
    const container = imageContainerRef.current;
    const img = previewImageRef.current;
    const canvas = poseCanvasRef.current;
    const lm = landmarksRef.current;
    if (!container || !img || !canvas || !lm?.length || !img.naturalWidth) return;
    if (resultImage) return;
    paintPoseOverlay(canvas, container, img, lm);
  }, [resultImage]);

  const redrawPoseAndGarment = useCallback(() => {
    redrawPose();
    if (garmentCanvasRef.current) clearGarmentCanvas(garmentCanvasRef.current);
  }, [redrawPose]);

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
    setResultVisible(false);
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
      category: "CUSTOM",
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
      // Keep pose HUD only — never warp the dress onto the body until API finishes.
      paintPoseOverlay(canvas, container, img, lm);
      if (garmentCanvasRef.current) clearGarmentCanvas(garmentCanvasRef.current);
    } catch (err) {
      console.error(err);
      landmarksRef.current = null;
      if (garmentCanvasRef.current) clearGarmentCanvas(garmentCanvasRef.current);
      setPoseStatus("error");
      toast.error("Pose detection failed");
    }
  }, []);

  useEffect(() => {
    const container = imageContainerRef.current;
    if (!container || !userImage) return;

    let timer = 0;
    const ro = new ResizeObserver(() => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => redrawPoseAndGarment(), 90);
    });
    ro.observe(container);
    return () => {
      window.clearTimeout(timer);
      ro.disconnect();
    };
  }, [userImage, redrawPoseAndGarment]);

  useEffect(() => {
    // Clear any leftover live warp when selection changes; final look comes from API only.
    if (garmentCanvasRef.current) clearGarmentCanvas(garmentCanvasRef.current);
    if (!resultImage) {
      setResultVisible(false);
      redrawPose();
    }
  }, [selectedStyle, resultImage, redrawPose]);

  useEffect(() => {
    return () => {
      processAbortRef.current?.abort();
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

  const preloadImage = (url: string) =>
    new Promise<void>((resolve, reject) => {
      const img = new Image();
      img.decoding = "async";
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("Could not load try-on result"));
      img.src = url;
    });

  const handleProcess = async (styleNameOverride?: string) => {
    const styleName = styleNameOverride ?? selectedStyle;
    if (!userImage) return toast.error("Please upload your photo first");
    if (!styleName) return toast.error("Select an outfit from the catalogue");

    let item: DressOption | null = null;
    if (uploadedDress && styleName === uploadedDress.name) {
      item = { ...uploadedDress, hem: fitShade };
    } else {
      const found = bestSellers.find((b) => b.name === styleName);
      item = found ? { ...found, hem: fitShade } : null;
    }
    if (!item) return toast.error("Invalid outfit selection");

    processAbortRef.current?.abort();
    const abort = new AbortController();
    processAbortRef.current = abort;
    const requestId = ++processIdRef.current;

    setIsProcessing(true);
    setProcessPhase("Preparing your photo…");
    setShowBefore(false);
    setResultVisible(false);
    setResultImage(null);
    if (garmentCanvasRef.current) clearGarmentCanvas(garmentCanvasRef.current);
    if (poseCanvasRef.current) clearPoseOverlay(poseCanvasRef.current);
    toast.loading("Creating your look…", { id: "processing" });

    const phaseTimers = [
      window.setTimeout(() => {
        if (processIdRef.current === requestId) setProcessPhase("Fitting the outfit…");
      }, 1800),
      window.setTimeout(() => {
        if (processIdRef.current === requestId) setProcessPhase("Refining the look…");
      }, 8000),
      window.setTimeout(() => {
        if (processIdRef.current === requestId) setProcessPhase("Almost ready…");
      }, 20000),
    ];

    try {
      const personRes = await fetch(userImage, { signal: abort.signal });
      const personBlob = await personRes.blob();
      if (processIdRef.current === requestId) setProcessPhase("Fitting the outfit…");
      const styleImageUrl = item.file ? undefined : resolveCatalogueImageUrl(item.image);
      const { outputUrl } = await requestVirtualTryOn({
        personBlob,
        styleBlob: item.file,
        styleImageUrl,
        segmentationType: hemToSegmentation(item.hem),
        signal: abort.signal,
      });
      if (processIdRef.current !== requestId) return;

      setProcessPhase("Revealing your look…");
      await preloadImage(outputUrl);
      if (processIdRef.current !== requestId) return;

      setResultImage(outputUrl);
      setRecentTries((prev) => [outputUrl, ...prev].slice(0, 4));
      if (garmentCanvasRef.current) clearGarmentCanvas(garmentCanvasRef.current);
      if (poseCanvasRef.current) clearPoseOverlay(poseCanvasRef.current);
      // Next frame so CSS can fade the result in cleanly.
      requestAnimationFrame(() => {
        if (processIdRef.current === requestId) setResultVisible(true);
      });
      toast.success("Look ready", { id: "processing" });
    } catch (err) {
      if (abort.signal.aborted || (err instanceof DOMException && err.name === "AbortError")) {
        return;
      }
      if (processIdRef.current !== requestId) return;
      console.error(err);
      toast.error(err instanceof Error ? err.message : "Virtual try-on failed", { id: "processing" });
      redrawPose();
    } finally {
      phaseTimers.forEach((t) => window.clearTimeout(t));
      if (processIdRef.current === requestId) {
        setIsProcessing(false);
        setProcessPhase("");
      }
    }
  };

  const handleStyleSelect = (name: string) => {
    const dress = bestSellers.find((b) => b.name === name) ?? (uploadedDress?.name === name ? uploadedDress : null);

    if (selectedStyle === name && !isProcessing) {
      processAbortRef.current?.abort();
      processIdRef.current += 1;
      setIsProcessing(false);
      setProcessPhase("");
      setSelectedStyle(null);
      setResultImage(null);
      setResultVisible(false);
      setShowBefore(false);
      if (garmentCanvasRef.current) clearGarmentCanvas(garmentCanvasRef.current);
      redrawPose();
      return;
    }

    if (dress) setFitShade(dress.hem);
    setSelectedStyle(name);
    setResultImage(null);
    setResultVisible(false);
    setShowBefore(false);
    if (garmentCanvasRef.current) clearGarmentCanvas(garmentCanvasRef.current);
    redrawPose();

    // Start API try-on immediately; dress appears only when the final result is ready.
    // Switching outfits mid-run cancels the previous request.
    if (userImage) {
      void handleProcess(name);
    } else {
      toast("Upload your photo to generate the look", { icon: "📷" });
    }
  };

  const applyCatalogueOutfit = useCallback((payload: AiMirrorOutfitPayload) => {
    const hem = (payload.hem ?? "hip") as HemMode;
    const existing = bestSellers.find(
      (b) => b.name === payload.name || b.image === payload.image
    );
    if (existing) {
      setFitShade(existing.hem);
      setSelectedStyle(existing.name);
    } else {
      const uploaded: DressOption = {
        id: typeof payload.id === "number" ? payload.id : Date.now(),
        name: payload.name,
        image: payload.image,
        hem,
        category: "Upload",
      };
      setUploadedDress(uploaded);
      setFitShade(hem);
      setSelectedStyle(uploaded.name);
    }
    setResultImage(null);
    setResultVisible(false);
    setShowBefore(false);
    if (garmentCanvasRef.current) clearGarmentCanvas(garmentCanvasRef.current);
    workspaceAnchorRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  useEffect(() => {
    const pending = readPendingOutfit();
    if (pending) applyCatalogueOutfit(pending);

    const onSelect = (e: Event) => {
      const detail = (e as CustomEvent<AiMirrorOutfitPayload>).detail;
      if (detail) applyCatalogueOutfit(detail);
    };
    window.addEventListener(AI_MIRROR_SELECT_OUTFIT, onSelect);
    return () => window.removeEventListener(AI_MIRROR_SELECT_OUTFIT, onSelect);
  }, [applyCatalogueOutfit]);

  const handleSave = () => {
    const src = resultImage || userImage;
    if (!src) return toast.error("Nothing to download yet");
    const link = document.createElement("a");
    link.href = src;
    link.download = resultImage ? "AI MIRROR-AI-Look.png" : "AI MIRROR-studio-photo.png";
    link.click();
    toast.success("Saved to your device");
  };

  const getStudioPageUrl = () => `${window.location.origin}/virtual-studio`;

  const buildStudioShare = () => {
    const pageUrl = getStudioPageUrl();
    const lines = ["I'm trying outfits in AI Mirror Virtual Studio.", pageUrl];
    if (selectedStyle) lines.splice(1, 0, `Outfit: ${selectedStyle}`);
    return { subject: "AI Mirror Virtual Studio", body: lines.join("\n\n") };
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
    Boolean(userImage) && (poseStatus === "loading" || isProcessing);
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
    <div className={`virtual-studio-page${embedded ? " virtual-studio-page--clean" : ""}`}>
      {embedded && (
        <div className="vs-embedded-heading">
          <img src="/assets/sprectex-logo.png" alt="Sprectex AI" className="vs-embedded-logo" />
          <span className="vs-embedded-kicker">SPRECTEX AI</span>
          <h2 className="vs-embedded-title">
            Pro <span>Studio</span>
          </h2>
          <p className="vs-embedded-desc">
            Catalogue left · your photo center · fit & details right.
          </p>
        </div>
      )}

      {!embedded && (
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
      )}

      {embedded ? (
      <div className="studio-pro" ref={workspaceAnchorRef}>
        {/* LEFT — Catalogue */}
        <aside className="studio-pro__panel studio-pro__left">
          <div className="studio-pro__panel-head">
            <h4>Catalogue</h4>
            <p>Looks to try</p>
          </div>

          <div className="studio-pro__cats">
            {CATALOGUE_CATEGORIES.map((cat) => {
              const count =
                cat.id === "ALL"
                  ? bestSellers.length
                  : bestSellers.filter((d) => d.category === cat.id).length;
              return (
                <button
                  key={cat.id}
                  type="button"
                  className={`studio-pro__cat ${catalogueFilter === cat.id ? "is-active" : ""}`}
                  onClick={() => setCatalogueFilter(cat.id)}
                >
                  <span>{cat.label}</span>
                  <em>{count}</em>
                </button>
              );
            })}
          </div>

          <div className="studio-pro__list">
            <p className="studio-pro__list-label">Products to try</p>
            {filteredCatalogue.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`studio-pro__product ${selectedStyle === item.name ? "is-active" : ""} ${isProcessing && selectedStyle !== item.name ? "is-dimmed" : ""}`}
                onClick={() => handleStyleSelect(item.name)}
              >
                <img src={item.image} alt="" loading="lazy" decoding="async" />
                <div>
                  <span className="studio-pro__product-cat">{item.category}</span>
                  <strong>{item.name}</strong>
                </div>
              </button>
            ))}

            <button
              type="button"
              className={`studio-pro__product studio-pro__product--upload ${
                uploadedDress && selectedStyle === uploadedDress.name ? "is-active" : ""
              }`}
              onClick={() => {
                if (uploadedDress) handleStyleSelect(uploadedDress.name);
                else dressInputRef.current?.click();
              }}
            >
              <span className="studio-pro__upload-plus">+</span>
              <div>
                <span className="studio-pro__product-cat">Custom</span>
                <strong>{uploadedDress ? uploadedDress.name : "Upload outfit"}</strong>
              </div>
              <input
                ref={dressInputRef}
                type="file"
                hidden
                accept="image/*"
                onChange={handleDressUpload}
              />
            </button>
          </div>
        </aside>

        {/* CENTER — Upload / Preview */}
        <main className="studio-pro__center">
          <div
            className={`studio-pro__stage ${isProcessing ? "is-scanning" : ""} ${
              aiWorking ? "is-ai" : ""
            }`}
          >
            {!userImage ? (
              <div className="studio-pro__hint">Upload a full-body photo to begin</div>
            ) : (
              <div className="studio-pro__hint">
                {isProcessing
                  ? processPhase || "AI is generating your look…"
                  : poseStatus === "loading"
                    ? "Mapping your pose…"
                    : resultImage
                      ? selectedStyle
                        ? `Your look: ${selectedStyle}`
                        : "Look ready"
                      : selectedStyle
                        ? `Selected ${selectedStyle}`
                        : "Select a look from the catalogue"}
              </div>
            )}

            <input type="file" hidden ref={fileInputRef} onChange={handleUpload} accept="image/*" />

            {!userImage ? (
              <div className="studio-pro__upload" onClick={() => fileInputRef.current?.click()}>
                <div className="studio-pro__upload-orb">+</div>
                <h3>Upload your photo</h3>
                <p>Full-body portrait works best for AI fitting</p>
              </div>
            ) : (
              <div
                className={`image-container studio-pro__viewport ${isProcessing ? "is-processing" : ""} ${resultImage && resultVisible ? "has-result" : ""}`}
                ref={imageContainerRef}
              >
                <img
                  ref={previewImageRef}
                  src={userImage}
                  className="main-preview main-preview--base"
                  alt="Your photo"
                  loading="eager"
                  decoding="async"
                  onLoad={() => {
                    if (!resultImage && !isProcessing) void runPoseOnPreview();
                  }}
                />
                {resultImage && (
                  <img
                    src={resultImage}
                    className={`main-preview main-preview--result ${resultVisible && !showBefore ? "is-visible" : ""}`}
                    alt="Try-on result"
                    loading="eager"
                    decoding="async"
                  />
                )}
                {!showBefore && !resultImage && (
                  <>
                    <canvas
                      ref={garmentCanvasRef}
                      className="garment-overlay-canvas"
                      style={{
                        opacity: isProcessing ? 0 : 1,
                        pointerEvents: "none",
                        transition: "opacity 0.35s ease",
                      }}
                      aria-hidden
                    />
                    <canvas
                      ref={poseCanvasRef}
                      className="pose-overlay-canvas"
                      style={{
                        opacity: isProcessing ? 0 : 1,
                        pointerEvents: "none",
                        transition: "opacity 0.35s ease",
                      }}
                      aria-hidden
                    />
                  </>
                )}
                <div
                  className={`ai-working-overlay ${aiWorking ? "ai-working-overlay--visible" : ""}`}
                  aria-live="polite"
                >
                  <div className="ai-working-shimmer" />
                  <div className="ai-working-label">
                    {isProcessing ? processPhase || "Generating your look" : "Working…"}
                  </div>
                </div>
                {isProcessing && <div className="scanning-bar" />}
              </div>
            )}

            <div className="studio-pro__stage-actions">
              <button
                type="button"
                className="studio-pro__pill"
                onClick={() => fileInputRef.current?.click()}
              >
                Change photo
              </button>
              <button
                type="button"
                className="studio-pro__pill"
                disabled={!userImage || !resultImage}
                onClick={() => setShowBefore((v) => !v)}
              >
                {showBefore ? "See After" : "See Before & After"}
              </button>
              <button
                type="button"
                className="studio-pro__pill"
                onClick={() => {
                  processAbortRef.current?.abort();
                  processIdRef.current += 1;
                  setIsProcessing(false);
                  setProcessPhase("");
                  if (userImage) URL.revokeObjectURL(userImage);
                  landmarksRef.current = null;
                  if (poseCanvasRef.current) clearPoseOverlay(poseCanvasRef.current);
                  if (garmentCanvasRef.current) clearGarmentCanvas(garmentCanvasRef.current);
                  setPoseStatus("idle");
                  setUserImage(null);
                  setSelectedStyle(null);
                  setResultImage(null);
                  setResultVisible(false);
                  setShowBefore(false);
                }}
              >
                Reset
              </button>
            </div>
          </div>
        </main>

        {/* RIGHT — Details + shades */}
        <aside className="studio-pro__panel studio-pro__right">
          <div className="studio-pro__brand-row">
            <img src="/assets/sprectex-logo.png" alt="Sprectex AI" className="studio-pro__logo" />
            <span className="studio-pro__brand">SPRECTEX AI</span>
          </div>

          <div className="studio-pro__selected">
            <p className="studio-pro__list-label">Selected look</p>
            {activeDress ? (
              <div className="studio-pro__selected-card">
                <img src={activeDress.image} alt={activeDress.name} />
                <div>
                  <span className="studio-pro__product-cat">{activeDress.category}</span>
                  <strong>{activeDress.name}</strong>
                  <p className="studio-pro__price">Sample look</p>
                </div>
              </div>
            ) : (
              <p className="studio-pro__empty">Choose a catalogue look on the left</p>
            )}

            <button
              type="button"
              className="studio-pro__cta"
              onClick={() => void handleProcess()}
              disabled={isProcessing || !userImage || !selectedStyle}
            >
              {isProcessing ? "Styling…" : "Generate AI Look"}
            </button>

            <div className="studio-pro__mini-actions">
              <button type="button" className="studio-pro__mini" onClick={handleSave} disabled={!userImage && !resultImage}>
                <Download size={14} /> Save
              </button>
              <button type="button" className="studio-pro__mini" onClick={openWhatsAppShare}>
                <MessageCircle size={14} /> Share
              </button>
            </div>
          </div>

          <div className="studio-pro__shades">
            <p className="studio-pro__list-label">Choose your fit</p>
            <div className="studio-pro__shade-list">
              {FIT_SHADES.map((shade) => (
                <button
                  key={shade.id}
                  type="button"
                  className={`studio-pro__shade ${fitShade === shade.id ? "is-active" : ""}`}
                  onClick={() => setFitShade(shade.id)}
                >
                  <span className="studio-pro__swatch" style={{ background: shade.tone }} />
                  <span>{shade.label}</span>
                  {fitShade === shade.id && <em>✓</em>}
                </button>
              ))}
            </div>
          </div>

          {recentTries.length > 0 && (
            <div className="studio-pro__recent">
              <p className="studio-pro__list-label">Recent</p>
              <div className="studio-pro__recent-row">
                {recentTries.slice(0, 4).map((img, i) => (
                  <button
                    key={i}
                    type="button"
                    className="studio-pro__recent-thumb"
                    onClick={() => {
                      setResultImage(img);
                      setShowBefore(false);
                      requestAnimationFrame(() => setResultVisible(true));
                    }}
                  >
                    <img src={img} alt={`Recent ${i + 1}`} loading="lazy" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>
      ) : (
      <div className="studio-30-50-20" ref={workspaceAnchorRef}>
        {/* 30% - BEST SELLERS */}
        <aside className="panel-left">
        <div className="panel-heading">
          <h4 className="panel-title">Outfits</h4>
          <p className="panel-subtitle">Select or upload a piece</p>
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
            <div className={`image-container ${isProcessing ? "is-processing" : ""}`} ref={imageContainerRef}>
              <img
                ref={previewImageRef}
                src={userImage}
                className="main-preview main-preview--base"
                alt="Your photo"
                loading="eager"
                decoding="async"
                onLoad={() => {
                  if (!resultImage && !isProcessing) void runPoseOnPreview();
                }}
              />
              {resultImage && (
                <img
                  src={resultImage}
                  className={`main-preview main-preview--result ${resultVisible && !showBefore ? "is-visible" : ""}`}
                  alt="Try-on result"
                  loading="eager"
                  decoding="async"
                />
              )}
              {!resultImage && (
                <>
                  <canvas
                    ref={garmentCanvasRef}
                    className="garment-overlay-canvas"
                    style={{ opacity: isProcessing ? 0 : 1, transition: "opacity 0.35s ease" }}
                    aria-hidden
                  />
                  <canvas
                    ref={poseCanvasRef}
                    className="pose-overlay-canvas"
                    style={{ opacity: isProcessing ? 0 : 1, transition: "opacity 0.35s ease" }}
                    aria-hidden
                  />
                </>
              )}

              <div
                className={`ai-working-overlay ${aiWorking ? "ai-working-overlay--visible" : ""}`}
                aria-live="polite"
              >
                <div className="ai-working-shimmer" />
                <div className="ai-working-label">
                  {poseStatus === "loading" ? (
                    <>
                      <span className="ai-label-dot" aria-hidden />
                      Mapping body & pose
                    </>
                  ) : isProcessing ? (
                    <>
                      <span className="ai-label-dot" aria-hidden />
                      {processPhase || "Generating your look"}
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
            {isProcessing && poseStatus !== "loading" && (
              <span className="pose-status-shimmer">Generating your look with AI…</span>
            )}
            {poseStatus === "ok" &&
              !isProcessing &&
              (resultImage
                ? selectedStyle
                  ? `Look ready: ${selectedStyle}`
                  : "Look ready"
                : selectedStyle
                  ? `Selected ${selectedStyle} — tap Generate AI Look`
                  : "Body pose detected  -  pick an outfit to generate")}
            {poseStatus === "none" && "No pose found  -  use a full-body photo"}
            {poseStatus === "error" && "Could not run pose detection"}
          </p>
        )}

        <div className="vs-control-stack">
          <button
            type="button"
            className="vs-generate-btn"
            onClick={() => void handleProcess()}
            disabled={isProcessing}
          >
            {isProcessing ? "Styling…" : "Generate AI Look"}
          </button>

          <div className="vs-preview-actions" role="group" aria-label="Photo and sharing actions">
            <div className="vs-action-toolbar">
              <button
                type="button"
                className="vs-action-btn vs-action-btn--reset"
                onClick={() => {
                  processAbortRef.current?.abort();
                  processIdRef.current += 1;
                  setIsProcessing(false);
                  setProcessPhase("");
                  if (userImage) URL.revokeObjectURL(userImage);
                  landmarksRef.current = null;
                  if (poseCanvasRef.current) clearPoseOverlay(poseCanvasRef.current);
                  if (garmentCanvasRef.current) clearGarmentCanvas(garmentCanvasRef.current);
                  setPoseStatus("idle");
                  setUserImage(null);
                  setSelectedStyle(null);
                  setResultImage(null);
                  setResultVisible(false);
                  setShowBefore(false);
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
      )}

      {!embedded && (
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
      )}
    </div>
  );
};

export default VirtualStudio;