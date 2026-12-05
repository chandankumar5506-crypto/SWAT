import React, { useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
} from "lucide-react";
import { motion } from "motion/react";
import {
  CONCEPT_EXAMPLE_ARRAY,
  CONCEPT_EXAMPLE_STEPS,
  CONCEPT_EXAMPLE_TARGET,
  PRACTICE_ARRAY,
  PRACTICE_TARGET,
} from "../shared/binarySearchProblem.ts";
import { MagneticButton } from "./MagneticButton.tsx";
import { TiltCard } from "./TiltCard.tsx";

interface ConceptDashboardProps {
  mode: "learn" | "practice";
  onStartPractice: () => void;
}

export const ConceptDashboard: React.FC<ConceptDashboardProps> = ({
  mode,
  onStartPractice,
}) => {
  const [exampleStepIndex, setExampleStepIndex] = useState(0);
  const currentExampleStep = CONCEPT_EXAMPLE_STEPS[exampleStepIndex];

  return (
    <div className="relative z-10 bg-transparent text-white min-h-[calc(100vh-64px)]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-14">
        {/* Editorial Learning Space Header */}
        <section className="border-b border-white/10 pb-10 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="space-y-3"
            >
              <p className="font-mono text-xs tracking-[0.2em] text-[#F5FF00] uppercase">
                WELCOME TO YOUR LEARNING SPACE.
              </p>
              <h1
                className="font-display font-extrabold uppercase tracking-tight leading-[0.95] text-white"
                style={{ fontSize: "clamp(2.2rem, 4.5vw, 3.75rem)" }}
              >
                CURRENT CONCEPT:{" "}
                <span className="text-outline-yellow">BINARY SEARCH</span>
              </h1>
              <p className="text-sm sm:text-base text-zinc-400 max-w-2xl">
                {mode === "practice"
                  ? "Review the target problem instructions and launch the interactive AI tutor to trace every boundary update."
                  : "Study the exact Binary Search mechanics below, explore the animated sample trace, and then explain the practice array."}
              </p>
            </motion.div>

            <MagneticButton
              type="button"
              strength={0.24}
              onClick={onStartPractice}
              className="inline-flex items-center gap-2.5 px-6 py-3.5 font-mono text-xs font-bold tracking-wider uppercase bg-[#F5FF00] text-[#050505] hover:bg-[#e5ef00] rounded-sm glow-yellow-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              START PRACTICE
              <ArrowRight className="w-4 h-4" />
            </MagneticButton>
          </div>

          {/* Learning Objective + Practice Problem Editorial Split */}
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 pt-4">
            <TiltCard maxTilt={3} className="lg:col-span-6">
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.08 }}
                className="h-full border border-white/10 bg-[#0B0B0D]/90 p-6 sm:p-8 space-y-5 hover:border-white/25 transition-colors"
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <span className="font-mono text-xs tracking-widest text-zinc-400">
                    01. LEARNING OBJECTIVE
                  </span>
                  <span className="font-mono text-xs text-[#F5FF00]">O(log n)</span>
                </div>
                <p className="text-sm sm:text-base text-zinc-200 leading-relaxed">
                  Understand how Binary Search locates a target inside a{" "}
                  <strong className="text-white font-semibold">sorted array</strong> by initializing{" "}
                  <code className="font-mono text-[#F5FF00]">low</code> and{" "}
                  <code className="font-mono text-[#F5FF00]">high</code>, computing{" "}
                  <code className="font-mono text-[#F5FF00]">mid</code>, comparing against the
                  target, and discarding half the search region on every step.
                </p>

                <div className="space-y-2.5 pt-2 border-t border-white/10">
                  <p className="font-mono text-[11px] tracking-wider text-zinc-400 uppercase">
                    Learning Instructions (5 Required Checkpoints)
                  </p>
                  <ul className="space-y-2 text-xs sm:text-sm text-zinc-300">
                    {[
                      "1. State the initial low and high indices.",
                      "2. Compute the mid index and value in every iteration.",
                      "3. Explain how low or high updates after each comparison.",
                      "4. State the final index where the target is found.",
                      "5. Count the total number of middle elements inspected.",
                    ].map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-[#F5FF00] mt-0.5 shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            </TiltCard>

            <TiltCard maxTilt={3} className="lg:col-span-6">
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.14 }}
                className="h-full border border-[#F5FF00]/35 bg-[#0D0D10]/95 p-6 sm:p-8 flex flex-col justify-between gap-6 hover:border-[#F5FF00]/70 transition-colors"
              >
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <span className="font-mono text-xs tracking-widest text-[#F5FF00]">
                    02. PRACTICE PROBLEM
                  </span>
                  <span className="font-mono text-xs text-zinc-400">
                    TARGET = {PRACTICE_TARGET}
                  </span>
                </div>

                <p className="text-sm sm:text-base text-zinc-200 leading-relaxed">
                  Explain step by step how Binary Search locates Target{" "}
                  <span className="font-mono font-bold text-[#F5FF00]">
                    {PRACTICE_TARGET}
                  </span>{" "}
                  in the sorted 9-element array below:
                </p>

                <div className="border border-white/15 bg-[#050505] p-4 space-y-2">
                  <div className="flex items-center justify-between font-mono text-[11px] text-zinc-400">
                    <span>INDICES 0 THROUGH 8</span>
                    <span>LENGTH = {PRACTICE_ARRAY.length}</span>
                  </div>
                  <div className="font-mono text-base sm:text-lg font-bold text-white tracking-tight overflow-x-auto">
                    [{PRACTICE_ARRAY.join(", ")}]
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-white/10">
                <span className="font-mono text-xs text-zinc-400">
                  MAX 3 TURNS · 2 PROGRESSIVE HINTS
                </span>
                <MagneticButton
                  type="button"
                  strength={0.2}
                  onClick={onStartPractice}
                  className="inline-flex items-center gap-2 px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-wider bg-[#F5FF00] text-[#050505] hover:bg-[#e5ef00] rounded-sm transition-colors cursor-pointer"
                >
                  START PRACTICE
                  <ArrowRight className="w-4 h-4" />
                </MagneticButton>
              </div>
              </motion.div>
            </TiltCard>
          </div>
        </section>

        {/* Exact Binary Search Concept Notes + Animated Walkthrough */}
        <section aria-labelledby="concept-notes-title" className="space-y-8">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.45 }}
            className="space-y-1.5"
          >
            <p className="font-mono text-xs tracking-[0.2em] text-[#FF6B2C] uppercase">
              CONCEPT NOTES
            </p>
            <h2
              id="concept-notes-title"
              className="font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-tight text-white"
            >
              HOW BINARY SEARCH WORKS
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Core Concept Mechanics */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45 }}
              className="lg:col-span-7 space-y-6"
            >
              <div className="border border-white/10 bg-[#0B0B0D]/90 p-6 sm:p-8 space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <p className="font-mono text-xs text-[#F5FF00]">WHAT BINARY SEARCH IS</p>
                    <p className="text-sm text-zinc-300 leading-relaxed">
                      Binary Search is a divide-and-conquer search algorithm that repeatedly inspects
                      the middle element of an interval and cuts the remaining search space in half.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <p className="font-mono text-xs text-[#FF6B2C]">WHY THE ARRAY MUST BE SORTED</p>
                    <p className="text-sm text-zinc-300 leading-relaxed">
                      Sorted order guarantees that every element left of <code className="font-mono">mid</code>{" "}
                      is &le; <code className="font-mono">arr[mid]</code> and every element right of{" "}
                      <code className="font-mono">mid</code> is &ge; <code className="font-mono">arr[mid]</code>,
                      making it safe to discard an entire half.
                    </p>
                  </div>
                </div>

                <div className="border-t border-white/10 pt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="border border-white/10 bg-[#050505] p-4 space-y-1.5 hover:border-[#F5FF00]/40 transition-colors">
                    <p className="font-mono text-xs font-semibold text-white">
                      INITIAL LOW &amp; HIGH (ZERO-BASED INDEXING)
                    </p>
                    <p className="text-xs sm:text-sm text-zinc-300">
                      Arrays use zero-based indices (<code className="font-mono">0</code> to{" "}
                      <code className="font-mono">n - 1</code>). Set{" "}
                      <code className="font-mono text-[#F5FF00]">low = 0</code> and{" "}
                      <code className="font-mono text-[#F5FF00]">high = n - 1</code>.
                    </p>
                  </div>

                  <div className="border border-white/10 bg-[#050505] p-4 space-y-1.5 hover:border-[#F5FF00]/40 transition-colors">
                    <p className="font-mono text-xs font-semibold text-white">
                      MID CALCULATION
                    </p>
                    <p className="text-xs sm:text-sm text-zinc-300">
                      While <code className="font-mono">low &lt;= high</code>, compute{" "}
                      <code className="font-mono text-[#F5FF00]">
                        mid = floor((low + high) / 2)
                      </code>
                      .
                    </p>
                  </div>

                  <div className="border border-white/10 bg-[#050505] p-4 space-y-1.5 hover:border-[#F5FF00]/40 transition-colors">
                    <p className="font-mono text-xs font-semibold text-white">
                      COMPARISON WITH TARGET
                    </p>
                    <p className="text-xs sm:text-sm text-zinc-300">
                      If <code className="font-mono text-[#F5FF00]">arr[mid] === target</code>,
                      return <code className="font-mono">mid</code> immediately.
                    </p>
                  </div>

                  <div className="border border-white/10 bg-[#050505] p-4 space-y-1.5 hover:border-[#FF6B2C]/40 transition-colors">
                    <p className="font-mono text-xs font-semibold text-white">
                      UPDATING LOW &amp; HIGH
                    </p>
                    <p className="text-xs sm:text-sm text-zinc-300">
                      If <code className="font-mono">arr[mid] &lt; target</code>, set{" "}
                      <code className="font-mono text-[#F5FF00]">low = mid + 1</code>. If{" "}
                      <code className="font-mono">arr[mid] &gt; target</code>, set{" "}
                      <code className="font-mono text-[#FF6B2C]">high = mid - 1</code>.
                    </p>
                  </div>
                </div>

                <div className="border-t border-white/10 pt-5 grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <p className="font-mono text-[11px] text-zinc-400">TIME COMPLEXITY</p>
                    <p className="font-mono text-2xl font-bold text-[#F5FF00] mt-1">O(log n)</p>
                    <p className="text-xs text-zinc-400 mt-1">
                      Search space halves on every iteration.
                    </p>
                  </div>
                  <div>
                    <p className="font-mono text-[11px] text-zinc-400">AUXILIARY SPACE</p>
                    <p className="font-mono text-2xl font-bold text-white mt-1">O(1)</p>
                    <p className="text-xs text-zinc-400 mt-1">
                      Iterative pointers use constant memory.
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Animated Sample Example (Separate Array) */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: 0.08 }}
              className="lg:col-span-5 border border-white/10 bg-[#0B0B0D]/90 p-6 sm:p-8 flex flex-col justify-between gap-6"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <span className="font-mono text-xs tracking-widest text-zinc-300">
                    SAMPLE WALKTHROUGH
                  </span>
                  <span className="font-mono text-xs text-[#F5FF00]">
                    TARGET = {CONCEPT_EXAMPLE_TARGET}
                  </span>
                </div>

                <p className="text-xs text-zinc-400">
                  Step through this 7-element sample array to watch how{" "}
                  <code className="font-mono text-white">low</code>,{" "}
                  <code className="font-mono text-white">mid</code>, and{" "}
                  <code className="font-mono text-white">high</code> narrow toward the target.
                </p>

                <div className="grid grid-cols-7 gap-1.5 pt-2">
                  {CONCEPT_EXAMPLE_ARRAY.map((val, idx) => {
                    const inRange =
                      idx >= currentExampleStep.low && idx <= currentExampleStep.high;
                    const isMid = idx === currentExampleStep.mid;
                    return (
                      <motion.div
                        key={idx}
                        animate={{
                          opacity: inRange ? 1 : 0.3,
                          scale: isMid ? 1.06 : inRange ? 1 : 0.94,
                        }}
                        transition={{ duration: 0.25 }}
                        className={`border p-2 text-center ${
                          isMid
                            ? "border-[#F5FF00] bg-[#F5FF00]/15 text-[#F5FF00] glow-yellow-sm"
                            : inRange
                              ? "border-white/20 bg-[#050505] text-white"
                              : "border-white/5 bg-[#050505]/40 text-zinc-700"
                        }`}
                      >
                        <div className="font-mono text-[10px] text-zinc-400">[{idx}]</div>
                        <div className="font-mono text-sm font-bold tabular-nums mt-0.5">{val}</div>
                        <div className="font-mono text-[9px] font-semibold mt-1 h-3">
                          {isMid
                            ? "MID"
                            : idx === currentExampleStep.low && idx === currentExampleStep.high
                              ? "L/H"
                              : idx === currentExampleStep.low
                                ? "LOW"
                                : idx === currentExampleStep.high
                                  ? "HIGH"
                                  : ""}
                        </div>
                      </motion.div>
                    );
                  })}
                </div>

                <motion.div
                  key={exampleStepIndex}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22 }}
                  aria-live="polite"
                  className="border border-white/10 bg-[#050505] p-4 space-y-2 text-sm"
                >
                  <div className="flex items-center justify-between font-mono text-[11px] text-zinc-400">
                    <span>{currentExampleStep.title}</span>
                    <span>
                      low={currentExampleStep.low}, high={currentExampleStep.high}, mid={currentExampleStep.mid}
                    </span>
                  </div>
                  <p className="font-medium text-white">
                    Compare <code className="font-mono text-[#F5FF00]">arr[{currentExampleStep.mid}] = {currentExampleStep.midValue}</code>:{" "}
                    {currentExampleStep.comparison}
                  </p>
                  <p className="text-zinc-300 text-xs sm:text-sm">{currentExampleStep.action}</p>
                </motion.div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-3 border-t border-white/10">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setExampleStepIndex((i) => Math.max(0, i - 1))}
                    disabled={exampleStepIndex === 0}
                    className="inline-flex items-center justify-center gap-1 min-h-[40px] px-3.5 py-2 font-mono text-xs border border-white/15 text-zinc-200 disabled:opacity-35 hover:border-[#F5FF00] cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    PREV
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setExampleStepIndex((i) =>
                        Math.min(CONCEPT_EXAMPLE_STEPS.length - 1, i + 1)
                      )
                    }
                    disabled={exampleStepIndex === CONCEPT_EXAMPLE_STEPS.length - 1}
                    className="inline-flex items-center justify-center gap-1 min-h-[40px] px-3.5 py-2 font-mono text-xs border border-white/15 text-zinc-200 disabled:opacity-35 hover:border-[#F5FF00] cursor-pointer disabled:cursor-not-allowed"
                  >
                    NEXT
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setExampleStepIndex(0)}
                    aria-label="Reset sample walkthrough"
                    className="inline-flex items-center justify-center min-h-[40px] min-w-[40px] p-2 border border-white/15 text-zinc-300 hover:border-[#F5FF00] cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>
                <span className="font-mono text-xs text-zinc-400 tabular-nums">
                  {exampleStepIndex + 1} / {CONCEPT_EXAMPLE_STEPS.length}
                </span>
              </div>
            </motion.div>
          </div>
        </section>
      </div>
    </div>
  );
};
