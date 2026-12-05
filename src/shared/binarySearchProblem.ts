export const PRACTICE_ARRAY = [3, 8, 12, 17, 23, 31, 38, 42, 56] as const;
export const PRACTICE_TARGET = 31 as const;

export const CONCEPT_EXAMPLE_ARRAY = [4, 10, 15, 22, 29, 35, 41] as const;
export const CONCEPT_EXAMPLE_TARGET = 29 as const;

export type UnderstandingLabel =
  | "DEMONSTRATED UNDERSTANDING"
  | "DEVELOPING"
  | "GETTING STARTED";

export type RunStatus =
  | "active"
  | "completed_correct"
  | "completed_turn_limit"
  | "completed_solution_revealed";

export interface SimulationStep {
  stepNumber: number;
  title: string;
  low: number;
  high: number;
  mid: number;
  midValue: number;
  comparison: string;
  action: string;
  nextLow: number;
  nextHigh: number;
  found: boolean;
  inspectedCount: number;
}

/**
 * Computes the zero-based integer midpoint for [low, high] without overflow.
 */
export function computeMid(low: number, high: number): number {
  return low + Math.floor((high - low) / 2);
}

/**
 * Executes a single Binary Search comparison step on a sorted numeric array.
 */
export function stepBinarySearch(
  arr: readonly number[],
  target: number,
  low: number,
  high: number,
  stepNumber: number
): SimulationStep {
  const mid = computeMid(low, high);
  const midValue = arr[mid];

  if (midValue === target) {
    return {
      stepNumber,
      title: `Iteration ${stepNumber} — Target Located`,
      low,
      high,
      mid,
      midValue,
      comparison: `${midValue} === ${target} (middle value matches target)`,
      action: `Target found at index ${mid} after ${stepNumber} middle inspection${stepNumber === 1 ? "" : "s"}`,
      nextLow: mid,
      nextHigh: mid,
      found: true,
      inspectedCount: stepNumber,
    };
  }

  if (midValue < target) {
    const nextLow = mid + 1;
    return {
      stepNumber,
      title:
        stepNumber === 1
          ? "Iteration 1 — Inspect Initial Middle"
          : `Iteration ${stepNumber} — Narrow Right Subarray`,
      low,
      high,
      mid,
      midValue,
      comparison: `${midValue} < ${target} (middle value is smaller than target)`,
      action: `Eliminate left half including mid; update low = ${nextLow}`,
      nextLow,
      nextHigh: high,
      found: false,
      inspectedCount: stepNumber,
    };
  }

  const nextHigh = mid - 1;
  return {
    stepNumber,
    title: `Iteration ${stepNumber} — Narrow Left Subarray`,
    low,
    high,
    mid,
    midValue,
    comparison: `${midValue} > ${target} (middle value is greater than target)`,
    action: `Eliminate right half including mid; update high = ${nextHigh}`,
    nextLow: low,
    nextHigh,
    found: false,
    inspectedCount: stepNumber,
  };
}

/**
 * Computes the complete canonical iterative Binary Search trace for a sorted array.
 */
export function runBinarySearchTrace(
  arr: readonly number[],
  target: number
): { steps: SimulationStep[]; foundIndex: number; inspectedCount: number } {
  const steps: SimulationStep[] = [];
  let low = 0;
  let high = arr.length - 1;
  let stepNumber = 1;

  while (low <= high) {
    const step = stepBinarySearch(arr, target, low, high, stepNumber);
    steps.push(step);
    if (step.found) {
      return {
        steps,
        foundIndex: step.mid,
        inspectedCount: steps.length,
      };
    }
    low = step.nextLow;
    high = step.nextHigh;
    stepNumber += 1;
  }

  return {
    steps,
    foundIndex: -1,
    inspectedCount: steps.length,
  };
}

export const REFERENCE_SIMULATION_STEPS: SimulationStep[] = runBinarySearchTrace(
  PRACTICE_ARRAY,
  PRACTICE_TARGET
).steps;

export const CONCEPT_EXAMPLE_STEPS: SimulationStep[] = runBinarySearchTrace(
  CONCEPT_EXAMPLE_ARRAY,
  CONCEPT_EXAMPLE_TARGET
).steps.map((step) => ({
  ...step,
  title: `Iteration ${step.stepNumber}`,
  comparison: step.comparison.split(" (")[0],
  action:
    step.found
      ? `Found at index ${step.mid} (${step.inspectedCount} inspections)`
      : step.midValue < CONCEPT_EXAMPLE_TARGET
        ? `Update low = ${step.mid} + 1 = ${step.nextLow}`
        : `Update high = ${step.mid} - 1 = ${step.nextHigh}`,
}));

export const WORKED_REFERENCE_SOLUTION = `Worked Binary Search Trace for Target 31 in [3, 8, 12, 17, 23, 31, 38, 42, 56]:

1. Initial bounds: low = 0, high = 8 (9 elements, zero-based indices 0 through 8).
2. Iteration 1: mid = floor((0 + 8) / 2) = 4 -> array[4] = 23. Since 23 < 31, discard indices 0..4 and update low = 5 (high remains 8).
3. Iteration 2: mid = floor((5 + 8) / 2) = 6 -> array[6] = 38. Since 38 > 31, discard indices 6..8 and update high = 5 (low remains 5).
4. Iteration 3: mid = floor((5 + 5) / 2) = 5 -> array[5] = 31. Since 31 === 31, target is found.

Final index: 5
Middle elements inspected: 3 (values 23, 38, and 31 at indices 4, 6, and 5).`;

export interface TutorMessageMeta {
  classification?:
    | "correct"
    | "partial"
    | "incorrect"
    | "off_topic"
    | "prompt_injection"
    | "empty"
    | "solution_reveal";
  understanding?: "complete" | "partial" | "misconception" | "off_topic" | "injection";
  misconception?: string | null;
  hintNumber?: 1 | 2 | null;
  isClarification?: boolean;
  isFallback?: boolean;
  errorType?: string;
  nextAction?: string;
}

export interface TutorMessage {
  id: string;
  role: "student" | "tutor" | "system_fallback";
  content: string;
  turnNumber?: number;
  timestamp: string;
  meta?: TutorMessageMeta;
}

export interface AssessmentReport {
  level: UnderstandingLabel;
  explanation: string;
  evidence: string;
  understood: string;
  struggledWith: string;
  nextStep: string;
}

export interface ClientRunState {
  runId: string;
  turnsUsed: number;
  maxTurns: number;
  hintsUsed: number;
  maxHints: number;
  maxAllowedHints: number;
  clarificationUsed: boolean;
  clarificationUsedInTurn1: boolean;
  status: RunStatus;
  solutionRevealed: boolean;
  workedSolution: string | null;
  assessment: AssessmentReport | null;
  messages: TutorMessage[];
}
