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
            background: "#ffffff",
            color: "#1a1214",
            border: "1px solid rgba(225, 6, 0, 0.28)",
          },
        }}
      />
      <App />
    </MotionConfig>
  </Provider>
);
