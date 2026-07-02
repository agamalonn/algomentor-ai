export const LANGUAGES = ["python", "javascript"] as const;
export type Language = (typeof LANGUAGES)[number];

export const LANGUAGE_LABELS: Record<Language, string> = {
  python: "Python",
  javascript: "JavaScript",
};

export const ALL_TOPICS = [
  "Arrays",
  "Strings",
  "HashMap",
  "Two Pointers",
  "Binary Search",
  "Dynamic Programming",
  "Graphs",
  "Trees",
  "Stack",
  "Sliding Window",
] as const;
export type Topic = (typeof ALL_TOPICS)[number];

export type Difficulty = "Easy" | "Medium" | "Hard";
export const DIFFICULTIES: Difficulty[] = ["Easy", "Medium", "Hard"];

export interface ProblemExample {
  input: string;
  output: string;
  explanation?: string;
}

export interface StarterCode {
  python: string;
  javascript: string;
}

export interface Problem {
  id: string;
  slug: string;
  title: string;
  difficulty: Difficulty;
  tags: string[];
  statement: string;
  examples: ProblemExample[];
  constraints: string;
  starter_code: StarterCode;
  expected_approach: string;
  expected_time_complexity: string;
  expected_space_complexity: string;
  common_mistakes: string[];
  follow_up_questions: string[];
  created_at: string;
}

/** Subset of problem fields that is safe to send to the browser (no spoilers). */
export type PublicProblem = Omit<
  Problem,
  "expected_approach" | "expected_time_complexity" | "expected_space_complexity" | "common_mistakes"
>;

export interface Profile {
  id: string;
  full_name: string | null;
  target_role: string | null;
  preferred_language: string | null;
  created_at: string;
}

export type SessionStatus = "active" | "completed";

export interface Session {
  id: string;
  user_id: string;
  problem_id: string;
  status: SessionStatus;
  mode: string;
  started_at: string;
  ended_at: string | null;
  final_score: number | null;
  hints_used: number;
  solution_revealed: boolean;
  report: SessionReport | null;
}

export type SessionWithProblem = Session & {
  problems: Pick<Problem, "id" | "slug" | "title" | "difficulty" | "tags"> | null;
};

export type ChatRole = "user" | "assistant";

export interface ChatMessageRow {
  id: string;
  session_id: string;
  role: ChatRole;
  content: string;
  created_at: string;
}

/** Structured output of /api/analyze-code (mirrors the zod schema in lib/ai/schemas.ts). */
export interface CodeAnalysis {
  summary: string;
  correctness: string;
  bugs: string[];
  edgeCases: string[];
  timeComplexity: string;
  spaceComplexity: string;
  codeQuality: string;
  interviewFeedback: string;
  nextHint: string;
  score: number;
  correctnessScore: number;
  complexityScore: number;
  communicationScore: number;
}

export interface Submission {
  id: string;
  session_id: string;
  language: Language;
  code: string;
  ai_feedback: CodeAnalysis;
  correctness_score: number;
  complexity_score: number;
  communication_score: number;
  created_at: string;
}

/** Structured output of /api/end-session, stored on sessions.report. */
export interface SessionReport {
  solved: boolean;
  summary: string;
  strengths: string[];
  weaknesses: string[];
  topicsToReview: string[];
  codeQualityFeedback: string;
  complexityFeedback: string;
  communicationFeedback: string;
  interviewerExpectations: string;
  suggestedScore: number;
  finalScore: number;
  hintsUsed: number;
  solutionRevealed: boolean;
}

export interface ProgressRow {
  id: string;
  user_id: string;
  problem_id: string;
  topic: string;
  mastery_score: number;
  attempts: number;
  solved: boolean;
  last_seen: string;
}

export type ChatAction = "kickoff" | "chat" | "hint" | "explain" | "solution";

export interface ChatRequestBody {
  sessionId: string;
  action: ChatAction;
  content?: string;
  code: string;
  language: Language;
}

export interface AnalyzeRequestBody {
  sessionId: string;
  code: string;
  language: Language;
}

export interface TopicStat {
  topic: string;
  mastery: number;
  attempts: number;
  solved: number;
}

export interface Recommendation {
  problem: Pick<Problem, "id" | "slug" | "title" | "difficulty" | "tags">;
  reason: string;
}
