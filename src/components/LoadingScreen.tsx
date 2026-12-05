import React, { useEffect, useState } from "react";
import { motion } from "motion/react";
import { PixelParticles } from "./PixelParticles.tsx";

interface LoadingScreenProps {
  onComplete: () => void;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const start = performance.now();
    const duration = 850;
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min(100, Math.round((elapsed / duration) * 100));
      setProgress(pct);
      if (elapsed < duration) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        setExiting(true);
        window.setTimeout(onComplete, 260);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [onComplete]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      animate={{ opacity: exiting ? 0 : 1 }}
      transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-0 z-50 flex flex-col justify-between bg-[#050505] text-white px-6 py-8 sm:px-12 sm:py-12"
      aria-label="Loading LearnMate AI"
    >
      <div className="absolute inset-0 overflow-hidden">
        <PixelParticles density={56} className="w-full h-full" />
      </div>

      <div className="relative z-10 flex items-center justify-between text-xs font-mono tracking-widest text-zinc-400">
        <span>LEARNMATE AI</span>
        <span className="tabular-nums text-[#F5FF00]">{String(progress).padStart(3, "0")}%</span>
      </div>

      <div className="relative z-10 mx-auto max-w-4xl w-full space-y-5">
        <h1
          className="font-display font-extrabold tracking-tight uppercase leading-[0.9] text-white"
          style={{ fontSize: "clamp(3rem, 8vw, 6.5rem)" }}
        >
          LEARNMATE <span className="text-outline-yellow">AI</span>
        </h1>
        <p className="font-mono text-xs sm:text-sm tracking-[0.28em] text-zinc-300 uppercase">
          THINK. LEARN. DISCOVER.
        </p>

        <div className="pt-4 space-y-2">
          <div className="h-[2px] w-full bg-white/10 overflow-hidden">
            <div
              className="h-full bg-[#F5FF00] transition-[width] duration-75"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[11px] font-mono text-zinc-500">
            <span>INITIALIZING SOCRATIC ENGINE</span>
            <button
              type="button"
              onClick={() => {
                setExiting(true);
                window.setTimeout(onComplete, 160);
              }}
              className="text-zinc-400 hover:text-[#F5FF00] transition-colors cursor-pointer"
            >
              SKIP &rarr;
            </button>
          </div>
        </div>
      </div>

      <div className="relative z-10 flex items-center justify-between text-[11px] font-mono text-zinc-500">
        <span>DON&apos;T TELL. TEACH.</span>
        <span>BINARY SEARCH MODULE</span>
      </div>
    </motion.div>
  );
};
