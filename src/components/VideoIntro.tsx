import React, { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, Play, Volume2, VolumeX } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { MagneticButton } from "./MagneticButton.tsx";
import { PixelParticles } from "./PixelParticles.tsx";

export const INTRO_VIDEO_SRC = "/src/assets/videos/learnmate-intro.mp4";
export const INTRO_POSTER_SRC = "/src/assets/images/intro-poster.jpg";

// Transition to the LearnMate AI brand finale before the source clip's ending card
const FINALE_TRIGGER_SECONDS = 12.8;

interface VideoIntroProps {
  onComplete: () => void;
}

const HEADLINE_WORDS = [
  { word: "LEARN", accent: "text-white", delay: 0.45 },
  { word: "THINK", accent: "text-white", delay: 0.68 },
  { word: "UNDERSTAND.", accent: "text-outline-yellow", delay: 0.92 },
];

export const VideoIntro: React.FC<VideoIntroProps> = ({ onComplete }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const completedRef = useRef(false);

  const [isMuted, setIsMuted] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [posterFailed, setPosterFailed] = useState(false);
  const [needsManualPlay, setNeedsManualPlay] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [forceMountVideo, setForceMountVideo] = useState(false);
  const [stage, setStage] = useState<"story" | "finale">("story");
  const [progress, setProgress] = useState(0);
  const [exiting, setExiting] = useState(false);

  const triggerExit = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    setExiting(true);
    window.setTimeout(() => {
      onComplete();
    }, 520);
  }, [onComplete]);

  // Lock page scroll while opening experience is mounted
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  // Allow Escape key to enter immediately
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        triggerExit();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [triggerExit]);

  // Autoplay muted once on mount, respecting prefers-reduced-motion
  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      setReducedMotion(true);
      setStage("finale");
      setProgress(100);
      return;
    }

    const video = videoRef.current;
    if (!video) return;

    video.muted = true;
    video.loop = false;

    const playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          setIsPlaying(true);
          setNeedsManualPlay(false);
        })
        .catch(() => {
          setNeedsManualPlay(true);
          setIsPlaying(false);
        });
    }
  }, []);

  // Graceful timed progression if autoplay is blocked or video fails so story -> finale still flows
  useEffect(() => {
    if (reducedMotion || (!videoFailed && !needsManualPlay)) return;
    const timer = window.setTimeout(() => {
      setStage("finale");
      setProgress(100);
    }, 4500);
    return () => window.clearTimeout(timer);
  }, [reducedMotion, videoFailed, needsManualPlay]);

  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (!video) return;

    const duration = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 18;
    const pct = Math.min(100, (video.currentTime / duration) * 100);
    setProgress(pct);

    if (video.currentTime >= FINALE_TRIGGER_SECONDS && stage !== "finale") {
      setStage("finale");
    }
  };

  const toggleSound = () => {
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !isMuted;
    video.muted = nextMuted;
    setIsMuted(nextMuted);
    if (!nextMuted && video.paused) {
      void video.play().then(() => {
        setIsPlaying(true);
        setNeedsManualPlay(false);
      }).catch(() => {});
    }
  };

  const handleManualPlay = () => {
    setForceMountVideo(true);
    setStage("story");
    window.setTimeout(() => {
      const video = videoRef.current;
      if (!video) return;
      video.muted = isMuted;
      video
        .play()
        .then(() => {
          setNeedsManualPlay(false);
          setIsPlaying(true);
        })
        .catch(() => {
          setVideoFailed(true);
        });
    }, 30);
  };

  return (
    <motion.div
      initial={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
      animate={
        exiting
          ? { opacity: 0, scale: 1.06, filter: "blur(6px)" }
          : { opacity: 1, scale: 1, filter: "blur(0px)" }
      }
      transition={{ duration: 0.52, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-0 z-50 bg-[#050505] text-white flex flex-col justify-between overflow-hidden select-none"
      role="dialog"
      aria-modal="true"
      aria-label="LearnMate AI Cinematic Introduction"
      aria-describedby="intro-video-description"
    >
      <p id="intro-video-description" className="sr-only">
        Atmospheric brand introduction film for LearnMate AI, presenting the headline
        Learn, Think, Understand and introducing an interactive Socratic learning
        companion that helps students master Binary Search instead of simply giving answers.
      </p>
      {/* Background Video or Fallback Poster Layer */}
      <div className="absolute inset-0 overflow-hidden bg-[#050505]">
        {!posterFailed && (
          <img
            src={INTRO_POSTER_SRC}
            alt="LearnMate AI atmospheric opening scene"
            referrerPolicy="no-referrer"
            onError={() => setPosterFailed(true)}
            className="absolute inset-0 h-full w-full object-cover object-[56%_58%] sm:object-[50%_58%] opacity-80"
          />
        )}

        {!videoFailed && (!reducedMotion || forceMountVideo) && (
          <video
            ref={videoRef}
            src={INTRO_VIDEO_SRC}
            poster={INTRO_POSTER_SRC}
            autoPlay
            muted={isMuted}
            playsInline
            preload="auto"
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            onTimeUpdate={handleTimeUpdate}
            onEnded={triggerExit}
            onError={() => setVideoFailed(true)}
            className={`relative h-full w-full object-cover object-[56%_58%] sm:object-[50%_58%] transition-all duration-1000 will-change-transform ${
              stage === "finale" ? "scale-[1.08] opacity-25 blur-[3px]" : "scale-[1.03] opacity-95"
            }`}
          />
        )}

        {/* Subtle Particle Field during finale or poster fallback to avoid compositing over active video */}
        {(stage === "finale" || videoFailed) && (
          <div className="pointer-events-none absolute inset-0 opacity-60">
            <PixelParticles density={42} className="w-full h-full" />
          </div>
        )}

        {/* Measured Contrast Scrims (Ensure >= 4.5:1 text legibility across all frames) */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ${
            stage === "finale" ? "opacity-100" : "opacity-85"
          } bg-gradient-to-r from-[#050505]/92 via-[#050505]/68 to-[#050505]/45`}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#050505]/85 via-transparent to-[#050505]/95"
        />
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 bg-[#050505]/85 transition-opacity duration-700 ${
            stage === "finale" ? "opacity-95" : "opacity-0"
          }`}
        />

        {/* Thin Architectural Framing Lines */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-6 top-[76px] h-[1px] bg-gradient-to-r from-[#F5FF00]/50 via-white/15 to-transparent sm:inset-x-12"
        />
      </div>

      {/* Top Corner Controls: Wordmark + Optional Sound + Skip Intro */}
      <header className="relative z-20 flex items-center justify-between gap-4 px-5 py-4 sm:px-12 sm:py-6">
        <span className="font-display text-lg sm:text-xl font-extrabold uppercase tracking-wider text-white whitespace-nowrap shrink-0">
          LEARNMATE <span className="text-[#F5FF00]">AI</span>
        </span>

        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          {!videoFailed && !reducedMotion && (
            <button
              type="button"
              onClick={toggleSound}
              aria-label={isMuted ? "Enable sound" : "Mute sound"}
              className="inline-flex items-center gap-2 min-h-[40px] px-3.5 py-2 border border-white/20 bg-[#050505]/75 backdrop-blur-sm font-mono text-[11px] uppercase tracking-wider text-zinc-200 hover:border-[#F5FF00] hover:text-[#F5FF00] rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isMuted ? (
                <VolumeX className="w-3.5 h-3.5" />
              ) : (
                <Volume2 className="w-3.5 h-3.5 text-[#F5FF00]" />
              )}
              <span className="hidden sm:inline">{isMuted ? "SOUND OFF" : "SOUND ON"}</span>
            </button>
          )}

          <button
            type="button"
            onClick={triggerExit}
            className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 border border-white/25 bg-[#050505]/80 backdrop-blur-sm font-mono text-[11px] font-semibold uppercase tracking-wider text-white hover:border-[#F5FF00] hover:text-[#F5FF00] rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Skip Intro</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* Center Cinematic Storytelling Stage */}
      <div className="relative z-10 mx-auto max-w-6xl w-full px-6 sm:px-12 py-6 flex-1 flex items-center">
        <AnimatePresence mode="wait">
          {stage === "story" ? (
            <motion.div
              key="story-stage"
              initial={{ opacity: 1 }}
              exit={{ opacity: 0, y: -16, filter: "blur(4px)" }}
              transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-3xl space-y-6 sm:space-y-7"
            >
              {/* 1. Small top label */}
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
                className="font-mono text-xs sm:text-sm tracking-[0.26em] text-[#FF6B2C] uppercase"
              >
                INTRODUCING — LEARNMATE AI
              </motion.p>

              {/* 2. Main headline word-by-word */}
              <h1
                className="font-display font-extrabold uppercase tracking-tight leading-[0.88]"
                style={{ fontSize: "clamp(3.2rem, 8.2vw, 6.8rem)" }}
              >
                {HEADLINE_WORDS.map((item) => (
                  <span key={item.word} className="block overflow-hidden">
                    <motion.span
                      initial={{ y: "110%", opacity: 0 }}
                      animate={{ y: "0%", opacity: 1 }}
                      transition={{
                        duration: 0.62,
                        delay: item.delay,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className={`inline-block will-change-transform ${item.accent}`}
                    >
                      {item.word}
                    </motion.span>
                  </span>
                ))}
              </h1>

              {/* Subtle animated accent rule */}
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.75, delay: 1.15, ease: [0.16, 1, 0.3, 1] }}
                className="h-[1px] w-36 bg-gradient-to-r from-[#F5FF00] via-[#FF6B2C] to-transparent origin-left"
              />

              {/* 3. Supporting description */}
              <motion.p
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 1.35, ease: [0.16, 1, 0.3, 1] }}
                className="text-base sm:text-xl leading-relaxed text-zinc-200 max-w-2xl"
              >
                An AI-powered interactive learning companion that helps you understand concepts
                instead of simply giving you answers.
              </motion.p>

              {/* 4. Small unboxed category label */}
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 1.75, ease: [0.16, 1, 0.3, 1] }}
                className="font-mono text-[11px] sm:text-xs tracking-[0.2em] text-zinc-400 uppercase"
              >
                AI EDUCATION PLATFORM | SOCRATIC LEARNING | INTERACTIVE TUTOR
              </motion.p>

              {/* Manual play prompt only if browser blocked autoplay */}
              {needsManualPlay && !videoFailed && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="pt-2 flex flex-wrap items-center gap-3"
                >
                  <button
                    type="button"
                    onClick={handleManualPlay}
                    className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 bg-[#F5FF00] text-[#050505] font-mono text-xs font-bold uppercase tracking-wider rounded-sm hover:bg-[#e5ef00] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Play Intro Film</span>
                  </button>
                  <button
                    type="button"
                    onClick={triggerExit}
                    className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 border border-white/25 text-white font-mono text-xs font-semibold uppercase tracking-wider rounded-sm hover:border-[#F5FF00] hover:text-[#F5FF00] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>ENTER LEARNMATE</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </motion.div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="finale-stage"
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="mx-auto max-w-4xl text-center space-y-8 py-4"
            >
              <div className="space-y-4">
                <p className="font-mono text-xs tracking-[0.28em] text-[#FF6B2C] uppercase">
                  LEARNMATE AI
                </p>

                <h2
                  className="font-display font-extrabold uppercase tracking-tight leading-[0.94] text-white text-balance"
                  style={{ fontSize: "clamp(2.4rem, 5.6vw, 4.8rem)" }}
                >
                  YOUR JOURNEY TO{" "}
                  <span className="text-[#F5FF00]">SMARTER LEARNING</span> STARTS HERE.
                </h2>

                <p className="font-mono text-[11px] sm:text-xs tracking-[0.2em] text-zinc-400 uppercase pt-1">
                  AI EDUCATION PLATFORM | SOCRATIC LEARNING | INTERACTIVE TUTOR
                </p>
              </div>

              {/* Stylish Animated Border CTA: ENTER LEARNMATE */}
              <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
                <MagneticButton
                  type="button"
                  strength={0.28}
                  onClick={triggerExit}
                  className="group relative inline-flex p-[1.5px] rounded-sm overflow-hidden glow-yellow-sm transition-transform duration-200 hover:-translate-y-0.5 cursor-pointer"
                >
                  {/* Rotating warm yellow/orange animated border */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-[120%] animate-cta-border"
                    style={{
                      background:
                        "conic-gradient(from 0deg, #F5FF00 0deg, #FF6B2C 90deg, rgba(255,255,255,0.22) 180deg, #F5FF00 270deg, #FF6B2C 360deg)",
                    }}
                  />
                  <span className="relative z-10 inline-flex items-center gap-3 px-8 py-4 bg-[#08080B] group-hover:bg-[#111116] text-white group-hover:text-[#F5FF00] font-mono text-xs sm:text-sm font-bold uppercase tracking-[0.2em] rounded-[2px] transition-colors duration-200 whitespace-nowrap shrink-0">
                    <span>ENTER LEARNMATE</span>
                    <ArrowRight className="w-4 h-4 text-[#F5FF00] transition-transform duration-200 group-hover:translate-x-1.5" />
                  </span>
                </MagneticButton>

                {reducedMotion && !videoFailed && (
                  <button
                    type="button"
                    onClick={handleManualPlay}
                    className="inline-flex items-center gap-2 min-h-[48px] px-5 py-3 border border-white/20 text-zinc-200 hover:border-[#F5FF00] hover:text-[#F5FF00] font-mono text-xs uppercase tracking-wider rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>Play Video</span>
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom Editorial Bar + Thin Animated Progress Line */}
      <footer className="relative z-20 px-5 pb-6 pt-3 sm:px-12 sm:pb-8 space-y-3">
        <div className="flex items-center justify-between gap-4 font-mono text-[11px] text-zinc-300">
          <span className="uppercase tracking-[0.18em]">
            {stage === "finale"
              ? "READY TO BEGIN"
              : isPlaying
                ? "THINK. LEARN. DISCOVER."
                : "SOCRATIC AI COMPANION"}
          </span>

          {stage === "story" && (
            <button
              type="button"
              onClick={triggerExit}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-2 text-[#F5FF00] hover:underline underline-offset-4 uppercase tracking-wider whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>ENTER LEARNMATE</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Thin Animated Progress Line */}
        <div className="relative h-[2px] w-full bg-white/15 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#FF6B2C] via-[#F5FF00] to-[#F5FF00] transition-[width] duration-200 ease-out"
            style={{ width: `${Math.min(100, Math.max(4, progress))}%` }}
          />
        </div>
      </footer>
    </motion.div>
  );
};
