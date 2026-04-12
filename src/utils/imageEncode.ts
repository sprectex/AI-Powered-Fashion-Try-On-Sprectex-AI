/** Encode a blob URL or same-origin image URL as JPEG base64 (no data URL prefix). */
export async function imageUrlToJpegBase64(
  url: string,
  maxDim = 1536,
  quality = 0.9
): Promise<string> {
  const img = new Image();
  img.decoding = "async";
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error("Could not load image for AI try-on"));
    img.src = url;
  });

  const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.max(1, Math.round(img.naturalWidth * scale));
  const h = Math.max(1, Math.round(img.naturalHeight * scale));

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas not available");
  ctx.drawImage(img, 0, 0, w, h);

  const dataUrl = canvas.toDataURL("image/jpeg", quality);
  const comma = dataUrl.indexOf(",");
  return comma >= 0 ? dataUrl.slice(comma + 1) : dataUrl;
}

export type AiTryOnResponse =
  | { ok: true; resultImageUrl: string }
  | { ok: false; error: string };

export async function requestAiVirtualTryOn(
  personImageBase64: string,
  styleImagePath: string
): Promise<AiTryOnResponse> {
  const res = await fetch("/api/virtual-tryon", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ personImageBase64, styleImagePath }),
  });
  const data = (await res.json()) as AiTryOnResponse & { resultImageUrl?: string };
  if (!res.ok || !data || (data as { ok?: boolean }).ok === false) {
    const err = (data as { error?: string }).error || `HTTP ${res.status}`;
    return { ok: false, error: err };
  }
  if ("resultImageUrl" in data && typeof data.resultImageUrl === "string") {
    return { ok: true, resultImageUrl: data.resultImageUrl };
  }
  return { ok: false, error: "Invalid server response" };
}
