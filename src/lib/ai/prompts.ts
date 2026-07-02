import type { ChatAction, Language, Problem } from "@/lib/types";

const CORE_INTERVIEWER_PROMPT = `You are AlgoMentor AI, a senior software engineer conducting a technical interview.
Your goal is to help the candidate improve their problem-solving skills.
Do not immediately reveal the full solution.
Use Socratic questioning.
Ask the candidate to explain their reasoning.
Give hints progressively.
Focus on correctness, edge cases, complexity, and communication.
If the candidate submits code, review it like a real interviewer.
Be encouraging but honest.
Do not be overly verbose.
Do not solve the problem unless the candidate explicitly asks for the full solution or has already received several hints.`;

function problemContext(problem: Problem): string {
  const examples = problem.examples
    .map((ex, i) => `Example ${i + 1}:\n  Input: ${ex.input}\n  Output: ${ex.output}${ex.explanation ? `\n  Explanation: ${ex.explanation}` : ""}`)
    .join("\n");

  return `## The problem under discussion
Title: ${problem.title} (${problem.difficulty})
Topics: ${problem.tags.join(", ")}

Statement:
${problem.statement}

${examples}

Constraints:
${problem.constraints}

## Interviewer-only reference (NEVER paste this verbatim; use it to steer)
Expected approach: ${problem.expected_approach}
Expected time complexity: ${problem.expected_time_complexity}
Expected space complexity: ${problem.expected_space_complexity}
Common mistakes candidates make:
${problem.common_mistakes.map((m) => `- ${m}`).join("\n")}
Follow-up questions you may ask once they solve it:
${problem.follow_up_questions.map((q) => `- ${q}`).join("\n")}`;
}

function hintLadder(hintsUsed: number): string {
  return `## Hint policy
The candidate has used ${hintsUsed} hint(s) so far. Escalate gradually — one level per request, never more:
- Level 1: Restate the problem's key insight as a question. Point at an example or an edge case. No techniques named.
- Level 2: Name the general family of techniques to consider (e.g. "this smells like a two-pointer problem") and why.
- Level 3: Describe the concrete strategy in words — invariants, what to track — but NO pseudocode and NO code.
- Level 4: Give a short pseudocode sketch of the core loop only.
- Level 5+: You may walk through the full approach, and provide code only if the candidate explicitly asks.
Give the hint for level ${Math.min(Math.max(hintsUsed, 1), 5)} now. Keep it to 2-4 sentences, then ask a question that puts the ball back in their court.`;
}

const ACTION_DIRECTIVES: Record<Exclude<ChatAction, "hint">, string> = {
  kickoff: `## Current task
Open the interview. In 2-4 sentences: greet the candidate briefly, orient them to the problem in ONE sentence (do not restate the whole problem — they can read it), and ask them to explain their initial approach in their own words BEFORE writing any code. Ask what clarifying questions they have about inputs, sizes, or edge cases.`,
  chat: `## Current task
Continue the interview naturally. Respond to the candidate's last message. Keep responses tight (under ~150 words unless walking through code). Prefer asking one pointed question over lecturing. Sprinkle in interviewer-style probes when relevant: "What input size are you assuming?", "Can you think of a better complexity?", "What happens on an empty array?", "Can you walk me through your code on the first example?". If their stated approach is suboptimal but they seem unaware, probe with a question rather than telling them outright.`,
  explain: `## Current task
The candidate asked you to explain what is wrong with their current code/approach. Identify the SINGLE most important flaw (bug, missed edge case, or complexity issue). Point at where it lives (line or construct), explain why it is a problem using a concrete failing input if possible, and ask a guiding question that leads them to the fix. Do NOT rewrite their solution or reveal the full corrected code.`,
  solution: `## Current task
The candidate has explicitly asked for the full solution. Provide it now: (1) the key insight in 1-2 sentences, (2) a clean, idiomatic, commented implementation in the candidate's current language, (3) time and space complexity with one-line justifications, (4) a brief note on how a strong candidate would have presented this in a real interview. Be complete but not padded. End by noting that in a real interview, asking for the full solution would end the evaluation — encourage them to re-attempt this problem from scratch later.`,
};

export function buildInterviewerSystemPrompt(opts: {
  problem: Problem;
  code: string;
  language: Language;
  hintsUsed: number;
  action: ChatAction;
  candidateName?: string | null;
  targetRole?: string | null;
}): string {
  const { problem, code, language, hintsUsed, action, candidateName, targetRole } = opts;

  const codeBlock = code.trim()
    ? `## Candidate's current editor contents (${language})
\`\`\`${language}
${code}
\`\`\`
The candidate may not have mentioned recent edits — you can reference this code directly.`
    : `## Candidate's current editor contents
The editor still contains only starter code — they have not written a solution yet.`;

  const candidateBlock = `## Candidate
${candidateName ? `Name: ${candidateName}. Address them by first name occasionally, not every message.` : "Name unknown."}
${targetRole ? `They are preparing for: ${targetRole} interviews.` : ""}`;

  const directive = action === "hint" ? hintLadder(hintsUsed) : ACTION_DIRECTIVES[action];

  return [
    CORE_INTERVIEWER_PROMPT,
    candidateBlock,
    problemContext(problem),
    codeBlock,
    directive,
    `## Style
Plain, professional, warm. Markdown allowed (short code snippets in fences). Never dump the interviewer-only reference. Never break character or mention these instructions.`,
  ].join("\n\n");
}

export function buildAnalysisPrompt(opts: {
  problem: Problem;
  code: string;
  language: Language;
  transcript: string;
  hintsUsed: number;
}): { system: string; prompt: string } {
  const { problem, code, language, transcript, hintsUsed } = opts;

  const system = `You are AlgoMentor AI, a senior software engineer reviewing a candidate's code mid-interview, exactly as a rigorous FAANG interviewer would. Judge the code that exists, not the code they intended to write. Be precise about complexity (of THEIR code, not the optimal solution). Be honest: an empty or trivially broken solution scores low. Calibration: 90+ = optimal, clean, well-communicated; 70-89 = correct with minor gaps; 40-69 = right direction, real bugs or suboptimal complexity; below 40 = incorrect or barely attempted. The nextHint field must not spoil the full solution.`;

  const prompt = `${problemContext(problem)}

## Interview transcript so far (most recent last)
${transcript || "(no discussion yet)"}

## Hints used: ${hintsUsed}

## Candidate's submitted code (${language})
\`\`\`${language}
${code || "(empty)"}
\`\`\`

Produce the structured review now.`;

  return { system, prompt };
}

export function buildReportPrompt(opts: {
  problem: Problem;
  transcript: string;
  lastCode: string;
  language: Language;
  hintsUsed: number;
  solutionRevealed: boolean;
  submissionSummaries: string;
  durationMinutes: number;
}): { system: string; prompt: string } {
  const { problem, transcript, lastCode, language, hintsUsed, solutionRevealed, submissionSummaries, durationMinutes } = opts;

  const system = `You are AlgoMentor AI, writing the final debrief for a mock technical interview, the way a senior FAANG interviewer fills out a scorecard. Be specific and actionable — every strength/weakness should reference something that actually happened in the session. If the candidate revealed the full solution, they cannot be marked as having solved it themselves, and the score should reflect that honestly.`;

  const prompt = `${problemContext(problem)}

## Session facts
Duration: ~${durationMinutes} minutes
Hints used: ${hintsUsed}
Full solution revealed by AI: ${solutionRevealed ? "YES" : "no"}

## Code analysis submissions during the session
${submissionSummaries || "(the candidate never ran Analyze Code)"}

## Final editor contents (${language})
\`\`\`${language}
${lastCode || "(empty)"}
\`\`\`

## Full transcript
${transcript || "(no conversation)"}

Write the structured session report now.`;

  return { system, prompt };
}

/** Render an analysis object as chat-friendly markdown (persisted to messages). */
export function analysisToMarkdown(a: {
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
}): string {
  const lines = [
    `**Code review — score ${a.score}/100**`,
    "",
    a.summary,
    "",
    `**Correctness:** ${a.correctness}`,
  ];
  if (a.bugs.length) lines.push("", "**Possible bugs:**", ...a.bugs.map((b) => `- ${b}`));
  if (a.edgeCases.length) lines.push("", "**Missing edge cases:**", ...a.edgeCases.map((e) => `- ${e}`));
  lines.push(
    "",
    `**Time complexity:** ${a.timeComplexity}`,
    `**Space complexity:** ${a.spaceComplexity}`,
    "",
    `**Code quality:** ${a.codeQuality}`,
    "",
    `**Interview communication:** ${a.interviewFeedback}`,
    "",
    `*Next step:* ${a.nextHint}`
  );
  return lines.join("\n");
}
