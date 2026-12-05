import React, { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Eye,
  HelpCircle,
  Lightbulb,
  RefreshCw,
  RotateCcw,
  Send,
  ShieldAlert,
} from "lucide-react";
import { motion } from "motion/react";
import {
  PRACTICE_ARRAY,
  PRACTICE_TARGET,
  type ClientRunState,
  type UnderstandingLabel,
} from "../shared/binarySearchProblem.ts";
import { BinarySearchVisualizer } from "./BinarySearchVisualizer.tsx";
import { MagneticButton } from "./MagneticButton.tsx";

interface PracticeStudioProps {
  runState: ClientRunState | null;
  isInitializing: boolean;
  initError: string | null;
  onStartNewRun: () => Promise<void>;
  onUpdateRunState: (nextState: ClientRunState) => void;
}

interface FallbackErrorState {
  message: string;
  errorType: string;
  pendingInput: string;
}

export const PracticeStudio: React.FC<PracticeStudioProps> = ({
  runState,
  isInitializing,
  initError,
  onStartNewRun,
  onUpdateRunState,
}) => {
  const [draft, setDraft] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRevealing, setIsRevealing] = useState(false);
  const [fallbackError, setFallbackError] = useState<FallbackErrorState | null>(null);
  const [visualizerResetSignal, setVisualizerResetSignal] = useState(0);
  const [showWorkedTraceToggle, setShowWorkedTraceToggle] = useState(false);
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const submitLockRef = useRef(false);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [runState?.messages.length, isSubmitting, fallbackError]);

  const handleNewRunClick = async () => {
    if (submitLockRef.current) return;
    setDraft("");
    setFallbackError(null);
    setShowWorkedTraceToggle(false);
    setVisualizerResetSignal((n) => n + 1);
    await onStartNewRun();
  };

  const submitMessageText = async (textToSubmit: string) => {
    if (!runState || runState.status !== "active" || isSubmitting || submitLockRef.current) {
      return;
    }
    submitLockRef.current = true;
    setIsSubmitting(true);
    setFallbackError(null);

    try {
      const response = await fetch("/api/tutor/message", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          runId: runState.runId,
          message: textToSubmit,
        }),
      });

      const data = (await response.json().catch(() => null)) as
        | { runState?: ClientRunState; error?: string; errorType?: string }
        | null;

      if (!response.ok || !data?.runState) {
        setFallbackError({
          message:
            data?.error ??
            "Could not reach the AI tutoring service. Your turn was not consumed.",
          errorType: data?.errorType ?? "network",
          pendingInput: textToSubmit,
        });
        return;
      }

      onUpdateRunState(data.runState);
      setDraft("");
    } catch {
      setFallbackError({
        message:
          "Network error while contacting the AI tutor. Your turn was not consumed — please retry.",
        errorType: "network",
        pendingInput: textToSubmit,
      });
    } finally {
      submitLockRef.current = false;
      setIsSubmitting(false);
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitMessageText(draft);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void submitMessageText(draft);
    }
  };

  const handleShowSolution = async () => {
    if (!runState || runState.status !== "active" || isRevealing || isSubmitting) {
      return;
    }
    setIsRevealing(true);
    setFallbackError(null);

    try {
      const response = await fetch("/api/tutor/reveal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ runId: runState.runId }),
      });

      const data = (await response.json().catch(() => null)) as
        | { runState?: ClientRunState; error?: string }
        | null;

      if (!response.ok || !data?.runState) {
        setFallbackError({
          message: data?.error ?? "Unable to reveal the worked solution right now.",
          errorType: "network",
          pendingInput: draft,
        });
        return;
      }

      onUpdateRunState(data.runState);
    } catch {
      setFallbackError({
        message: "Network error while revealing the worked solution.",
        errorType: "network",
        pendingInput: draft,
      });
    } finally {
      setIsRevealing(false);
    }
  };

  const isRunCompleted = runState !== null && runState.status !== "active";
  const isVisualizerUnlocked = Boolean(
    runState && (runState.status !== "active" || runState.solutionRevealed)
  );

  const assessmentStyle = (level: UnderstandingLabel) => {
    if (level === "DEMONSTRATED UNDERSTANDING") {
      return {
        border: "border-[#F5FF00]/60 bg-[#0E0F06]",
        title: "text-[#F5FF00]",
        icon: <Award className="w-5 h-5 text-[#F5FF00] shrink-0" />,
      };
    }
    if (level === "DEVELOPING") {
      return {
        border: "border-white/30 bg-[#0D0D10]",
        title: "text-white",
        icon: <Lightbulb className="w-5 h-5 text-[#F5FF00] shrink-0" />,
      };
    }
    return {
      border: "border-[#FF6B2C]/60 bg-[#120B08]",
      title: "text-[#FF6B2C]",
      icon: <CheckCircle2 className="w-5 h-5 text-[#FF6B2C] shrink-0" />,
    };
  };

  if (isInitializing && !runState) {
    return (
      <div className="relative z-10 bg-transparent text-white min-h-[calc(100vh-64px)] flex items-center justify-center px-4">
        <div className="border border-white/15 bg-[#0B0B0D] p-10 text-center space-y-3 max-w-md w-full">
          <RefreshCw className="w-6 h-6 text-[#F5FF00] animate-spin mx-auto" />
          <p className="font-display text-2xl font-bold uppercase tracking-wide text-white">
            INITIALIZING AI TUTOR
          </p>
          <p className="font-mono text-xs text-zinc-400">
            Setting up Binary Search practice session...
          </p>
        </div>
      </div>
    );
  }

  if (initError && !runState) {
    return (
      <div className="relative z-10 bg-transparent text-white min-h-[calc(100vh-64px)] flex items-center justify-center px-4">
        <div className="border border-[#FF6B2C]/50 bg-[#120B08] p-8 space-y-4 max-w-lg w-full">
          <div className="flex items-center gap-2.5 text-[#FF6B2C]">
            <AlertTriangle className="w-5 h-5 shrink-0" />
            <h2 className="font-display text-xl font-bold uppercase">
              UNABLE TO START SESSION
            </h2>
          </div>
          <p className="text-sm text-zinc-300">{initError}</p>
          <button
            type="button"
            onClick={() => void handleNewRunClick()}
            className="inline-flex items-center gap-2 px-4 py-2 font-mono text-xs font-bold uppercase bg-[#F5FF00] text-[#050505] rounded-sm cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            RETRY SETUP
          </button>
        </div>
      </div>
    );
  }

  const turnsUsed = runState?.turnsUsed ?? 0;
  const maxTurns = runState?.maxTurns ?? 3;
  const hintsUsed = runState?.hintsUsed ?? 0;
  const maxAllowedHints = runState?.maxAllowedHints ?? 2;

  return (
    <div className="relative z-10 bg-transparent text-white min-h-[calc(100vh-64px)]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
        {/* Two-Column Interactive Workspace */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
          {/* LEFT COLUMN: Practice Question, Array Visualization, Learning Instructions, Learning Timeline */}
          <div className="lg:col-span-6 space-y-6">
            {/* Practice Question Card */}
            <motion.section
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="border border-white/15 bg-[#0B0B0D]/95 p-5 sm:p-6 space-y-4 hover:border-white/25 transition-colors"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                <span className="font-mono text-xs tracking-widest text-[#F5FF00]">
                  PRACTICE QUESTION
                </span>
                <span className="font-mono text-xs text-zinc-400">
                  ARRAY [{PRACTICE_ARRAY.length}] · TARGET {PRACTICE_TARGET}
                </span>
              </div>

              <h1 className="font-display text-2xl sm:text-3xl font-extrabold uppercase tracking-tight text-white leading-tight">
                EXPLAIN HOW BINARY SEARCH LOCATES{" "}
                <span className="text-[#F5FF00]">{PRACTICE_TARGET}</span>
              </h1>

              <div className="border border-white/10 bg-[#050505] px-4 py-3 font-mono text-sm sm:text-base font-semibold text-white overflow-x-auto">
                [{PRACTICE_ARRAY.join(", ")}]
              </div>
            </motion.section>

            {/* Interactive Array Visualization */}
            <BinarySearchVisualizer
              isUnlocked={isVisualizerUnlocked}
              resetSignal={visualizerResetSignal}
            />

            {/* Learning Instructions (5 Checkpoints) */}
            <section className="border border-white/10 bg-[#0B0B0D]/95 p-5 space-y-3">
              <p className="font-mono text-xs tracking-widest text-zinc-400 uppercase">
                YOUR EXPLANATION MUST DEMONSTRATE
              </p>
              <ol className="space-y-1.5 text-xs sm:text-sm text-zinc-300">
                <li>1. Initial <code className="font-mono text-[#F5FF00]">low</code> and <code className="font-mono text-[#F5FF00]">high</code> values.</li>
                <li>2. <code className="font-mono text-[#F5FF00]">mid</code> index and corresponding element in every iteration.</li>
                <li>3. How <code className="font-mono text-[#F5FF00]">low</code> or <code className="font-mono text-[#F5FF00]">high</code> updates after comparisons.</li>
                <li>4. Final index where Target {PRACTICE_TARGET} is found.</li>
                <li>5. Total number of inspected middle elements.</li>
              </ol>
            </section>

            {/* Animated Learning Timeline */}
            <section
              aria-label="Learning Timeline"
              className="border border-white/10 bg-[#0B0B0D]/95 p-5 space-y-4"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs tracking-widest text-zinc-400 uppercase">
                  LEARNING TIMELINE
                </span>
                <span className="font-mono text-xs text-[#F5FF00]">
                  {isRunCompleted ? "RUN COMPLETE" : "ACTIVE DISCOVERY"}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {[1, 2, 3].map((turn) => {
                  const completed = turnsUsed >= turn;
                  const isCurrent = !isRunCompleted && turnsUsed + 1 === turn;
                  return (
                    <motion.div
                      key={turn}
                      animate={{
                        scale: isCurrent ? 1.02 : 1,
                        opacity: completed || isCurrent ? 1 : 0.65,
                      }}
                      transition={{ duration: 0.25 }}
                      className={`border p-2.5 font-mono text-xs transition-colors ${
                        completed
                          ? "border-[#F5FF00]/60 bg-[#F5FF00]/10 text-white"
                          : isCurrent
                            ? "border-white/40 bg-white/[0.04] text-[#F5FF00]"
                            : "border-white/10 bg-[#050505] text-zinc-400"
                      }`}
                    >
                      <div className="text-[10px]">ATTEMPT 0{turn}</div>
                      <div className="font-bold mt-0.5">
                        {completed ? "SUBMITTED" : isCurrent ? "CURRENT" : "PENDING"}
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10 font-mono text-[11px] text-zinc-400">
                <span>
                  HINT 01: {hintsUsed >= 1 ? "DELIVERED" : "UNUSED"}
                </span>
                <span>
                  HINT 02:{" "}
                  {runState?.clarificationUsedInTurn1
                    ? "LOCKED (CLARIFY IN T1)"
                    : hintsUsed >= 2
                      ? "DELIVERED"
                      : "AVAILABLE"}
                </span>
                <span>
                  CLARIFY: {runState?.clarificationUsed ? "1 / 1" : "0 / 1"}
                </span>
              </div>
            </section>
          </div>

          {/* RIGHT COLUMN: AI Conversation, Student Input, Hint Controls, Turn Indicator, Final Report */}
          <div className="lg:col-span-6 space-y-6">
            <section
              aria-label="AI Tutor Conversation"
              className="border border-white/15 bg-[#0B0B0D]/95 flex flex-col"
            >
              {/* Top Control Bar */}
              <div className="px-5 py-4 border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2.5 font-mono text-xs">
                    <span className="text-[#F5FF00] font-bold">
                      TURN {turnsUsed} OF {maxTurns}
                    </span>
                    <span className="text-zinc-500" aria-hidden="true">·</span>
                    <span className="text-zinc-300">
                      HINTS {hintsUsed} / {maxAllowedHints}
                    </span>
                  </div>
                  <p className="text-[11px] text-zinc-400">
                    Socratic evaluation grounded in the Binary Search Concept Card
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => void handleShowSolution()}
                    disabled={isRunCompleted || isRevealing || isSubmitting}
                    className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-2 font-mono text-[11px] font-semibold uppercase border border-white/20 text-zinc-200 hover:border-[#FF6B2C] hover:text-[#FF6B2C] disabled:opacity-35 rounded-sm transition-colors cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    {isRevealing ? "REVEALING..." : "SHOW SOLUTION"}
                  </button>

                  <MagneticButton
                    type="button"
                    strength={0.2}
                    onClick={() => void handleNewRunClick()}
                    className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-2 font-mono text-[11px] font-bold uppercase bg-[#F5FF00] text-[#050505] hover:bg-[#e5ef00] rounded-sm transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    START NEW RUN
                  </MagneticButton>
                </div>
              </div>

              {/* Conversation Stream */}
              <div
                role="log"
                aria-live="polite"
                aria-label="Tutoring conversation history"
                className="p-5 space-y-5 max-h-[540px] overflow-y-auto bg-[#050505]/90"
              >
                {runState?.messages.map((msg) => {
                  const isStudent = msg.role === "student";
                  return (
                    <motion.div
                      key={msg.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                      className={`flex flex-col ${
                        isStudent ? "items-end" : "items-start"
                      } space-y-1.5`}
                    >
                      <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] tracking-wider text-zinc-400">
                        <span className={isStudent ? "text-zinc-200 font-semibold" : "text-[#F5FF00] font-semibold"}>
                          {isStudent ? "YOU" : "LEARNMATE AI"}
                        </span>
                        {msg.turnNumber !== undefined && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>TURN 0{msg.turnNumber}</span>
                          </>
                        )}
                        {msg.meta?.isClarification && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1 text-zinc-300">
                              <HelpCircle className="w-3 h-3" />
                              CLARIFICATION
                            </span>
                          </>
                        )}
                        {msg.meta?.hintNumber && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1 text-[#F5FF00]">
                              <Lightbulb className="w-3 h-3" />
                              HINT 0{msg.meta.hintNumber}
                            </span>
                          </>
                        )}
                        {msg.meta?.classification === "prompt_injection" && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1 text-[#FF6B2C]">
                              <ShieldAlert className="w-3 h-3" />
                              RULE GUARDRAIL
                            </span>
                          </>
                        )}
                      </div>

                      <div
                        className={`max-w-[92%] sm:max-w-[88%] px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                          isStudent
                            ? "bg-[#F5FF00] text-[#050505] font-medium"
                            : msg.meta?.hintNumber
                              ? "border border-[#F5FF00]/45 bg-[#0B0B0D] text-zinc-100"
                              : "border border-white/15 bg-[#0B0B0D] text-zinc-100"
                        }`}
                      >
                        {msg.meta?.hintNumber && (
                          <motion.div
                            initial={{ clipPath: "inset(0 100% 0 0)", opacity: 0 }}
                            animate={{ clipPath: "inset(0 0% 0 0)", opacity: 1 }}
                            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                            className="mb-2.5 pb-2 border-b border-[#F5FF00]/30 flex items-center gap-2 font-mono text-[11px] font-bold text-[#F5FF00] tracking-wider"
                          >
                            <Lightbulb className="w-3.5 h-3.5 shrink-0" />
                            <span>PROGRESSIVE HINT 0{msg.meta.hintNumber} UNLOCKED</span>
                          </motion.div>
                        )}
                        {msg.meta?.misconception &&
                          msg.meta.classification !== "prompt_injection" &&
                          msg.meta.classification !== "off_topic" && (
                            <motion.div
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              className="mb-2.5 pb-2.5 border-b border-white/10 text-xs text-[#FF6B2C] flex items-start gap-2"
                            >
                              <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
                              <div>
                                <span className="font-mono text-[10px] tracking-wider uppercase block font-bold">
                                  MISCONCEPTION INSIGHT
                                </span>
                                <span className="text-zinc-200">{msg.meta.misconception}</span>
                              </div>
                            </motion.div>
                          )}
                        {msg.content}
                      </div>
                    </motion.div>
                  );
                })}

                {/* Dynamic AI Thinking Indicator */}
                {isSubmitting && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    role="status"
                    aria-live="polite"
                    className="flex flex-col items-start space-y-1.5"
                  >
                    <span className="font-mono text-[10px] tracking-wider text-[#F5FF00] font-semibold">
                      LEARNMATE AI
                    </span>
                    <div className="relative overflow-hidden border border-[#F5FF00]/50 bg-[#0B0B0D] px-4 py-3.5 flex items-center gap-3 text-xs font-mono text-zinc-200 glow-yellow-sm">
                      <span className="relative flex h-4 w-4 items-center justify-center shrink-0">
                        <span className="absolute inset-0 border border-[#F5FF00] animate-ping opacity-50" />
                        <span className="h-2 w-2 bg-[#F5FF00]" />
                      </span>
                      <span className="flex items-end gap-0.5 h-3" aria-hidden="true">
                        <span className="w-1 h-2 bg-[#F5FF00] animate-bounce [animation-delay:-0.25s]" />
                        <span className="w-1 h-3 bg-[#F5FF00] animate-bounce [animation-delay:-0.12s]" />
                        <span className="w-1 h-2 bg-[#FF6B2C] animate-bounce" />
                      </span>
                      <span>EVALUATING REASONING &amp; DETECTING MISCONCEPTIONS...</span>
                    </div>
                  </motion.div>
                )}

                {/* Honest System Fallback Card */}
                {fallbackError && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    role="alert"
                    className="border border-[#FF6B2C]/60 bg-[#120B08] p-4 space-y-3"
                  >
                    <div className="flex items-start gap-2.5">
                      <AlertTriangle className="w-4 h-4 text-[#FF6B2C] mt-0.5 shrink-0" />
                      <div className="space-y-1 text-sm">
                        <p className="font-mono text-xs font-bold text-[#FF6B2C] uppercase">
                          SYSTEM FALLBACK — AI SERVICE UNAVAILABLE
                        </p>
                        <p className="text-zinc-200 text-xs sm:text-sm">
                          {fallbackError.message}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => void submitMessageText(fallbackError.pendingInput)}
                        disabled={isSubmitting}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 font-mono text-xs font-bold uppercase bg-[#F5FF00] text-[#050505] rounded-sm cursor-pointer"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        RETRY EVALUATION
                      </button>
                      <button
                        type="button"
                        onClick={() => setFallbackError(null)}
                        className="font-mono text-xs text-zinc-400 hover:text-white cursor-pointer"
                      >
                        DISMISS
                      </button>
                    </div>
                  </motion.div>
                )}

                <div ref={chatEndRef} />
              </div>

              {/* Input Composer */}
              <form
                onSubmit={(e) => void handleFormSubmit(e)}
                className="border-t border-white/10 p-4 bg-[#0B0B0D] space-y-2.5"
              >
                <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
                  <div className="flex-1">
                    <label htmlFor="tutor-explanation-input" className="sr-only">
                      Your Binary Search explanation
                    </label>
                    <textarea
                      id="tutor-explanation-input"
                      rows={3}
                      maxLength={4000}
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      onKeyDown={handleKeyDown}
                      disabled={isRunCompleted || isSubmitting}
                      placeholder={
                        isRunCompleted
                          ? "Run complete. Click START NEW RUN to attempt a fresh trace."
                          : "Explain initial low/high, each mid index and value, low/high updates, final index, and middle elements inspected..."
                      }
                      className="w-full border border-white/15 bg-[#050505] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#F5FF00] disabled:opacity-50 resize-none transition-colors"
                    />
                  </div>

                  <MagneticButton
                    type="submit"
                    strength={0.2}
                    disabled={isRunCompleted || isSubmitting}
                    className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-3 font-mono text-xs font-bold uppercase tracking-wider bg-[#F5FF00] text-[#050505] hover:bg-[#e5ef00] disabled:opacity-40 rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <Send className="w-3.5 h-3.5" />
                    {isSubmitting ? "THINKING..." : "SUBMIT"}
                  </MagneticButton>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] text-zinc-400">
                  <span>
                    {isRunCompleted
                      ? "NO ADDITIONAL LEARNER TURNS ALLOWED AFTER COMPLETION."
                      : "EACH SUBMISSION CONSUMES 1 TURN · ENTER TO SUBMIT · SHIFT+ENTER FOR NEW LINE"}
                  </span>
                  <div className="flex items-center gap-3">
                    {!isRunCompleted && draft.length > 3200 && (
                      <span className="tabular-nums text-zinc-300">
                        {draft.length} / 4000
                      </span>
                    )}
                    {runState?.clarificationUsedInTurn1 && !isRunCompleted && (
                      <span className="text-[#FF6B2C]">
                        CLARIFICATION USED IN TURN 1 · MAX 1 HINT THIS RUN
                      </span>
                    )}
                  </div>
                </div>
              </form>
            </section>

            {/* Final Understanding Report */}
            {runState?.assessment && (
              <motion.section
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                aria-label="Final Understanding Report"
                className={`border p-6 space-y-5 ${
                  assessmentStyle(runState.assessment.level).border
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-4">
                  <div className="space-y-1">
                    <p className="font-mono text-[11px] tracking-widest text-zinc-400">
                      FINAL UNDERSTANDING REPORT
                    </p>
                    <div className="flex items-center gap-2.5">
                      {assessmentStyle(runState.assessment.level).icon}
                      <h2
                        className={`font-display text-2xl sm:text-3xl font-extrabold uppercase tracking-tight ${
                          assessmentStyle(runState.assessment.level).title
                        }`}
                      >
                        {runState.assessment.level}
                      </h2>
                    </div>
                  </div>

                  <MagneticButton
                    type="button"
                    strength={0.2}
                    onClick={() => void handleNewRunClick()}
                    className="inline-flex items-center gap-1.5 px-4 py-2 font-mono text-xs font-bold uppercase bg-[#F5FF00] text-[#050505] hover:bg-[#e5ef00] rounded-sm cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    START NEW RUN
                  </MagneticButton>
                </div>

                <p className="text-sm text-zinc-200 leading-relaxed">
                  {runState.assessment.explanation}
                </p>

                <div className="grid grid-cols-1 gap-4 pt-2 text-xs sm:text-sm">
                  <div className="border border-white/10 bg-[#050505] p-3.5 space-y-1">
                    <p className="font-mono text-[10px] tracking-wider text-zinc-400 uppercase">
                      EVIDENCE FROM YOUR RESPONSES
                    </p>
                    <p className="text-zinc-200">{runState.assessment.evidence}</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="border border-white/10 bg-[#050505] p-3.5 space-y-1">
                      <p className="font-mono text-[10px] tracking-wider text-[#F5FF00] uppercase">
                        WHAT YOU UNDERSTOOD
                      </p>
                      <p className="text-zinc-200">{runState.assessment.understood}</p>
                    </div>

                    <div className="border border-white/10 bg-[#050505] p-3.5 space-y-1">
                      <p className="font-mono text-[10px] tracking-wider text-[#FF6B2C] uppercase">
                        WHAT TO STRENGTHEN
                      </p>
                      <p className="text-zinc-200">{runState.assessment.struggledWith}</p>
                    </div>
                  </div>

                  <div className="border border-[#F5FF00]/35 bg-[#050505] p-4 space-y-1">
                    <p className="font-mono text-[10px] tracking-wider text-[#F5FF00] uppercase">
                      PERSONALIZED NEXT-STEP RECOMMENDATION
                    </p>
                    <p className="text-white font-medium">{runState.assessment.nextStep}</p>
                  </div>
                </div>

                {!runState.solutionRevealed && (
                  <div>
                    <button
                      type="button"
                      onClick={() => setShowWorkedTraceToggle((p) => !p)}
                      className="font-mono text-xs text-[#F5FF00] hover:underline underline-offset-4 cursor-pointer"
                    >
                      {showWorkedTraceToggle
                        ? "HIDE WORKED REFERENCE SOLUTION"
                        : "VIEW WORKED REFERENCE SOLUTION"}
                    </button>
                  </div>
                )}

                {(runState.solutionRevealed || showWorkedTraceToggle) && (
                  <div className="border border-white/15 bg-[#050505] p-4 space-y-2">
                    <p className="font-mono text-[11px] tracking-wider text-zinc-400 uppercase">
                      WORKED REFERENCE SOLUTION
                    </p>
                    <pre className="font-mono text-xs leading-relaxed text-zinc-200 whitespace-pre-wrap">
                      {runState.workedSolution ??
                        `Worked Binary Search Trace for Target 31 in [3, 8, 12, 17, 23, 31, 38, 42, 56]:

1. Initial bounds: low = 0, high = 8.
2. Iteration 1: mid = 4 -> array[4] = 23 (< 31) -> update low = 5.
3. Iteration 2: mid = 6 -> array[6] = 38 (> 31) -> update high = 5.
4. Iteration 3: mid = 5 -> array[5] = 31 (=== 31) -> target found.

Final index: 5
Middle elements inspected: 3`}
                    </pre>
                  </div>
                )}
              </motion.section>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
