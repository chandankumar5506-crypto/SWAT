import React, { useEffect, useState } from "react";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Lock,
  Pause,
  Play,
  RotateCcw,
} from "lucide-react";
import { motion } from "motion/react";
import {
  PRACTICE_ARRAY,
  PRACTICE_TARGET,
  REFERENCE_SIMULATION_STEPS,
} from "../shared/binarySearchProblem.ts";

interface BinarySearchVisualizerProps {
  isUnlocked: boolean;
  resetSignal: number;
}

export const BinarySearchVisualizer: React.FC<BinarySearchVisualizerProps> = ({
  isUnlocked,
  resetSignal,
}) => {
  const [activeStepIdx, setActiveStepIdx] = useState<number>(0);
  const [hasStartedVisual, setHasStartedVisual] = useState<boolean>(false);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [lockNotice, setLockNotice] = useState<boolean>(false);

  // Scratchpad markers for active discovery mode (never exposes reference trace prematurely)
  const [scratchLow, setScratchLow] = useState<number | null>(null);
  const [scratchMid, setScratchMid] = useState<number | null>(null);
  const [scratchHigh, setScratchHigh] = useState<number | null>(null);
  const [scratchMode, setScratchMode] = useState<"low" | "mid" | "high">("mid");

  useEffect(() => {
    setActiveStepIdx(0);
    setHasStartedVisual(false);
    setIsPlaying(false);
    setLockNotice(false);
    setScratchLow(null);
    setScratchMid(null);
    setScratchHigh(null);
    setScratchMode("mid");
  }, [resetSignal]);

  useEffect(() => {
    if (isUnlocked) {
      setLockNotice(false);
    }
  }, [isUnlocked]);

  useEffect(() => {
    if (!isPlaying || !isUnlocked) return;
    if (activeStepIdx >= REFERENCE_SIMULATION_STEPS.length - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setActiveStepIdx((prev) =>
        Math.min(REFERENCE_SIMULATION_STEPS.length - 1, prev + 1)
      );
    }, 1500);
    return () => window.clearTimeout(timer);
  }, [isPlaying, isUnlocked, activeStepIdx]);

  const currentStep =
    isUnlocked && hasStartedVisual
      ? REFERENCE_SIMULATION_STEPS[activeStepIdx]
      : null;

  const handleStartVisual = () => {
    if (!isUnlocked) {
      setLockNotice(true);
      return;
    }
    setLockNotice(false);
    setHasStartedVisual(true);
    setActiveStepIdx(0);
    setIsPlaying(true);
  };

  const handleCardClick = (idx: number) => {
    if (isUnlocked && hasStartedVisual) return;
    if (scratchMode === "low") setScratchLow((p) => (p === idx ? null : idx));
    else if (scratchMode === "mid") setScratchMid((p) => (p === idx ? null : idx));
    else setScratchHigh((p) => (p === idx ? null : idx));
  };

  const progressScale = currentStep
    ? (activeStepIdx + 1) / REFERENCE_SIMULATION_STEPS.length
    : 0;

  return (
    <div className="border border-white/15 bg-[#0B0B0D]/95 p-5 space-y-5 hover:border-white/25 transition-colors">
      {/* Header & Step Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
            <span className="text-[#F5FF00] font-semibold tracking-wider uppercase">
              ARRAY SIMULATOR
            </span>
            <span className="text-zinc-600" aria-hidden="true">·</span>
            <span className="text-zinc-400">TARGET = {PRACTICE_TARGET}</span>
          </div>
          <p className="text-xs text-zinc-400">
            {isUnlocked
              ? "Reference simulator unlocked — watch LOW, MID, and HIGH glide across iterations."
              : "Mark your own scratchpad boundaries below, or finish your run to unlock reference playback."}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {!isUnlocked ? (
            <button
              type="button"
              onClick={handleStartVisual}
              className="inline-flex items-center gap-1.5 px-3 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider border border-white/20 text-zinc-300 hover:border-[#F5FF00] hover:text-[#F5FF00] rounded-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              <Lock className="w-3.5 h-3.5" />
              STEP-BY-STEP VISUALIZE
            </button>
          ) : !hasStartedVisual ? (
            <button
              type="button"
              onClick={handleStartVisual}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 font-mono text-[11px] font-bold uppercase tracking-wider bg-[#F5FF00] text-[#050505] hover:bg-[#e5ef00] rounded-sm glow-yellow-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              <Play className="w-3.5 h-3.5" />
              STEP-BY-STEP VISUALIZE
            </button>
          ) : (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setActiveStepIdx((p) => Math.max(0, p - 1));
                }}
                disabled={activeStepIdx === 0}
                aria-label="Previous iteration"
                className="inline-flex items-center justify-center min-h-[40px] min-w-[40px] p-2 border border-white/15 text-zinc-200 disabled:opacity-35 hover:border-[#F5FF00] cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  if (activeStepIdx >= REFERENCE_SIMULATION_STEPS.length - 1) {
                    setActiveStepIdx(0);
                    setIsPlaying(true);
                  } else {
                    setIsPlaying((p) => !p);
                  }
                }}
                className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-2 font-mono text-[11px] font-bold uppercase bg-[#F5FF00] text-[#050505] hover:bg-[#e5ef00] rounded-sm cursor-pointer"
              >
                {isPlaying ? (
                  <>
                    <Pause className="w-3.5 h-3.5" />
                    PAUSE
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" />
                    {activeStepIdx >= REFERENCE_SIMULATION_STEPS.length - 1
                      ? "REPLAY"
                      : "PLAY"}
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setActiveStepIdx((p) =>
                    Math.min(REFERENCE_SIMULATION_STEPS.length - 1, p + 1)
                  );
                }}
                disabled={activeStepIdx >= REFERENCE_SIMULATION_STEPS.length - 1}
                aria-label="Next iteration"
                className="inline-flex items-center justify-center min-h-[40px] min-w-[40px] p-2 border border-white/15 text-zinc-200 disabled:opacity-35 hover:border-[#F5FF00] cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setActiveStepIdx(0);
                }}
                aria-label="Reset visualizer"
                className="inline-flex items-center justify-center min-h-[40px] min-w-[40px] p-2 border border-white/15 text-zinc-300 hover:border-[#F5FF00] cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Spoiler Guard Notice */}
      {lockNotice && !isUnlocked && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          role="status"
          className="border border-[#FF6B2C]/50 bg-[#FF6B2C]/10 px-4 py-3 text-xs text-zinc-200 flex items-center justify-between gap-3"
        >
          <span>
            Reference sequence playback stays locked during active turns so you can discover the
            trace first. Finish your explanation or click{" "}
            <strong className="text-[#F5FF00]">SHOW SOLUTION</strong> to unlock it.
          </span>
          <button
            type="button"
            onClick={() => setLockNotice(false)}
            className="font-mono text-[11px] text-[#F5FF00] underline shrink-0 cursor-pointer"
          >
            CLOSE
          </button>
        </motion.div>
      )}

      {/* Active Scratchpad Mode Selector */}
      {(!isUnlocked || !hasStartedVisual) && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[11px] text-zinc-400">SCRATCHPAD:</span>
            <div className="inline-flex border border-white/15 bg-[#050505]">
              {(["low", "mid", "high"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  aria-pressed={scratchMode === m}
                  onClick={() => setScratchMode(m)}
                  className={`min-h-[36px] px-3 py-1 font-mono text-[11px] uppercase transition-colors cursor-pointer ${
                    scratchMode === m
                      ? "bg-[#F5FF00] text-[#050505] font-bold"
                      : "text-zinc-300 hover:text-white"
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
            <span className="text-zinc-400 text-[11px]">Click an index card to mark</span>
          </div>

          {(scratchLow !== null || scratchMid !== null || scratchHigh !== null) && (
            <button
              type="button"
              onClick={() => {
                setScratchLow(null);
                setScratchMid(null);
                setScratchHigh(null);
              }}
              className="font-mono text-[11px] text-[#F5FF00] hover:underline cursor-pointer"
            >
              CLEAR
            </button>
          )}
        </div>
      )}

      {/* Individual Animated Array Cards with Gliding Pointers */}
      <div className="grid grid-cols-3 sm:grid-cols-9 gap-2">
        {PRACTICE_ARRAY.map((value, idx) => {
          const lowPtr = currentStep ? currentStep.low : scratchLow;
          const highPtr = currentStep ? currentStep.high : scratchHigh;
          const midPtr = currentStep ? currentStep.mid : scratchMid;

          const inActiveRegion =
            currentStep !== null &&
            idx >= currentStep.low &&
            idx <= currentStep.high;
          const isEliminated = currentStep !== null && !inActiveRegion;
          const isMid = midPtr === idx;
          const isLow = lowPtr === idx;
          const isHigh = highPtr === idx;
          const isFound = Boolean(currentStep?.found && isMid);

          const pointerLabels = [
            isLow ? "LOW" : null,
            isMid ? "MID" : null,
            isHigh ? "HIGH" : null,
          ]
            .filter(Boolean)
            .join(", ");
          const cardAriaLabel = `Index ${idx}, value ${value}${
            pointerLabels ? `, marked ${pointerLabels}` : ""
          }${isEliminated ? ", eliminated from search range" : ""}${
            isFound ? ", target found" : ""
          }`;

          return (
            <motion.button
              key={idx}
              type="button"
              aria-label={cardAriaLabel}
              aria-pressed={!currentStep ? isLow || isMid || isHigh : undefined}
              onClick={() => handleCardClick(idx)}
              initial={{ opacity: 0, y: 12 }}
              animate={{
                opacity: isEliminated ? 0.35 : 1,
                scale: isFound ? 1.07 : isMid ? 1.03 : isEliminated ? 0.93 : 1,
                y: 0,
              }}
              transition={{
                duration: 0.3,
                delay: currentStep ? 0 : idx * 0.03,
              }}
              className={`relative border p-2.5 text-center transition-colors ${
                currentStep && hasStartedVisual
                  ? "cursor-default"
                  : "cursor-pointer hover:border-[#F5FF00]/70"
              } ${
                isFound
                  ? "border-[#F5FF00] bg-[#F5FF00]/20 glow-yellow-sm"
                  : isMid
                    ? "border-[#F5FF00] bg-[#F5FF00]/10 glow-yellow-sm"
                    : inActiveRegion
                      ? "border-[#F5FF00]/35 bg-[#F5FF00]/[0.03]"
                      : isLow || isHigh
                        ? "border-[#FF6B2C]/70 bg-[#FF6B2C]/10"
                        : isEliminated
                          ? "border-white/5 bg-[#050505]"
                          : "border-white/20 bg-[#050505]"
              }`}
            >
              {/* Target Found Celebratory Ring */}
              {isFound && (
                <motion.span
                  aria-hidden="true"
                  initial={{ opacity: 0.85, scale: 0.92 }}
                  animate={{ opacity: 0, scale: 1.25 }}
                  transition={{ duration: 1.1, repeat: Infinity }}
                  className="pointer-events-none absolute inset-0 border border-[#F5FF00]"
                />
              )}

              <div className="font-mono text-[10px] text-zinc-400">[{idx}]</div>
              <div
                className={`font-mono text-base sm:text-lg font-bold tabular-nums mt-0.5 ${
                  isEliminated
                    ? "line-through text-zinc-400"
                    : isMid
                      ? "text-[#F5FF00]"
                      : "text-white"
                }`}
              >
                {value}
              </div>

              {/* Gliding Shared-Layout Pointer Badges */}
              <div className="mt-1.5 min-h-[18px] flex items-center justify-center gap-1 font-mono text-[9px] font-bold tracking-wider">
                {isLow && (
                  <motion.span
                    layoutId="sim-low-ptr"
                    transition={{ type: "spring", stiffness: 360, damping: 28 }}
                    className="text-[#FF6B2C]"
                  >
                    LOW
                  </motion.span>
                )}
                {isMid && (
                  <motion.span
                    layoutId="sim-mid-ptr"
                    transition={{ type: "spring", stiffness: 360, damping: 28 }}
                    className="text-[#F5FF00]"
                  >
                    MID
                  </motion.span>
                )}
                {isHigh && (
                  <motion.span
                    layoutId="sim-high-ptr"
                    transition={{ type: "spring", stiffness: 360, damping: 28 }}
                    className="text-[#FF6B2C]"
                  >
                    HIGH
                  </motion.span>
                )}
                {!isLow && !isMid && !isHigh && (
                  <span className={isEliminated ? "text-zinc-400" : "text-transparent select-none"}>
                    {isEliminated ? "OUT" : "-"}
                  </span>
                )}
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Step Details & Animated Progress */}
      {currentStep && (
        <motion.div
          key={currentStep.stepNumber}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24 }}
          aria-live="polite"
          className="border border-white/15 bg-[#050505] p-4 space-y-2.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
            <span className="inline-flex items-center gap-1.5 text-[#F5FF00] font-semibold">
              {currentStep.found && <CheckCircle2 className="w-3.5 h-3.5" />}
              ITERATION {currentStep.stepNumber} OF {REFERENCE_SIMULATION_STEPS.length}
              {currentStep.found ? " — TARGET FOUND" : ""}
            </span>
            <span className="text-zinc-300 tabular-nums">
              LOW={currentStep.low} · HIGH={currentStep.high} · MID={currentStep.mid} (VAL={currentStep.midValue}) · INSPECTED={currentStep.inspectedCount}
            </span>
          </div>

          <div className="text-xs sm:text-sm text-zinc-200 space-y-1">
            <p>
              <span className="font-mono text-zinc-400">COMPARE:</span>{" "}
              {currentStep.comparison}
            </p>
            <p>
              <span className="font-mono text-zinc-400">BOUNDARY:</span>{" "}
              {currentStep.action}
            </p>
          </div>

          <div className="h-[3px] w-full bg-white/10 overflow-hidden">
            <motion.div
              className="h-full w-full bg-[#F5FF00] origin-left"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: progressScale }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            />
          </div>
        </motion.div>
      )}
    </div>
  );
};
