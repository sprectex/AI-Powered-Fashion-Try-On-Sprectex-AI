// src/components/ScrollToTop.tsx
import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { premiumScrollTo } from "./SmoothScroll";

const ScrollToTop = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    premiumScrollTo(0, { immediate: true, offset: 0 });
  }, [pathname]);

  return null;
};

export default ScrollToTop;
