import React, { useEffect, useRef } from "react";

export const AmbientField: React.FC = () => {
  const spotlightRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const spotlight = spotlightRef.current;
    if (!spotlight) return;

    const isFinePointer = window.matchMedia("(pointer: fine)").matches;
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (!isFinePointer || prefersReducedMotion) return;

    let rafId = 0;
    let targetX = window.innerWidth * 0.5;
    let targetY = window.innerHeight * 0.3;
    let curX = targetX;
    let curY = targetY;

    const tick = () => {
      rafId = 0;
      const dx = targetX - curX;
      const dy = targetY - curY;
      curX += dx * 0.1;
      curY += dy * 0.1;
      spotlight.style.transform = `translate3d(${curX - 280}px, ${curY - 280}px, 0)`;
      if (Math.abs(dx) > 0.2 || Math.abs(dy) > 0.2) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    spotlight.style.transform = `translate3d(${curX - 280}px, ${curY - 280}px, 0)`;
    window.addEventListener("mousemove", onMove, { passive: true });

    return () => {
      window.removeEventListener("mousemove", onMove);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Smooth Moving Gradient Mesh */}
      <div
        className="absolute -inset-32 animate-gradient-shift opacity-80"
        style={{
          background:
            "radial-gradient(circle at 20% 22%, rgba(245,255,0,0.06), transparent 42%), radial-gradient(circle at 82% 76%, rgba(255,107,44,0.06), transparent 45%)",
        }}
      />

      {/* Slowly Drifting Architectural Grid */}
      <div className="absolute -inset-24 bg-living-grid animate-grid-drift opacity-55" />

      {/* Liquid Morphing Contour Shapes */}
      <div
        className="hidden md:block absolute top-[12%] left-[6%] h-72 w-72 border border-[#F5FF00]/12 animate-liquid-morph"
        style={{
          background:
            "radial-gradient(circle at 40% 40%, rgba(245,255,0,0.045), transparent 72%)",
        }}
      />
      <div
        className="hidden md:block absolute bottom-[10%] right-[8%] h-80 w-80 border border-[#FF6B2C]/12 animate-liquid-morph [animation-delay:-8s]"
        style={{
          background:
            "radial-gradient(circle at 60% 60%, rgba(255,107,44,0.045), transparent 72%)",
        }}
      />

      {/* Subtle Rotating Geometric Reticle */}
      <div className="hidden lg:block absolute top-[55%] left-[48%] -translate-x-1/2 -translate-y-1/2 opacity-15">
        <svg
          width="420"
          height="420"
          viewBox="0 0 420 420"
          fill="none"
          className="animate-slow-spin"
        >
          <circle
            cx="210"
            cy="210"
            r="196"
            stroke="#FFFFFF"
            strokeWidth="1"
            strokeDasharray="6 10"
          />
          <circle
            cx="210"
            cy="210"
            r="134"
            stroke="#F5FF00"
            strokeWidth="1"
            strokeDasharray="3 9"
          />
        </svg>
      </div>

      {/* Mouse-Following Subtle Spotlight (Desktop Fine Pointer) */}
      <div
        ref={spotlightRef}
        className="hidden md:block absolute top-0 left-0 h-[560px] w-[560px] rounded-full will-change-transform"
        style={{
          background:
            "radial-gradient(circle, rgba(245,255,0,0.07) 0%, rgba(245,255,0,0) 68%)",
        }}
      />
    </div>
  );
};
