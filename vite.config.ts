import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react-swc";
import { lightxDevPlugin } from "./vite/lightxDevPlugin";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");

  const apiKeys = [
    ...(env.LIGHTX_API_KEY?.trim() ? [env.LIGHTX_API_KEY.trim()] : []),
    ...(env.LIGHTX_API_KEYS || "")
      .split(/[,;\n]+/)
      .map((k) => k.trim())
      .filter(Boolean),
  ];

  return {
    plugins: [
      react(),
      lightxDevPlugin({
        apiKey: env.LIGHTX_API_KEY,
        apiKeys,
      }),
    ],
    optimizeDeps: {
      exclude: ["@huggingface/transformers"],
    },
    server: {
      host: "0.0.0.0",
      port: 5173,
    },
  };
});
