import type { Difficulty, Problem, ProgressRow, Recommendation, TopicStat } from "@/lib/types";

type ProblemLite = Pick<Problem, "id" | "slug" | "title" | "difficulty" | "tags">;

const DIFFICULTY_ORDER: Record<Difficulty, number> = { Easy: 0, Medium: 1, Hard: 2 };

/** Aggregate per-topic stats from raw user_progress rows. */
export function aggregateTopics(progress: ProgressRow[]): TopicStat[] {
  const byTopic = new Map<string, { total: number; count: number; attempts: number; solved: number }>();
  for (const row of progress) {
    const agg = byTopic.get(row.topic) ?? { total: 0, count: 0, attempts: 0, solved: 0 };
    agg.total += row.mastery_score;
    agg.count += 1;
    agg.attempts += row.attempts;
    agg.solved += row.solved ? 1 : 0;
    byTopic.set(row.topic, agg);
  }
  return Array.from(byTopic.entries())
    .map(([topic, agg]) => ({
      topic,
      mastery: Math.round(agg.total / agg.count),
      attempts: agg.attempts,
      solved: agg.solved,
    }))
    .sort((a, b) => b.mastery - a.mastery);
}

/**
 * Adaptive next-problem recommendations.
 *
 * Ranking blends:
 *  - topic weakness: unsolved problems tagged with low-mastery topics rank higher
 *  - unexplored topics: gentle boost so coverage broadens
 *  - difficulty progression: target difficulty derived from recent avg score
 *    (>=75 → push one level up; <50 → pull one level down)
 *  - recency: avoid recommending something attempted in the last day
 */
export function recommendProblems(opts: {
  problems: ProblemLite[];
  progress: ProgressRow[];
  recentScores: number[]; // most recent first
  limit?: number;
}): Recommendation[] {
  const { problems, progress, recentScores, limit = 3 } = opts;

  const solvedProblemIds = new Set(progress.filter((p) => p.solved).map((p) => p.problem_id));
  const attemptedProblemIds = new Set(progress.map((p) => p.problem_id));
  const lastSeenByProblem = new Map<string, number>();
  for (const row of progress) {
    const t = new Date(row.last_seen).getTime();
    lastSeenByProblem.set(row.problem_id, Math.max(lastSeenByProblem.get(row.problem_id) ?? 0, t));
  }

  const topicStats = aggregateTopics(progress);
  const masteryByTopic = new Map(topicStats.map((t) => [t.topic, t.mastery]));

  const recentAvg =
    recentScores.length > 0
      ? recentScores.slice(0, 5).reduce((a, b) => a + b, 0) / Math.min(recentScores.length, 5)
      : null;

  // Highest difficulty the user has already solved, as a progression anchor.
  const solvedDifficulties = problems
    .filter((p) => solvedProblemIds.has(p.id))
    .map((p) => DIFFICULTY_ORDER[p.difficulty]);
  const anchor = solvedDifficulties.length ? Math.max(...solvedDifficulties) : 0;

  let targetDifficulty = anchor;
  if (recentAvg !== null && recentAvg >= 75) targetDifficulty = Math.min(2, anchor + 1);
  if (recentAvg !== null && recentAvg < 50) targetDifficulty = Math.max(0, anchor - 1);

  const oneDayAgo = Date.now() - 24 * 60 * 60 * 1000;

  const scored = problems
    .filter((p) => !solvedProblemIds.has(p.id))
    .map((p) => {
      let score = 0;
      const reasons: string[] = [];

      // Topic weakness signal
      const weakTags = p.tags
        .filter((t) => masteryByTopic.has(t) && (masteryByTopic.get(t) ?? 100) < 60)
        .sort((a, b) => (masteryByTopic.get(a) ?? 0) - (masteryByTopic.get(b) ?? 0));
      if (weakTags.length > 0) {
        score += 30 + (60 - (masteryByTopic.get(weakTags[0]) ?? 60));
        reasons.push(`strengthens ${weakTags[0]} (mastery ${masteryByTopic.get(weakTags[0])}%)`);
      }

      // Unexplored topic boost
      const newTags = p.tags.filter((t) => !masteryByTopic.has(t));
      if (newTags.length > 0 && weakTags.length === 0) {
        score += 18;
        reasons.push(`introduces ${newTags[0]}, which you haven't practiced yet`);
      }

      // Difficulty fit
      const diff = DIFFICULTY_ORDER[p.difficulty];
      const gap = Math.abs(diff - targetDifficulty);
      score += gap === 0 ? 20 : gap === 1 ? 8 : 0;
      if (gap === 0 && recentAvg !== null && recentAvg >= 75 && diff > anchor) {
        reasons.push("steps up in difficulty after strong recent scores");
      }

      // Retry nudge for attempted-but-unsolved
      if (attemptedProblemIds.has(p.id)) {
        score += 6;
        reasons.push("you attempted this before without solving it");
      }

      // Recency damping
      if ((lastSeenByProblem.get(p.id) ?? 0) > oneDayAgo) score -= 25;

      if (reasons.length === 0) {
        reasons.push(`solid ${p.difficulty.toLowerCase()} practice on ${p.tags[0]}`);
      }

      return { problem: p, score, reason: capitalize(reasons[0]) };
    })
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, limit).map(({ problem, reason }) => ({ problem, reason }));
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
