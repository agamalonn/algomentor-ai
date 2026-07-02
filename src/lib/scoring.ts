import { clamp } from "@/lib/utils";
import type { Submission } from "@/lib/types";

/**
 * Deterministic final-score computation.
 *
 * The AI provides sub-scores; the app owns the formula so scores are
 * consistent and explainable:
 *   base    = 45% correctness + 25% complexity + 30% communication
 *             (from the LAST submission; falls back to the AI's holistic
 *             suggestedScore when the candidate never analyzed code)
 *   penalty = 4 points per hint beyond the first free one
 *             + 30 points if the full solution was revealed
 */
export function computeFinalScore(opts: {
  lastSubmission: Pick<Submission, "correctness_score" | "complexity_score" | "communication_score"> | null;
  suggestedScore: number;
  hintsUsed: number;
  solutionRevealed: boolean;
}): number {
  const { lastSubmission, suggestedScore, hintsUsed, solutionRevealed } = opts;

  const base = lastSubmission
    ? 0.45 * (lastSubmission.correctness_score ?? 0) +
      0.25 * (lastSubmission.complexity_score ?? 0) +
      0.3 * (lastSubmission.communication_score ?? 0)
    : suggestedScore;

  const hintPenalty = 4 * Math.max(0, hintsUsed - 1);
  const solutionPenalty = solutionRevealed ? 30 : 0;

  return clamp(Math.round(base - hintPenalty - solutionPenalty), 0, 100);
}

/**
 * Exponential-moving-average mastery update per topic.
 * New attempts weigh 35% against accumulated history.
 */
export function updatedMastery(previous: number | null, sessionScore: number): number {
  if (previous === null) return clamp(Math.round(sessionScore), 0, 100);
  return clamp(Math.round(0.65 * previous + 0.35 * sessionScore), 0, 100);
}
