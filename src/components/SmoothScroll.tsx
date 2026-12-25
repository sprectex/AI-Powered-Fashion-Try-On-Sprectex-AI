import { useEffect, useRef } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

type ScrollToOptionsLike = ScrollToOptions & { behavior?: ScrollBehavior };

let lenisInstance: Lenis | null = null;

/** Prefer this for programmatic scrolls; falls back to native if Lenis is off. */
export function premiumScrollTo(
  target: string | number | HTMLElement,
  options?: { offset?: number; immediate?: boolean }
) {
  const offset = options?.offset ?? -72;
  if (lenisInstance) {
    lenisInstance.scrollTo(target, {
      offset,
      immediate: options?.immediate,
      duration: 1.35,
    });
    return;
  }

  if (typeof target === "number") {
    window.scrollTo({ top: target, behavior: "smooth" });
    return;
  }
  if (typeof target === "string") {
    const el = document.querySelector(target);
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
    return;
  }
  target.scrollIntoView({ behavior: "smooth", block: "start" });
}

/**
 * Premium inertia scroll for the whole site (Lenis).
 * Also routes native smooth scrollIntoView / scrollTo through Lenis so existing calls stay buttery.
 */
const SmoothScroll = () => {
  const restored = useRef<{
    scrollIntoView: typeof Element.prototype.scrollIntoView;
    scrollTo: typeof window.scrollTo;
  } | null>(null);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduce.matches) return;

    const lenis = new Lenis({
      duration: 1.35,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.92,
      touchMultiplier: 1.35,
      autoRaf: true,
      anchors: false,
    });
    lenisInstance = lenis;

    const originalScrollIntoView = Element.prototype.scrollIntoView;
    const originalScrollTo = window.scrollTo.bind(window);
    restored.current = {
      scrollIntoView: originalScrollIntoView,
      scrollTo: window.scrollTo,
    };

    Element.prototype.scrollIntoView = function scrollIntoViewPatched(
      this: Element,
      arg?: boolean | ScrollIntoViewOptions
    ) {
      const wantsSmooth =
        arg === true ||
        (typeof arg === "object" && arg !== null && (arg as ScrollIntoViewOptions).behavior === "smooth");

      if (wantsSmooth && this instanceof HTMLElement) {
        const block = typeof arg === "object" && arg?.block ? arg.block : "start";
        const offset = block === "center" ? 0 : block === "end" ? 72 : -72;
        lenis.scrollTo(this, { offset, duration: 1.35 });
        return;
      }
      return originalScrollIntoView.call(this, arg as never);
    };

    window.scrollTo = ((...args: Parameters<typeof window.scrollTo>) => {
      const first = args[0];
      if (first && typeof first === "object") {
        const opts = first as ScrollToOptionsLike;
        if (opts.behavior === "smooth" && typeof opts.top === "number") {
          lenis.scrollTo(opts.top, { duration: 1.25 });
          return;
        }
      }
      if (typeof args[0] === "number" && typeof args[1] === "number") {
        // legacy scrollTo(x, y) — keep native (instant)
        return originalScrollTo(args[0], args[1]);
      }
      return originalScrollTo(...args);
    }) as typeof window.scrollTo;

    document.documentElement.classList.add("has-smooth-scroll");

    const onReduceChange = () => {
      if (reduce.matches) lenis.stop();
      else lenis.start();
    };
    reduce.addEventListener("change", onReduceChange);

    return () => {
      reduce.removeEventListener("change", onReduceChange);
      document.documentElement.classList.remove("has-smooth-scroll");
      if (restored.current) {
        Element.prototype.scrollIntoView = restored.current.scrollIntoView;
        window.scrollTo = restored.current.scrollTo;
      }
      lenis.destroy();
      lenisInstance = null;
    };
  }, []);

  return null;
};

export default SmoothScroll;
