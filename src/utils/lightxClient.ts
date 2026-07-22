/**
 * Calls the app’s LightX Virtual Try-On proxy (Vite dev middleware or your deployed API).
 * @see https://www.lightxeditor.com/api/virtual-outfit-try-on/
 */

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      const i = dataUrl.indexOf(",");
      resolve(i >= 0 ? dataUrl.slice(i + 1) : dataUrl);
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

/** Public origin used for catalogue image URLs (must match LIGHTX_PUBLIC_BASE_URL host when testing locally). */
export function getPublicSiteBase(): string {
  const v = import.meta.env.VITE_SITE_PUBLIC_URL;
  if (typeof v === "string" && v.length) return v.replace(/\/$/, "");
  if (typeof window !== "undefined") return window.location.origin;
  return "";
}

export function resolveCatalogueImageUrl(assetPath: string): string {
  const base = getPublicSiteBase();
  return new URL(assetPath, base.endsWith("/") ? base : `${base}/`).href;
}

export type LightxTryOnResult = { outputUrl: string };

/** LightX: 0 upper body, 1 lower body, 2 full body. */
export type LightxSegmentationType = 0 | 1 | 2;

export async function requestVirtualTryOn(params: {
  personBlob: Blob;
  styleImageUrl?: string;
  styleBlob?: Blob;
  /** Defaults to 2 (full body). */
  segmentationType?: LightxSegmentationType;
  signal?: AbortSignal;
}): Promise<LightxTryOnResult> {
  const endpoint =
    (import.meta.env.VITE_LIGHTX_TRYON_ENDPOINT as string | undefined)?.trim() ||
    "/api/lightx/virtual-try-on";

  const personImageBase64 = await blobToBase64(params.personBlob);
  const personMimeType = params.personBlob.type || "image/jpeg";
  const styleImageBase64 = params.styleBlob ? await blobToBase64(params.styleBlob) : undefined;
  const styleMimeType = params.styleBlob?.type || "image/jpeg";

  const r = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    signal: params.signal,
    body: JSON.stringify({
      personImageBase64,
      personMimeType,
      styleImageUrl: params.styleImageUrl,
      styleImageBase64,
      styleMimeType,
      segmentationType: params.segmentationType ?? 2,
    }),
  });

  let data: unknown;
  try {
    data = await r.json();
  } catch {
    throw new Error(`Try-on service returned non-JSON (${r.status})`);
  }

  const obj = data as { outputUrl?: string; error?: string; detail?: unknown };
  if (!r.ok) {
    const msg =
      obj.error ||
      (typeof obj.detail === "string" ? obj.detail : JSON.stringify(obj.detail ?? data));
    throw new Error(msg || `Try-on failed (${r.status})`);
  }

  if (!obj.outputUrl) {
    throw new Error("Try-on succeeded but no output URL was returned");
  }

  return { outputUrl: obj.outputUrl };
}
