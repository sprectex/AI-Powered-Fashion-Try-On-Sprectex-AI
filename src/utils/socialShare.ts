/**
 * Shared social-share helpers for Lamsah Mirror (try-on + footer).
 * Prefer opening real share URLs (anchors) so browsers don't treat them as popups.
 */

export type SharePayload = {
  title?: string;
  text: string;
  url: string;
  imageSrc?: string | null;
};

export function getSiteUrl(): string {
  if (typeof window === "undefined") return "http://localhost:5173";
  return window.location.origin;
}

/** Open a share URL via a temporary <a> click (works better than window.open). */
export function openShareUrl(url: string): void {
  const a = document.createElement("a");
  a.href = url;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  a.style.display = "none";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

export function facebookShareUrl(pageUrl: string): string {
  return `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(pageUrl)}`;
}

export function whatsappShareUrl(text: string): string {
  // api.whatsapp.com works on desktop + mobile more reliably than wa.me/?text=
  return `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
}

export function emailShareUrl(subject: string, body: string): string {
  return `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

/** Gmail compose in the browser — works when Windows has no default mail app. */
export function gmailComposeUrl(subject: string, body: string): string {
  const params = new URLSearchParams({
    view: "cm",
    fs: "1",
    su: subject,
    body,
  });
  return `https://mail.google.com/mail/?${params.toString()}`;
}

/**
 * Opens Gmail compose (reliable on desktop). Also copies the message
 * so the user can paste into Outlook / any mail app if needed.
 */
export async function shareEmail(subject: string, body: string): Promise<"gmail" | "mailto" | "copied"> {
  const message = `${subject}\n\n${body}`;
  try {
    await navigator.clipboard?.writeText(message);
  } catch {
    /* clipboard optional */
  }

  // Prefer Gmail web — mailto often does nothing if no mail client is installed
  try {
    openShareUrl(gmailComposeUrl(subject, body));
    return "gmail";
  } catch {
    window.location.href = emailShareUrl(subject, body);
    return "mailto";
  }
}

export function linkedInShareUrl(pageUrl: string): string {
  return `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(pageUrl)}`;
}

export function pinterestShareUrl(
  pageUrl: string,
  description: string,
  media?: string
): string {
  const params = new URLSearchParams({ url: pageUrl, description });
  if (media && /^https?:\/\//i.test(media)) params.set("media", media);
  return `https://www.pinterest.com/pin/create/button/?${params.toString()}`;
}

export function twitterShareUrl(pageUrl: string, text: string): string {
  return `https://twitter.com/intent/tweet?url=${encodeURIComponent(pageUrl)}&text=${encodeURIComponent(text)}`;
}

export function shareWhatsApp(text: string): void {
  openShareUrl(whatsappShareUrl(text));
}

export function shareFacebook(url: string): void {
  openShareUrl(facebookShareUrl(url));
}

export function shareTwitter(url: string, text: string): void {
  openShareUrl(twitterShareUrl(url, text));
}

export function shareLinkedIn(url: string): void {
  openShareUrl(linkedInShareUrl(url));
}

export function sharePinterest(url: string, description: string, media?: string): void {
  openShareUrl(pinterestShareUrl(url, description, media));
}

export async function copyLinkForShare(url: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(url);
      return true;
    }
  } catch {
    /* fall through */
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = url;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.left = "-9999px";
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

export function canUseNativeShare(): boolean {
  return typeof navigator !== "undefined" && typeof navigator.share === "function";
}

async function dataUrlToFile(dataUrl: string, filename: string): Promise<File | null> {
  try {
    const res = await fetch(dataUrl);
    const blob = await res.blob();
    const type = blob.type || "image/png";
    const ext = type.includes("jpeg") || type.includes("jpg") ? "jpg" : "png";
    return new File([blob], filename.endsWith(`.${ext}`) ? filename : `${filename}.${ext}`, {
      type,
    });
  } catch {
    return null;
  }
}

export async function shareNative(
  payload: SharePayload
): Promise<"shared" | "aborted" | "unsupported" | "error"> {
  if (!canUseNativeShare()) return "unsupported";

  const data: ShareData = {
    title: payload.title || "Lamsah Mirror",
    text: payload.text,
    url: payload.url,
  };

  const src = payload.imageSrc;
  if (src && (src.startsWith("data:") || src.startsWith("blob:"))) {
    const file = await dataUrlToFile(src, "lamsah-try-on");
    if (file) {
      const withFiles: ShareData = { ...data, files: [file] };
      if (navigator.canShare?.(withFiles)) {
        try {
          await navigator.share(withFiles);
          return "shared";
        } catch (err) {
          if (err instanceof Error && err.name === "AbortError") return "aborted";
        }
      }
    }
  }

  try {
    await navigator.share(data);
    return "shared";
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") return "aborted";
    return "error";
  }
}

export const openFacebookShare = shareFacebook;
export const openInNewTab = openShareUrl;
