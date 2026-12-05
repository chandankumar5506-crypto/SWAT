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

export const REFERENCE_SIMULATION_STEPS: SimulationStep[] = [
  {
    stepNumber: 1,
    title: "Iteration 1 — Inspect Initial Middle",
    low: 0,
    high: 8,
    mid: 4,
    midValue: 23,
    comparison: "23 < 31 (middle value is smaller than target)",
    action: "Eliminate left half including mid; update low = 5",
    nextLow: 5,
    nextHigh: 8,
    found: false,
    inspectedCount: 1,
  },
  {
    stepNumber: 2,
    title: "Iteration 2 — Narrow Right Subarray",
    low: 5,
    high: 8,
    mid: 6,
    midValue: 38,
    comparison: "38 > 31 (middle value is greater than target)",
    action: "Eliminate right half including mid; update high = 5",
    nextLow: 5,
    nextHigh: 5,
    found: false,
    inspectedCount: 2,
  },
  {
    stepNumber: 3,
    title: "Iteration 3 — Target Located",
    low: 5,
    high: 5,
    mid: 5,
    midValue: 31,
    comparison: "31 === 31 (middle value matches target)",
    action: "Target found at index 5 after 3 middle inspections",
    nextLow: 5,
    nextHigh: 5,
    found: true,
    inspectedCount: 3,
  },
];

export const CONCEPT_EXAMPLE_STEPS: SimulationStep[] = [
  {
    stepNumber: 1,
    title: "Iteration 1",
    low: 0,
    high: 6,
    mid: 3,
    midValue: 22,
    comparison: "22 < 29",
    action: "Update low = 3 + 1 = 4",
    nextLow: 4,
    nextHigh: 6,
    found: false,
    inspectedCount: 1,
  },
  {
    stepNumber: 2,
    title: "Iteration 2",
    low: 4,
    high: 6,
    mid: 5,
    midValue: 35,
    comparison: "35 > 29",
    action: "Update high = 5 - 1 = 4",
    nextLow: 4,
    nextHigh: 4,
    found: false,
    inspectedCount: 2,
  },
  {
    stepNumber: 3,
    title: "Iteration 3",
    low: 4,
    high: 4,
    mid: 4,
    midValue: 29,
    comparison: "29 === 29",
    action: "Found at index 4 (3 inspections)",
    nextLow: 4,
    nextHigh: 4,
    found: true,
    inspectedCount: 3,
  },
];

export const WORKED_REFERENCE_SOLUTION = `Worked Binary Search Trace for Target 31 in [3, 8, 12, 17, 23, 31, 38, 42, 56]:

1. Initial bounds: low = 0, high = 8 (9 elements, indices 0 through 8).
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
