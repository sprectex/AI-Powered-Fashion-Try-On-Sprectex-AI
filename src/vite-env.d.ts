/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Same public origin as LIGHTX_PUBLIC_BASE_URL when using ngrok/production (for catalogue + temp image URLs). */
  readonly VITE_SITE_PUBLIC_URL?: string;
  /** Optional: full URL to your production try-on proxy if not using Vite dev middleware. */
  readonly VITE_LIGHTX_TRYON_ENDPOINT?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
