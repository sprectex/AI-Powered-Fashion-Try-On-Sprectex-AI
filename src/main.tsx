import ReactDOM from "react-dom/client";
import { MotionConfig } from "framer-motion";
import App from "./App.tsx";
import "./index.css";
import { store } from "./store.ts";
import { Provider } from "react-redux";
import { Toaster } from "react-hot-toast";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <Provider store={store}>
    <MotionConfig reducedMotion="always">
      <Toaster
        toastOptions={{
          style: {
            fontFamily: '"Plus Jakarta Sans", system-ui, -apple-system, sans-serif',
            fontStyle: "normal",
            background: "#1a1a1e",
            color: "#f4f4f5",
            border: "1px solid rgba(197, 160, 89, 0.3)",
          },
        }}
      />
      <App />
    </MotionConfig>
  </Provider>
);
