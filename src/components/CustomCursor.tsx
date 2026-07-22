import { useEffect, useRef, useState } from "react";
import "./CustomCursor.css";

const INTERACTIVE =
  "a, button, label, [role='button'], input[type='submit'], input[type='button'], .studio-pro__product, .studio-pro__cat, .studio-pro__shade, .studio-pro__upload, .studio-pro__pill, .studio-pro__cta, .studio-pro__mini, .studio-pro__recent-thumb, .style-card, .upload-zone, .btn-gold, .btn-outline-gold";

const TEXT_FIELDS = "input, textarea, [contenteditable='true']";

type CursorMode = "default" | "pointer" | "text";

/**
 * Site-wide AI reticle cursor — hides the OS arrow and follows the pointer.
 * Disabled on touch / coarse pointers so mobile stays native.
 */
const CustomCursor = () => {
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const pos = useRef({ x: 0, y: 0 });
  const ring = useRef({ x: 0, y: 0 });
  const rafRef = useRef(0);
  const modeRef = useRef<CursorMode>("default");
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const mqFine = window.matchMedia("(pointer: fine)");
    const mqHover = window.matchMedia("(hover: hover)");
    const mqReduce = window.matchMedia("(prefers-reduced-motion: reduce)");

    const sync = () => {
      setEnabled(mqFine.matches && mqHover.matches && !mqReduce.matches);
    };
    sync();

    mqFine.addEventListener("change", sync);
    mqHover.addEventListener("change", sync);
    mqReduce.addEventListener("change", sync);
    return () => {
      mqFine.removeEventListener("change", sync);
      mqHover.removeEventListener("change", sync);
      mqReduce.removeEventListener("change", sync);
    };
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("has-custom-cursor", enabled);
    return () => document.documentElement.classList.remove("has-custom-cursor");
  }, [enabled]);

  useEffect(() => {
    if (!enabled) return;

    const setMode = (next: CursorMode) => {
      if (modeRef.current === next) return;
      modeRef.current = next;
      const el = rootRef.current;
      if (!el) return;
      el.classList.remove("is-default", "is-pointer", "is-text");
      el.classList.add(`is-${next}`);
    };

    const onMove = (e: MouseEvent) => {
      pos.current.x = e.clientX;
      pos.current.y = e.clientY;
      rootRef.current?.classList.add("is-visible");

      const target = e.target as Element | null;
      if (target?.closest?.(TEXT_FIELDS) && !target.closest?.("button, [role='button']")) {
        setMode("text");
      } else if (target?.closest?.(INTERACTIVE)) {
        setMode("pointer");
      } else {
        setMode("default");
      }
    };

    const onLeave = () => rootRef.current?.classList.remove("is-visible");
    const onDown = () => document.documentElement.classList.add("cursor-press");
    const onUp = () => document.documentElement.classList.remove("cursor-press");

    const tick = () => {
      ring.current.x += (pos.current.x - ring.current.x) * 0.22;
      ring.current.y += (pos.current.y - ring.current.y) * 0.22;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${pos.current.x}px, ${pos.current.y}px, 0)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ring.current.x}px, ${ring.current.y}px, 0)`;
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    document.documentElement.addEventListener("mouseleave", onLeave);
    window.addEventListener("mousedown", onDown);
    window.addEventListener("mouseup", onUp);
    rafRef.current = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener("mousemove", onMove);
      document.documentElement.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("mouseup", onUp);
      document.documentElement.classList.remove("cursor-press");
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div ref={rootRef} className="aim-cursor is-default" aria-hidden>
      <div ref={ringRef} className="aim-cursor__ring" />
      <div ref={dotRef} className="aim-cursor__dot" />
    </div>
  );
};

export default CustomCursor;
