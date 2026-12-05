import React, { useEffect, useRef, useState } from "react";
import { ArrowRight, Compass, Cpu, Eye, ShieldCheck } from "lucide-react";
import { motion } from "motion/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PixelParticles } from "./PixelParticles.tsx";
import { InfiniteMarquee } from "./InfiniteMarquee.tsx";
import { MagneticButton } from "./MagneticButton.tsx";
import { TiltCard } from "./TiltCard.tsx";
import type { AppView } from "./TopBar.tsx";

gsap.registerPlugin(ScrollTrigger);

interface LandingPageProps {
  onStartLearning: () => void;
  onNavigate: (view: AppView) => void;
  onReplayIntro?: () => void;
}

const HERO_PREVIEW_FRAMES = [
  {
    step: "01 / STUDENT HYPOTHESIS",
    student: "low = 0, high = 8, first mid is 4 (value 23). Since 23 < 31, I update high = 3.",
    status: "MISCONCEPTION DETECTED",
    statusColor: "text-[#FF6B2C]",
    tutor: "Check the comparison: 23 is smaller than 31. Which half can still hold a larger target?",
    activeIndices: [0, 1, 2, 3, 4, 5, 6, 7, 8],
    midIndex: 4,
  },
  {
    step: "02 / PROGRESSIVE HINT 01",
    student: "Right — 31 is greater than 23, so it must be in the right half: low = 5, high = 8.",
    status: "BOUNDARY UPDATED",
    statusColor: "text-[#F5FF00]",
    tutor: "Precise update. Now compute mid for [5..8] and inspect what value sits at that index.",
    activeIndices: [5, 6, 7, 8],
    midIndex: 6,
  },
  {
    step: "03 / DISCOVERY COMPLETE",
    student: "mid = 6 gives 38 (> 31), so high = 5. Then mid = 5 gives 31. Found at index 5 in 3 inspections.",
    status: "DEMONSTRATED UNDERSTANDING",
    statusColor: "text-[#F5FF00]",
    tutor: "Verified across all 5 reasoning checkpoints. Visual trace unlocked.",
    activeIndices: [5],
    midIndex: 5,
  },
];

const HORIZONTAL_STAGES = [
  {
    num: "01",
    tag: "CONCEPT FOUNDATION",
    title: "READ & REASON",
    body: "Start with the Binary Search Concept Card. Understand why sorted arrays enable O(log n) halving before writing a single word of your trace.",
    metric: "LOW = 0 · HIGH = N - 1",
    accent: "text-[#F5FF00]",
  },
  {
    num: "02",
    tag: "MISCONCEPTION SCAN",
    title: "EXPLAIN YOUR TRACE",
    body: "Articulate every midpoint index, value comparison, and boundary update. Our Gemini AI tutor detects missing steps and off-by-one slips in context.",
    metric: "MID = FLOOR((LOW + HIGH) / 2)",
    accent: "text-[#FF6B2C]",
  },
  {
    num: "03",
    tag: "CALIBRATED GUIDANCE",
    title: "PROGRESSIVE HINTS",
    body: "Receive up to two tailored hints—first guiding your midpoint math, then helping narrow the remaining half—without ever spoiling index 5.",
    metric: "MAX 3 TURNS · 2 HINTS",
    accent: "text-[#F5FF00]",
  },
  {
    num: "04",
    tag: "VISUAL VERIFICATION",
    title: "WATCH POINTERS GLIDE",
    body: "Upon completion or Show Solution, unlock the interactive array simulator to animate LOW, MID, and HIGH narrowing toward Target 31.",
    metric: "3 INSPECTIONS · INDEX 5",
    accent: "text-[#F5FF00]",
  },
];

function AnimatedHeroLetters({
  text,
  baseDelay = 0,
  className = "",
}: {
  text: string;
  baseDelay?: number;
  className?: string;
}) {
  return (
    <span className={`inline-block ${className}`}>
      {text.split("").map((char, idx) => (
        <motion.span
          key={`${text}-${idx}`}
          initial={{ y: "110%", opacity: 0, scale: 1.12 }}
          animate={{ y: "0%", opacity: 1, scale: 1 }}
          transition={{
            duration: 0.5,
            delay: baseDelay + idx * 0.024,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="inline-block will-change-transform"
        >
          {char === " " ? "\u00A0" : char}
        </motion.span>
      ))}
    </span>
  );
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onStartLearning,
  onNavigate,
  onReplayIntro,
}) => {
  const [frameIndex, setFrameIndex] = useState(0);
  const [imageFailed, setImageFailed] = useState(false);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const parallaxCardRef = useRef<HTMLDivElement | null>(null);
  const parallaxShapesRef = useRef<HTMLDivElement | null>(null);
  const horizontalSectionRef = useRef<HTMLElement | null>(null);
  const horizontalTrackRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setFrameIndex((prev) => (prev + 1) % HERO_PREVIEW_FRAMES.length);
    }, 3400);
    return () => window.clearInterval(timer);
  }, []);

  // Mouse-responsive subtle parallax in the Hero
  useEffect(() => {
    const isFine = window.matchMedia("(pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!isFine || reduced) return;

    let rafId = 0;
    let targetX = 0;
    let targetY = 0;
    let curX = 0;
    let curY = 0;

    const handleMove = (e: MouseEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      targetX = nx * 12;
      targetY = ny * 10;
    };

    const tick = () => {
      curX += (targetX - curX) * 0.08;
      curY += (targetY - curY) * 0.08;
      if (parallaxCardRef.current) {
        parallaxCardRef.current.style.transform = `translate3d(${curX}px, ${curY}px, 0)`;
      }
      if (parallaxShapesRef.current) {
        parallaxShapesRef.current.style.transform = `translate3d(${-curX * 1.4}px, ${-curY * 1.4}px, 0)`;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener("mousemove", handleMove, { passive: true });
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("mousemove", handleMove);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  // GSAP + ScrollTrigger cinematic scroll choreography (pinned horizontal + expanding image + word-by-word + bg transitions)
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !rootRef.current) return;

    const mm = gsap.matchMedia();

    const ctx = gsap.context(() => {
      // Top Scroll Progress Bar
      gsap.to(".scroll-progress-bar", {
        scaleX: 1,
        ease: "none",
        scrollTrigger: {
          trigger: rootRef.current,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.25,
        },
      });

      // Smooth Background Color Transitions across sections
      gsap.to("#about-experience", {
        backgroundColor: "rgba(11, 12, 6, 0.92)",
        ease: "none",
        scrollTrigger: {
          trigger: "#about-experience",
          start: "top 80%",
          end: "bottom 40%",
          scrub: true,
        },
      });

      gsap.to("#expanding-visual", {
        backgroundColor: "rgba(14, 9, 6, 0.94)",
        ease: "none",
        scrollTrigger: {
          trigger: "#expanding-visual",
          start: "top 80%",
          end: "bottom 40%",
          scrub: true,
        },
      });

      // Word-by-word heading reveal in About section
      gsap.from(".about-word", {
        yPercent: 110,
        opacity: 0,
        duration: 0.65,
        stagger: 0.1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: "#about-experience",
          start: "top 78%",
          once: true,
        },
      });

      // Word-by-word narrative prose reveal
      gsap.from(".narrative-word", {
        opacity: 0.15,
        y: 8,
        duration: 0.35,
        stagger: 0.025,
        ease: "power2.out",
        scrollTrigger: {
          trigger: ".narrative-block",
          start: "top 82%",
          once: true,
        },
      });

      // Horizontal animated divider line
      gsap.from(".about-divider-line", {
        scaleX: 0,
        transformOrigin: "left center",
        duration: 0.9,
        ease: "power2.out",
        scrollTrigger: {
          trigger: ".about-pillars-grid",
          start: "top 85%",
          once: true,
        },
      });

      // Multi-directional pillar entrances
      gsap.from(".about-pillar-item", {
        y: (i) => (i % 2 === 0 ? 32 : -24),
        x: (i) => (i === 0 ? -24 : i === 4 ? 24 : 0),
        opacity: 0,
        duration: 0.6,
        stagger: 0.08,
        ease: "power2.out",
        scrollTrigger: {
          trigger: ".about-pillars-grid",
          start: "top 82%",
          once: true,
        },
      });

      // Expanding Image Reveal as visitor scrolls
      gsap.fromTo(
        ".expanding-image-frame",
        {
          scale: 0.88,
          clipPath: "inset(8% 12% 8% 12%)",
        },
        {
          scale: 1,
          clipPath: "inset(0% 0% 0% 0%)",
          ease: "none",
          scrollTrigger: {
            trigger: "#expanding-visual",
            start: "top 85%",
            end: "center center",
            scrub: 0.4,
          },
        }
      );

      // Multi-directional capability cards reveal
      gsap.from(".capability-card", {
        x: (i) => (i % 2 === 0 ? -36 : 36),
        y: 20,
        opacity: 0,
        duration: 0.65,
        stagger: 0.1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".capability-grid",
          start: "top 84%",
          once: true,
        },
      });

      // Desktop-only Pinned Horizontal Scrolling Section
      mm.add("(min-width: 1024px)", () => {
        const section = horizontalSectionRef.current;
        const track = horizontalTrackRef.current;
        if (!section || !track) return;

        const getScrollDistance = () =>
          Math.max(0, track.scrollWidth - section.clientWidth + 64);

        gsap.to(track, {
          x: () => -getScrollDistance(),
          ease: "none",
          scrollTrigger: {
            trigger: section,
            pin: true,
            scrub: 0.6,
            start: "top top",
            end: () => `+=${Math.max(900, getScrollDistance())}`,
            invalidateOnRefresh: true,
          },
        });

        gsap.to(".horizontal-progress-fill", {
          scaleX: 1,
          ease: "none",
          scrollTrigger: {
            trigger: section,
            scrub: 0.6,
            start: "top top",
            end: () => `+=${Math.max(900, getScrollDistance())}`,
            invalidateOnRefresh: true,
          },
        });
      });
    }, rootRef);

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, []);

  const currentFrame = HERO_PREVIEW_FRAMES[frameIndex];

  const narrativeText =
    "Traditional learning platforms often give students answers without helping them understand the reasoning.";

  return (
    <div ref={rootRef} className="relative z-10 bg-transparent text-white">
      {/* Subtle Top Scroll Progress Bar */}
      <div
        aria-hidden="true"
        className="fixed top-[57px] left-0 right-0 z-30 h-[2px] bg-white/5 pointer-events-none"
      >
        <div className="scroll-progress-bar h-full w-full bg-[#F5FF00] origin-left scale-x-0" />
      </div>

      {/* 1. HERO SECTION */}
      <section className="relative min-h-[calc(100vh-58px)] flex items-center border-b border-white/10 overflow-hidden">
        <div className="absolute inset-0">
          <PixelParticles density={56} className="w-full h-full" />
        </div>

        {/* Floating Geometric Wireframe Shapes + Animated Connection Lines */}
        <div
          ref={parallaxShapesRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden will-change-transform"
        >
          <svg
            className="hidden lg:block absolute right-[4%] top-[12%] w-72 h-72 opacity-30"
            viewBox="0 0 260 260"
            fill="none"
          >
            <line
              x1="20"
              y1="40"
              x2="195"
              y2="92"
              stroke="#F5FF00"
              strokeWidth="1.2"
              strokeDasharray="6 6"
              className="animate-dash-flow"
            />
            <line
              x1="195"
              y1="92"
              x2="115"
              y2="220"
              stroke="#FFFFFF"
              strokeOpacity="0.45"
              strokeWidth="1"
              strokeDasharray="4 6"
              className="animate-dash-flow"
            />
            <circle cx="20" cy="40" r="3.5" fill="#F5FF00" />
            <circle cx="195" cy="92" r="5" stroke="#F5FF00" strokeWidth="1.5" />
            <circle cx="115" cy="220" r="3" fill="#FF6B2C" />
            <rect
              x="148"
              y="156"
              width="42"
              height="42"
              stroke="#FFFFFF"
              strokeOpacity="0.2"
              className="animate-slow-spin origin-center"
            />
          </svg>
        </div>

        <div className="relative z-10 mx-auto max-w-7xl w-full px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            {/* Left Per-Letter & Word-by-Word Kinetic Typography */}
            <div className="lg:col-span-7 space-y-7">
              <motion.p
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.45 }}
                className="font-mono text-xs tracking-[0.22em] text-zinc-400 uppercase"
              >
                LEARNMATE AI · AI-POWERED EDUCATIONAL PLATFORM
              </motion.p>

              <h1
                className="font-display font-extrabold uppercase tracking-tight leading-[0.92]"
                style={{ fontSize: "clamp(2.9rem, 6.4vw, 5.4rem)" }}
              >
                <span className="block overflow-hidden">
                  <AnimatedHeroLetters text="DON'T" baseDelay={0.04} className="text-white mr-3" />
                  <AnimatedHeroLetters text="JUST" baseDelay={0.18} className="text-white" />
                </span>

                <span className="block overflow-hidden">
                  <AnimatedHeroLetters text="GET" baseDelay={0.28} className="text-white mr-3" />
                  <AnimatedHeroLetters
                    text="ANSWERS."
                    baseDelay={0.38}
                    className="text-outline-white"
                  />
                </span>

                <span className="block overflow-hidden pt-1.5">
                  <span className="relative inline-flex items-center px-3 py-0.5 mr-3 text-[#050505] overflow-hidden">
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 bg-[#F5FF00] animate-highlight-sweep [animation-delay:420ms]"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 w-16 bg-white/45 blur-[2px] animate-highlight-sheen"
                    />
                    <AnimatedHeroLetters
                      text="UNDERSTAND"
                      baseDelay={0.52}
                      className="relative z-10"
                    />
                  </span>
                  <AnimatedHeroLetters text="THEM." baseDelay={0.76} className="text-white" />
                </span>
              </h1>

              <motion.p
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.48 }}
                className="text-base sm:text-lg leading-relaxed text-zinc-300 max-w-xl"
              >
                A personal AI learning companion that teaches through questions, progressive hints,
                and interactive visual explanations.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.56 }}
                className="flex flex-wrap items-center gap-5 pt-2"
              >
                <MagneticButton
                  type="button"
                  strength={0.3}
                  onClick={onStartLearning}
                  className="group relative overflow-hidden inline-flex items-center gap-2.5 px-7 py-4 font-mono text-xs font-bold tracking-wider uppercase bg-[#F5FF00] text-[#050505] hover:bg-[#e5ef00] rounded-sm glow-yellow-sm transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span className="relative z-10">Start Learning</span>
                  <ArrowRight className="relative z-10 w-4 h-4 transition-transform duration-150 group-hover:translate-x-1" />
                </MagneticButton>

                <button
                  type="button"
                  onClick={() => onNavigate("tutor")}
                  className="px-5 py-4 font-mono text-xs font-semibold tracking-wider uppercase border border-white/20 text-zinc-200 hover:border-[#F5FF00] hover:text-[#F5FF00] rounded-sm transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Explore AI Tutor
                </button>
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.65 }}
                className="pt-4 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px] text-zinc-400 uppercase tracking-wider"
              >
                <span>Socratic Guidance</span>
                <span aria-hidden="true">·</span>
                <span>Misconception Detection</span>
                <span aria-hidden="true">·</span>
                <span>Interactive Binary Search Simulator</span>
              </motion.div>
            </div>

            {/* Right Mouse-Parallax + 3D Tilt Live Socratic Preview */}
            <div className="lg:col-span-5">
              <div ref={parallaxCardRef} className="will-change-transform">
                <TiltCard maxTilt={5}>
                  <motion.div
                    initial={{ opacity: 0, y: 20, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.55, delay: 0.25 }}
                    className="border border-white/15 bg-[#0B0B0D]/95 backdrop-blur-sm rounded-sm p-6 space-y-5 hover:border-[#F5FF00]/60 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3">
                      <span className="font-mono text-[11px] tracking-widest text-zinc-400">
                        LIVE SOCRATIC TRACE PREVIEW
                      </span>
                      <span className="font-mono text-[11px] text-[#F5FF00] tabular-nums">
                        {currentFrame.step}
                      </span>
                    </div>

                    {/* Animated Mini Array Probe */}
                    <div className="grid grid-cols-9 gap-1">
                      {[3, 8, 12, 17, 23, 31, 38, 42, 56].map((val, idx) => {
                        const inRange = currentFrame.activeIndices.includes(idx);
                        const isMid = currentFrame.midIndex === idx;
                        return (
                          <motion.div
                            key={idx}
                            animate={{
                              opacity: inRange ? 1 : 0.3,
                              scale: isMid ? 1.07 : 1,
                            }}
                            transition={{ duration: 0.28 }}
                            className={`py-2 text-center border ${
                              isMid
                                ? "border-[#F5FF00] bg-[#F5FF00]/15 text-[#F5FF00]"
                                : inRange
                                  ? "border-white/20 bg-white/[0.03] text-white"
                                  : "border-white/5 bg-transparent text-zinc-700"
                            }`}
                          >
                            <div className="font-mono text-[9px] text-zinc-500">{idx}</div>
                            <div className="font-mono text-xs font-bold tabular-nums">{val}</div>
                          </motion.div>
                        );
                      })}
                    </div>

                    {/* Animated Exchange */}
                    <motion.div
                      key={frameIndex}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3 }}
                      className="space-y-3 pt-1"
                    >
                      <div className="border border-white/10 bg-black/60 p-3.5 space-y-1">
                        <p className="font-mono text-[10px] tracking-wider text-zinc-500">
                          LEARNER REASONING
                        </p>
                        <p className="text-xs sm:text-sm text-zinc-200 leading-relaxed">
                          &ldquo;{currentFrame.student}&rdquo;
                        </p>
                      </div>

                      <div className="border border-white/15 bg-[#101014] p-3.5 space-y-1.5">
                        <p
                          className={`font-mono text-[10px] tracking-wider font-semibold ${currentFrame.statusColor}`}
                        >
                          {currentFrame.status}
                        </p>
                        <p className="text-xs sm:text-sm text-white leading-relaxed">
                          {currentFrame.tutor}
                        </p>
                      </div>
                    </motion.div>

                    <div className="flex items-center justify-between pt-1">
                      <div className="flex items-center gap-1.5">
                        {HERO_PREVIEW_FRAMES.map((f, idx) => (
                          <button
                            key={f.step}
                            type="button"
                            aria-label={`Preview frame ${idx + 1}`}
                            onClick={() => setFrameIndex(idx)}
                            className={`h-1 transition-all cursor-pointer ${
                              frameIndex === idx ? "w-8 bg-[#F5FF00]" : "w-3 bg-white/20"
                            }`}
                          />
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => onNavigate("tutor")}
                        className="font-mono text-[11px] text-[#F5FF00] hover:underline underline-offset-4 cursor-pointer"
                      >
                        OPEN AI TUTOR &rarr;
                      </button>
                    </div>
                  </motion.div>
                </TiltCard>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Dual-Track Infinite Marquee */}
      <InfiniteMarquee />

      {/* 2. ABOUT THE EXPERIENCE (Word-by-Word Scroll Reveal + Smooth BG Color Transition) */}
      <section
        id="about-experience"
        className="relative border-b border-white/10 bg-[#050505]/90 overflow-hidden"
      >
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28 space-y-16">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-end">
            <div className="lg:col-span-7">
              <p className="font-mono text-xs tracking-[0.22em] text-[#FF6B2C] uppercase mb-4">
                THE PHILOSOPHY
              </p>
              <h2
                className="font-display font-extrabold uppercase tracking-tight leading-[0.94]"
                style={{ fontSize: "clamp(2.5rem, 5.2vw, 4.4rem)" }}
              >
                <span className="block overflow-hidden">
                  <span className="about-word inline-block text-white">LEARNING</span>
                </span>
                <span className="block overflow-hidden">
                  <span className="about-word inline-block text-white mr-3">SHOULD</span>
                  <span className="about-word inline-block text-white">BE</span>
                </span>
                <span className="block overflow-hidden">
                  <span className="about-word inline-block text-outline-yellow">
                    UNDERSTANDING.
                  </span>
                </span>
              </h2>
            </div>

            <div className="narrative-block lg:col-span-5 space-y-4">
              <p className="text-base leading-relaxed text-zinc-200">
                {narrativeText.split(" ").map((word, idx) => (
                  <span key={idx} className="narrative-word inline-block mr-1.5">
                    {word}
                  </span>
                ))}
              </p>
              <p className="text-sm leading-relaxed text-zinc-400">
                LearnMate AI takes a different approach: evaluate the student&apos;s mental model,
                surface exact misconceptions, and guide discovery through calibrated Socratic prompts.
              </p>
            </div>
          </div>

          {/* 5 Pillars Editorial Grid with Animated Divider */}
          <div className="about-pillars-grid relative pt-1">
            <div className="about-divider-line h-[1px] w-full bg-gradient-to-r from-[#F5FF00] via-white/30 to-transparent" />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5">
              {[
                {
                  num: "01",
                  title: "Independent thinking",
                  desc: "Articulate every boundary and midpoint calculation in your own words before seeing the solution.",
                },
                {
                  num: "02",
                  title: "Active problem solving",
                  desc: "Trace arrays step by step rather than passively reading completed code.",
                },
                {
                  num: "03",
                  title: "Mistake recognition",
                  desc: "AI detects off-by-one updates, wrong half selection, and missing steps immediately.",
                },
                {
                  num: "04",
                  title: "Guided learning",
                  desc: "Two progressive hints adapt to your actual error without spoiling the final index.",
                },
                {
                  num: "05",
                  title: "Conceptual understanding",
                  desc: "Visual array simulation locks during discovery and unlocks to reinforce your completed trace.",
                },
              ].map((item) => (
                <div
                  key={item.num}
                  className="about-pillar-item py-7 sm:px-5 border-b lg:border-b-0 lg:border-r border-white/10 last:border-r-0 space-y-3 hover:bg-white/[0.03] transition-colors"
                >
                  <span className="font-mono text-xs text-[#F5FF00]">{item.num}.</span>
                  <h3 className="font-display text-xl font-bold uppercase tracking-wide text-white">
                    {item.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-zinc-400">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. PINNED HORIZONTAL SCROLLING SECTION (Desktop pinned scrub; responsive grid on mobile) */}
      <section
        id="horizontal-journey"
        ref={horizontalSectionRef}
        className="relative border-b border-white/10 bg-[#070709]/95 overflow-hidden"
      >
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:min-h-[88vh] flex flex-col justify-between gap-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs tracking-[0.22em] text-[#F5FF00] uppercase mb-2">
                THE SOCRATIC WORKFLOW
              </p>
              <h2 className="font-display text-3xl sm:text-5xl font-extrabold uppercase tracking-tight text-white">
                FOUR STAGES OF DISCOVERY
              </h2>
            </div>
            <span className="hidden lg:inline-block font-mono text-xs text-zinc-400">
              SCROLL TO ADVANCE STAGE &rarr;
            </span>
          </div>

          <div
            ref={horizontalTrackRef}
            className="grid grid-cols-1 md:grid-cols-2 lg:flex lg:flex-nowrap gap-6 will-change-transform"
          >
            {HORIZONTAL_STAGES.map((stage) => (
              <TiltCard
                key={stage.num}
                maxTilt={3.5}
                className="lg:w-[460px] shrink-0"
              >
                <article className="h-full border border-white/15 bg-[#050505] p-7 sm:p-8 flex flex-col justify-between gap-8 hover:border-[#F5FF00]/60 transition-colors">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between border-b border-white/10 pb-3 font-mono text-xs">
                      <span className={stage.accent}>{stage.num}.</span>
                      <span className="text-zinc-500">{stage.tag}</span>
                    </div>
                    <h3 className="font-display text-3xl font-extrabold uppercase tracking-tight text-white">
                      {stage.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-zinc-300">{stage.body}</p>
                  </div>

                  <div className="pt-4 border-t border-white/10 font-mono text-xs text-[#F5FF00]">
                    {stage.metric}
                  </div>
                </article>
              </TiltCard>
            ))}
          </div>

          {/* Horizontal Scrub Progress */}
          <div className="hidden lg:block space-y-2">
            <div className="flex items-center justify-between font-mono text-[10px] text-zinc-500">
              <span>STAGE 01</span>
              <span>STAGE 04</span>
            </div>
            <div className="h-[2px] w-full bg-white/10 overflow-hidden">
              <div className="horizontal-progress-fill h-full w-full bg-[#F5FF00] origin-left scale-x-0" />
            </div>
          </div>
        </div>
      </section>

      {/* 4. EXPANDING VISUAL SHOWCASE */}
      <section
        id="expanding-visual"
        className="relative border-b border-white/10 bg-[#050505]/95"
      >
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs tracking-[0.22em] text-[#FF6B2C] uppercase mb-2">
                VISUAL ARCHITECTURE
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-tight text-white">
                SEE THE SEARCH SPACE HALVE IN REAL TIME
              </h2>
            </div>
            <MagneticButton
              type="button"
              strength={0.24}
              onClick={() => onNavigate("tutor")}
              className="inline-flex items-center gap-2 px-5 py-3 font-mono text-xs font-bold uppercase tracking-wider bg-[#F5FF00] text-[#050505] hover:bg-[#e5ef00] rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              TRY THE SIMULATOR
              <ArrowRight className="w-4 h-4" />
            </MagneticButton>
          </div>

          <div className="expanding-image-frame relative overflow-hidden border border-white/15 bg-[#0A0A0D] will-change-transform">
            {!imageFailed ? (
              <img
                src="/src/assets/images/hero_binary_search_1796446720682.jpg"
                alt="Architectural Binary Search divide-and-conquer visualization dividing sorted elements at the middle index"
                width={1280}
                height={720}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                onError={() => setImageFailed(true)}
                className="w-full aspect-video max-h-[540px] object-cover block"
              />
            ) : (
              <div className="aspect-video w-full flex flex-col items-center justify-center p-10 bg-[#0B0B0D] text-center">
                <Eye className="w-10 h-10 text-[#F5FF00] mb-3" />
                <p className="font-display text-2xl font-bold uppercase text-white">
                  BINARY SEARCH POINTER VISUALIZER
                </p>
              </div>
            )}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050505]/90 via-transparent to-transparent"
            />
            <div className="relative sm:absolute sm:inset-x-0 sm:bottom-0 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="font-mono text-xs text-zinc-200 max-w-xl">
                Array: [3, 8, 12, 17, 23, 31, 38, 42, 56] · Target: 31 · Unlocks step-by-step playback after your trace.
              </p>
              <button
                type="button"
                onClick={onStartLearning}
                className="font-mono text-xs font-bold text-[#F5FF00] hover:underline underline-offset-4 whitespace-nowrap cursor-pointer"
              >
                STUDY CONCEPT NOTES &rarr;
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 5. MULTI-DIRECTIONAL CAPABILITIES GRID WITH 3D TILT CARDS */}
      <section className="border-b border-white/10 bg-[#08080A]/90">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            <div>
              <p className="font-mono text-xs tracking-[0.22em] text-zinc-400 uppercase mb-2">
                ENGINEERED FOR MASTERY
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-tight text-white">
                REAL AI EVALUATION. ZERO SHORTCUTS.
              </h2>
            </div>
            <MagneticButton
              type="button"
              strength={0.24}
              onClick={onStartLearning}
              className="inline-flex items-center gap-2 px-5 py-3 font-mono text-xs font-bold uppercase tracking-wider bg-[#F5FF00] text-[#050505] hover:bg-[#e5ef00] rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              ENTER LEARNING SPACE
              <ArrowRight className="w-4 h-4" />
            </MagneticButton>
          </div>

          <div className="capability-grid grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: <Compass className="w-5 h-5 text-[#F5FF00]" />,
                title: "Socratic AI Tutor",
                body: "Evaluates full reasoning across 3 structured turns with 1 neutral clarification and 2 calibrated hints.",
              },
              {
                icon: <Eye className="w-5 h-5 text-[#F5FF00]" />,
                title: "Interactive Simulator",
                body: "Visualizes LOW, MID, HIGH pointers, eliminated subarrays, and iteration comparisons cleanly.",
              },
              {
                icon: <Cpu className="w-5 h-5 text-[#FF6B2C]" />,
                title: "Misconception Engine",
                body: "Distinguishes partial traces, boundary errors, off-topic chatter, and prompt injections.",
              },
              {
                icon: <ShieldCheck className="w-5 h-5 text-[#F5FF00]" />,
                title: "Honest Assessment",
                body: "Reports Demonstrated Understanding, Developing, or Getting Started with evidence and one next step.",
              },
            ].map((card) => (
              <TiltCard key={card.title} maxTilt={4}>
                <div className="capability-card h-full border border-white/10 bg-[#050505] p-6 space-y-3 hover:border-[#F5FF00]/60 transition-colors">
                  {card.icon}
                  <h3 className="font-display text-xl font-bold uppercase tracking-wide text-white">
                    {card.title}
                  </h3>
                  <p className="text-xs sm:text-sm leading-relaxed text-zinc-400">{card.body}</p>
                </div>
              </TiltCard>
            ))}
          </div>
        </div>
      </section>

      {/* Quiet Editorial Footer */}
      <footer className="bg-[#050505]">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-zinc-400">
            <span className="font-display text-base font-bold tracking-wider text-white uppercase">
              LEARNMATE AI
            </span>
            <span aria-hidden="true">·</span>
            <span>DON&apos;T TELL. TEACH.</span>
          </div>

          <div className="flex flex-wrap items-center gap-6 font-mono text-xs text-zinc-400">
            <button
              type="button"
              onClick={() => onNavigate("learn")}
              className="hover:text-[#F5FF00] transition-colors cursor-pointer"
            >
              LEARN.
            </button>
            <button
              type="button"
              onClick={() => onNavigate("practice")}
              className="hover:text-[#F5FF00] transition-colors cursor-pointer"
            >
              PRACTICE.
            </button>
            <button
              type="button"
              onClick={() => onNavigate("tutor")}
              className="hover:text-[#F5FF00] transition-colors cursor-pointer"
            >
              AI TUTOR.
            </button>
            <button
              type="button"
              onClick={() => onNavigate("about")}
              className="hover:text-[#F5FF00] transition-colors cursor-pointer"
            >
              ABOUT.
            </button>
            {onReplayIntro && (
              <button
                type="button"
                onClick={onReplayIntro}
                className="text-zinc-300 hover:text-[#F5FF00] transition-colors cursor-pointer"
              >
                REPLAY INTRO.
              </button>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
};
