/** Cross-section bridge: catalogue → Virtual Studio on the same page */

export const AI_MIRROR_SELECT_OUTFIT = "ai-mirror-select-outfit";
export const AI_MIRROR_PENDING_KEY = "ai_mirror_pending_outfit";

export type AiMirrorOutfitPayload = {
  id: number | string;
  name: string;
  image: string;
  hem?: "crop" | "waist" | "hip" | "knee";
};

export function selectOutfitForStudio(payload: AiMirrorOutfitPayload) {
  const normalized: AiMirrorOutfitPayload = {
    ...payload,
    image: payload.image.startsWith("/") || payload.image.startsWith("http")
      ? payload.image
      : `/assets/${payload.image.replace(/^\/?assets\//, "")}`,
  };

  try {
    sessionStorage.setItem(AI_MIRROR_PENDING_KEY, JSON.stringify(normalized));
  } catch {
    /* ignore */
  }

  window.dispatchEvent(new CustomEvent(AI_MIRROR_SELECT_OUTFIT, { detail: normalized }));

  const studio = document.getElementById("studio");
  if (studio) {
    studio.scrollIntoView({ behavior: "smooth", block: "start" });
  } else {
    window.location.hash = "studio";
  }
}

export function readPendingOutfit(): AiMirrorOutfitPayload | null {
  try {
    const raw = sessionStorage.getItem(AI_MIRROR_PENDING_KEY);
    if (!raw) return null;
    sessionStorage.removeItem(AI_MIRROR_PENDING_KEY);
    return JSON.parse(raw) as AiMirrorOutfitPayload;
  } catch {
    return null;
  }
}
