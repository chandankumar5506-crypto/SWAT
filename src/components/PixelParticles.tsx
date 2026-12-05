import React, { useEffect, useRef } from "react";

interface PixelParticlesProps {
  density?: number;
  className?: string;
}

interface Particle {
  x: number;
  y: number;
  size: number;
  vx: number;
  vy: number;
  alpha: number;
  color: string;
}

export const PixelParticles: React.FC<PixelParticlesProps> = ({
  density = 46,
  className = "",
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    let width = 0;
    let height = 0;
    let particles: Particle[] = [];
    let isVisible = true;

    const palette = ["#F5FF00", "#FF6B2C", "#FFFFFF", "#71717A"];

    const initParticles = () => {
      const parent = canvas.parentElement;
      width = parent ? parent.clientWidth : window.innerWidth;
      height = parent ? parent.clientHeight : window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      particles = Array.from({ length: density }, () => {
        const pick = Math.random();
        const color =
          pick < 0.24
            ? palette[0]
            : pick < 0.36
              ? palette[1]
              : pick < 0.68
                ? palette[2]
                : palette[3];
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          size: Math.random() < 0.7 ? 2 : 3,
          vx: (Math.random() - 0.5) * 0.28,
          vy: -0.15 - Math.random() * 0.35,
          alpha: 0.16 + Math.random() * 0.5,
          color,
        };
      });
    };

    const drawFrame = () => {
      if (!isVisible || document.hidden) {
        animId = 0;
        return;
      }

      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        if (!prefersReducedMotion) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.y < -8) p.y = height + 8;
          if (p.x < -8) p.x = width + 8;
          if (p.x > width + 8) p.x = -8;
        }
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
      }
      ctx.globalAlpha = 1;
      if (!prefersReducedMotion) {
        animId = window.requestAnimationFrame(drawFrame);
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible && !prefersReducedMotion && !animId && !document.hidden) {
          animId = window.requestAnimationFrame(drawFrame);
        }
      },
      { threshold: 0.01 }
    );
    observer.observe(canvas);

    const handleVisibilityChange = () => {
      if (!document.hidden && isVisible && !prefersReducedMotion && !animId) {
        animId = window.requestAnimationFrame(drawFrame);
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    initParticles();
    drawFrame();

    const handleResize = () => initParticles();
    window.addEventListener("resize", handleResize);

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("resize", handleResize);
      if (animId) window.cancelAnimationFrame(animId);
    };
  }, [density]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none block ${className}`}
    />
  );
};
