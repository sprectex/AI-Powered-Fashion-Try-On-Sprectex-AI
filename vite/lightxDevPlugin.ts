// @ts-nocheck
import type { IncomingMessage, ServerResponse } from "node:http";
import type { Plugin, ViteDevServer } from "vite";

const UPLOAD_IMAGE_URL_API = "https://api.lightxeditor.com/external/api/v2/uploadImageUrl";
const VIRTUAL_TRY_ON_API = "https://api.lightxeditor.com/external/api/v2/aivirtualtryon";
const ORDER_STATUS_API = "https://api.lightxeditor.com/external/api/v2/order-status";

const MAX_IMAGE_BYTES = 5_242_880;
/** Docs suggest ~15s average; real jobs often need longer  -  ~90s cap. */
const POLL_INTERVAL_MS = 3000;
const MAX_STATUS_POLLS = 30;

const CREDIT_ERROR_RE =
  /credit|quota|limit|insufficient|unauthorized|forbidden|payment|balance|exhausted|exceeded|rate.?limit|no.?token|invalid.?api.?key|api.?key/i;

function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on("data", (c: Buffer) => chunks.push(c));
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isSuccess(json: unknown): json is { statusCode: number; body?: Record<string, unknown> } {
  return (
    typeof json === "object" &&
    json !== null &&
    (json as { statusCode?: number }).statusCode === 2000
  );
}

function looksLikeCreditOrAuthFailure(httpStatus: number, detail: unknown): boolean {
  if (httpStatus === 401 || httpStatus === 403 || httpStatus === 429 || httpStatus === 402) {
    return true;
  }
  const text = typeof detail === "string" ? detail : JSON.stringify(detail ?? "");
  return CREDIT_ERROR_RE.test(text);
}

class LightxRetryableError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "LightxRetryableError";
  }
}

function parseApiKeys(options: { apiKey?: string; apiKeys?: string[] }): string[] {
  const fromList = (options.apiKeys ?? [])
    .map((k) => String(k || "").trim())
    .filter(Boolean);
  if (fromList.length) {
    return [...new Set(fromList)];
  }
  const single = options.apiKey?.trim();
  return single ? [single] : [];
}

/** Upload bytes via LightX presigned URL; returns final imageUrl (CloudFront). */
async function uploadImageBytes(buffer: Buffer, apiKey: string, contentType: "image/jpeg" | "image/png"): Promise<string> {
  if (buffer.length > MAX_IMAGE_BYTES) {
    throw new Error(`Image exceeds ${MAX_IMAGE_BYTES} bytes (5 MB)`);
  }
  if (buffer.length === 0) {
    throw new Error("Empty image");
  }

  const initRes = await fetch(UPLOAD_IMAGE_URL_API, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
    },
    body: JSON.stringify({
      uploadType: "imageUrl",
      size: buffer.length,
      contentType,
    }),
  });

  const initJson: unknown = await initRes.json().catch(() => ({}));
  if (!initRes.ok || !isSuccess(initJson)) {
    const msg = `uploadImageUrl failed: ${initRes.status} ${JSON.stringify(initJson).slice(0, 400)}`;
    if (looksLikeCreditOrAuthFailure(initRes.status, initJson)) {
      throw new LightxRetryableError(msg);
    }
    throw new Error(msg);
  }

  const body = initJson.body as { uploadImage?: string; imageUrl?: string };
  const putUrl = body.uploadImage;
  const finalUrl = body.imageUrl;
  if (!putUrl || !finalUrl) {
    throw new Error("uploadImageUrl response missing uploadImage or imageUrl");
  }

  const putRes = await fetch(putUrl, {
    method: "PUT",
    headers: { "Content-Type": contentType },
    body: buffer,
  });
  if (!putRes.ok) {
    throw new Error(`Image PUT upload failed: HTTP ${putRes.status}`);
  }

  return finalUrl;
}

function normalizeContentType(mime: string | undefined, fallback: "image/jpeg" | "image/png"): "image/jpeg" | "image/png" {
  const m = (mime || "").toLowerCase();
  if (m.includes("png")) return "image/png";
  return fallback;
}

async function fetchOutfitBuffer(styleImageUrl: string): Promise<{ buffer: Buffer; contentType: "image/jpeg" | "image/png" }> {
  const res = await fetch(styleImageUrl, { redirect: "follow" });
  if (!res.ok) {
    throw new Error(`Could not fetch outfit image (${res.status}): ${styleImageUrl}`);
  }
  const mime = res.headers.get("content-type") || "";
  const ab = await res.arrayBuffer();
  const buffer = Buffer.from(ab);
  const ct = normalizeContentType(mime, "image/jpeg");
  return { buffer, contentType: ct };
}

function extractOrderOutputUrl(body: Record<string, unknown>): string | null {
  const keys = ["output", "outputUrl", "result", "imageUrl", "url"] as const;
  for (const k of keys) {
    const v = body[k];
    if (typeof v === "string" && /^https?:\/\//i.test(v)) return v;
  }
  return null;
}

async function pollOrderOutput(orderId: string, apiKey: string): Promise<string> {
  let lastSnapshot: unknown;

  for (let attempt = 0; attempt < MAX_STATUS_POLLS; attempt++) {
    await sleep(POLL_INTERVAL_MS);

    const stRes = await fetch(ORDER_STATUS_API, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
      },
      body: JSON.stringify({ orderId }),
    });

    const stJson: unknown = await stRes.json().catch(() => ({}));
    lastSnapshot = stJson;

    if (!stRes.ok || !isSuccess(stJson)) {
      const msg = `order-status failed: ${stRes.status} ${JSON.stringify(stJson).slice(0, 400)}`;
      if (looksLikeCreditOrAuthFailure(stRes.status, stJson)) {
        throw new LightxRetryableError(msg);
      }
      throw new Error(msg);
    }

    const raw = stJson.body;
    const b = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
    const status = typeof b.status === "string" ? b.status.trim().toLowerCase() : "";

    if (status === "failed") {
      throw new Error("Virtual try-on could not be completed");
    }

    const out = extractOrderOutputUrl(b);
    const done =
      status === "active" || status === "completed" || status === "success" || status === "done";
    if (out && done) {
      return out;
    }
    /** If API omits status but returns an output URL (observed on some accounts). */
    if (out && !status && attempt >= 3) {
      return out;
    }
  }

  throw new Error(
    `Try-on timed out after ${MAX_STATUS_POLLS} polls (~${Math.round(
      (MAX_STATUS_POLLS * POLL_INTERVAL_MS) / 1000
    )}s). Last status payload: ${JSON.stringify(lastSnapshot).slice(0, 500)}`
  );
}

async function runVirtualTryOnWithKey(params: {
  apiKey: string;
  personBuf: Buffer;
  personCt: "image/jpeg" | "image/png";
  styleImageUrl?: string;
  styleImageBase64?: string;
  styleMimeType?: string;
  segmentationType: number;
  /** Pre-fetched outfit buffer so we don't re-download on key failover. */
  outfitCache?: { buffer: Buffer; contentType: "image/jpeg" | "image/png" };
}): Promise<{ outputUrl: string; outfitCache: { buffer: Buffer; contentType: "image/jpeg" | "image/png" } }> {
  const { apiKey, personBuf, personCt, styleImageUrl, styleImageBase64, styleMimeType, segmentationType } =
    params;

  const personImageUrl = await uploadImageBytes(personBuf, apiKey, personCt);

  let outfitCache = params.outfitCache;
  let outfitImageUrl: string;

  if (styleImageBase64) {
    const styleBuf = Buffer.from(styleImageBase64, "base64");
    const styleCt = normalizeContentType(styleMimeType, "image/jpeg");
    outfitImageUrl = await uploadImageBytes(styleBuf, apiKey, styleCt);
    outfitCache = { buffer: styleBuf, contentType: styleCt };
  } else {
    if (!outfitCache) {
      outfitCache = await fetchOutfitBuffer(styleImageUrl as string);
    }
    outfitImageUrl = await uploadImageBytes(outfitCache.buffer, apiKey, outfitCache.contentType);
  }

  const tryRes = await fetch(VIRTUAL_TRY_ON_API, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
    },
    body: JSON.stringify({
      imageUrl: personImageUrl,
      styleImageUrl: outfitImageUrl,
      outfitImageUrl,
      segmentationType,
    }),
  });

  const tryJson: unknown = await tryRes.json().catch(() => ({}));
  if (!tryRes.ok || !isSuccess(tryJson)) {
    const msg = `Virtual try-on request failed: ${tryRes.status} ${JSON.stringify(tryJson).slice(0, 400)}`;
    if (looksLikeCreditOrAuthFailure(tryRes.status, tryJson)) {
      throw new LightxRetryableError(msg);
    }
    throw new Error(msg);
  }

  const orderId = (tryJson.body as { orderId?: string })?.orderId;
  if (!orderId) {
    throw new Error(`No order id from try-on service: ${JSON.stringify(tryJson).slice(0, 400)}`);
  }

  const outputUrl = await pollOrderOutput(orderId, apiKey);
  return { outputUrl, outfitCache: outfitCache! };
}

export function lightxDevPlugin(options: { apiKey?: string; apiKeys?: string[] }): Plugin {
  const allKeys = parseApiKeys(options);
  /** Keys that hit credit/auth errors this server session — skip until restart. */
  const exhaustedKeys = new Set<string>();

  return {
    name: "lightx-virtual-tryon-proxy",
    configureServer(server: ViteDevServer) {
      server.middlewares.use(async (req, res: ServerResponse, next) => {
        const url = req.url ?? "";

        if (req.method !== "POST" || url.split("?")[0] !== "/api/lightx/virtual-try-on") {
          next();
          return;
        }

        if (!allKeys.length) {
          res.statusCode = 503;
          res.setHeader("Content-Type", "application/json");
          res.end(
            JSON.stringify({
              error:
                "Virtual try-on is not configured. Add LIGHTX_API_KEY or LIGHTX_API_KEYS to .env.local (see .env.example).",
            })
          );
          return;
        }

        let payload: {
          personImageBase64?: string;
          personMimeType?: string;
          styleImageUrl?: string;
          styleImageBase64?: string;
          styleMimeType?: string;
          segmentationType?: number;
        };
        try {
          const raw = await readBody(req);
          payload = JSON.parse(raw) as typeof payload;
        } catch {
          res.statusCode = 400;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify({ error: "Invalid JSON body" }));
          return;
        }

        const { personImageBase64, personMimeType, styleImageUrl, styleImageBase64, styleMimeType } = payload;
        const segmentationType =
          typeof payload.segmentationType === "number" && payload.segmentationType >= 0 && payload.segmentationType <= 2
            ? payload.segmentationType
            : 2;

        if (!personImageBase64 || (!styleImageUrl && !styleImageBase64)) {
          res.statusCode = 400;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify({ error: "personImageBase64 and either styleImageUrl or styleImageBase64 are required" }));
          return;
        }

        let personBuf: Buffer;
        try {
          personBuf = Buffer.from(personImageBase64, "base64");
        } catch {
          res.statusCode = 400;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify({ error: "Invalid base64 for person image" }));
          return;
        }

        const personCt = normalizeContentType(personMimeType, "image/jpeg");
        const usableKeys = allKeys.filter((k) => !exhaustedKeys.has(k));
        const keysToTry = usableKeys.length ? usableKeys : allKeys;

        let lastError: Error | null = null;
        let outfitCache: { buffer: Buffer; contentType: "image/jpeg" | "image/png" } | undefined;

        for (let i = 0; i < keysToTry.length; i++) {
          const apiKey = keysToTry[i];
          try {
            const result = await runVirtualTryOnWithKey({
              apiKey,
              personBuf,
              personCt,
              styleImageUrl,
              styleImageBase64,
              styleMimeType,
              segmentationType,
              outfitCache,
            });
            if (i > 0) {
              console.info(`[lightx] try-on succeeded with failover key #${i + 1}`);
            }
            res.setHeader("Content-Type", "application/json");
            res.end(JSON.stringify({ outputUrl: result.outputUrl }));
            return;
          } catch (e) {
            const err = e instanceof Error ? e : new Error(String(e));
            lastError = err;
            if (e instanceof LightxRetryableError) {
              exhaustedKeys.add(apiKey);
              console.warn(
                `[lightx] key #${i + 1} credit/auth failure — trying next key (${keysToTry.length - i - 1} left)`
              );
              continue;
            }
            break;
          }
        }

        const msg = lastError?.message || "Virtual try-on failed";
        const allExhausted = keysToTry.every((k) => exhaustedKeys.has(k));
        res.statusCode = 502;
        res.setHeader("Content-Type", "application/json");
        res.end(
          JSON.stringify({
            error: allExhausted
              ? "All LightX API keys are out of credits or unauthorized. Add another key to LIGHTX_API_KEYS."
              : msg,
          })
        );
      });
    },
  };
}
