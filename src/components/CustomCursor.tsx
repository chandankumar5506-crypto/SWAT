import React, { useEffect, useRef, useState } from "react";

export const CustomCursor: React.FC = () => {
  const [enabled, setEnabled] = useState(false);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!finePointer || reducedMotion) {
      setEnabled(false);
      return;
    }
    setEnabled(true);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const ring = ringRef.current;
    const dot = dotRef.current;
    if (!ring || !dot) return;

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let hoveringInteractive = false;
    let clicking = false;
    let rafId = 0;

    const isInteractiveEl = (target: EventTarget | null): boolean => {
      if (!(target instanceof HTMLElement)) return false;
      return Boolean(
        target.closest("button, a, textarea, input, [role='button'], [data-cursor='interactive']")
      );
    };

    const scheduleRender = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    const onMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      hoveringInteractive = isInteractiveEl(e.target);
      scheduleRender();
    };

    const onMouseDown = () => {
      clicking = true;
      scheduleRender();
    };

    const onMouseUp = () => {
      clicking = false;
      scheduleRender();
    };

    const onMouseLeave = () => {
      mouseX = -100;
      mouseY = -100;
      scheduleRender();
    };

    const render = () => {
      rafId = 0;
      const dx = mouseX - ringX;
      const dy = mouseY - ringY;
      ringX += dx * 0.18;
      ringY += dy * 0.18;

      const scale = clicking ? 0.82 : hoveringInteractive ? 1.55 : 1;
      ring.style.transform = `translate3d(${ringX - 16}px, ${ringY - 16}px, 0) scale(${scale})`;
      ring.style.borderColor = hoveringInteractive
        ? "#F5FF00"
        : "rgba(245, 255, 0, 0.55)";
      dot.style.transform = `translate3d(${mouseX - 2.5}px, ${mouseY - 2.5}px, 0) scale(${
        clicking ? 1.4 : 1
      })`;

      if (Math.abs(dx) > 0.15 || Math.abs(dy) > 0.15) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mouseup", onMouseUp);
    document.addEventListener("mouseleave", onMouseLeave);

    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mouseup", onMouseUp);
      document.removeEventListener("mouseleave", onMouseLeave);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-50">
      <div
        ref={ringRef}
        className="fixed top-0 left-0 h-8 w-8 rounded-full border transition-colors duration-150 will-change-transform"
        style={{
          boxShadow: "0 0 18px rgba(245, 255, 0, 0.25)",
        }}
      />
      <div
        ref={dotRef}
        className="fixed top-0 left-0 h-1.5 w-1.5 rounded-full bg-[#F5FF00] will-change-transform"
      />
    </div>
  );
};
