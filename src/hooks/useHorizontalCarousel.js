import { useState, useRef, useEffect, useCallback } from "react";

export function useHorizontalCarousel(itemCount) {
  const trackRef = useRef(null);
  const [progress, setProgress] = useState(0);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(itemCount > 1);

  const syncScrollState = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    const current = el.scrollLeft;

    setCanPrev(current > 4);
    setCanNext(maxScroll > 4 && current < maxScroll - 4);

    if (maxScroll <= 0) {
      setProgress(1);
    } else {
      const visibleRatio = el.clientWidth / el.scrollWidth;
      const scrolledFraction = current / maxScroll;
      setProgress(visibleRatio + (1 - visibleRatio) * scrolledFraction);
    }
  }, []);

  useEffect(() => {
    syncScrollState();
    const el = trackRef.current;
    if (!el) return undefined;

    const onResize = () => syncScrollState();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [syncScrollState, itemCount]);

  const scrollByStep = useCallback((direction) => {
    const el = trackRef.current;
    if (!el) return;
    const firstCard = el.firstElementChild;
    const cardWidth = firstCard
      ? firstCard.getBoundingClientRect().width + 16
      : 300;
    const step = window.innerWidth >= 768 ? cardWidth * 2 : cardWidth;
    el.scrollBy({
      left: direction === "next" ? step : -step,
      behavior: "smooth",
    });
  }, []);

  return {
    trackRef,
    progress,
    canPrev,
    canNext,
    syncScrollState,
    scrollByStep,
  };
}
