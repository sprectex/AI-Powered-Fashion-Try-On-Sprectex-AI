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
    throw new Error(
      `uploadImageUrl failed: ${initRes.status} ${JSON.stringify(initJson).slice(0, 400)}`
    );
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
      throw new Error(`order-status failed: ${stRes.status} ${JSON.stringify(stJson).slice(0, 400)}`);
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

export function lightxDevPlugin(options: { apiKey?: string }): Plugin {
  const resolvedApiKey = options.apiKey?.trim();

  return {
    name: "lightx-virtual-tryon-proxy",
    configureServer(server: ViteDevServer) {
      server.middlewares.use(async (req, res: ServerResponse, next) => {
        const url = req.url ?? "";

        if (req.method !== "POST" || url.split("?")[0] !== "/api/lightx/virtual-try-on") {
          next();
          return;
        }

        const apiKey = resolvedApiKey;
        if (!apiKey) {
          res.statusCode = 503;
          res.setHeader("Content-Type", "application/json");
          res.end(
            JSON.stringify({
              error:
                "Virtual try-on is not configured. Add your API key to .env.local (see .env.example).",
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

        try {
          const personImageUrl = await uploadImageBytes(personBuf, apiKey, personCt);
          let outfitImageUrl: string;
          if (styleImageBase64) {
            const styleBuf = Buffer.from(styleImageBase64, "base64");
            const styleCt = normalizeContentType(styleMimeType, "image/jpeg");
            outfitImageUrl = await uploadImageBytes(styleBuf, apiKey, styleCt);
          } else {
            const outfit = await fetchOutfitBuffer(styleImageUrl as string);
            outfitImageUrl = await uploadImageBytes(outfit.buffer, apiKey, outfit.contentType);
          }

          const tryRes = await fetch(VIRTUAL_TRY_ON_API, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-api-key": apiKey,
            },
            body: JSON.stringify({
              imageUrl: personImageUrl,
              outfitImageUrl,
              segmentationType,
            }),
          });

          const tryJson: unknown = await tryRes.json().catch(() => ({}));
          if (!tryRes.ok || !isSuccess(tryJson)) {
            res.statusCode = 502;
            res.setHeader("Content-Type", "application/json");
            res.end(
              JSON.stringify({
                error: "Virtual try-on request failed",
                detail: tryJson,
              })
            );
            return;
          }

          const orderId = (tryJson.body as { orderId?: string })?.orderId;
          if (!orderId) {
            res.statusCode = 502;
            res.setHeader("Content-Type", "application/json");
            res.end(JSON.stringify({ error: "No order id from try-on service", detail: tryJson }));
            return;
          }

          const outputUrl = await pollOrderOutput(orderId, apiKey);

          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify({ outputUrl }));
        } catch (e) {
          const msg = e instanceof Error ? e.message : String(e);
          res.statusCode = 502;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify({ error: msg }));
        }
      });
    },
  };
}
