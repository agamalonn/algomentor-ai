import { generateObject } from "ai";
import { NextResponse } from "next/server";
import { interviewerModel } from "@/lib/ai/model";
import { buildReportPrompt } from "@/lib/ai/prompts";
import { sessionReportSchema } from "@/lib/ai/schemas";
import { authorizeSession, isErrorResponse, toTranscript } from "@/lib/api";
import { computeFinalScore, updatedMastery } from "@/lib/scoring";
import type {
  ChatMessageRow,
  Language,
  ProgressRow,
  SessionReport,
  Submission,
} from "@/lib/types";

export const maxDuration = 60;

interface EndSessionBody {
  sessionId: string;
  code?: string;
  language?: Language;
}

export async function POST(request: Request) {
  let body: EndSessionBody;
  try {
    body = (await request.json()) as EndSessionBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const ctx = await authorizeSession(body.sessionId);
  if (isErrorResponse(ctx)) return ctx;
  const { session, problem, admin, userId } = ctx;

  // Idempotent: ending an already-completed session just returns it.
  if (session.status === "completed") {
    return NextResponse.json({ sessionId: session.id });
  }

  const [historyRes, submissionsRes] = await Promise.all([
    admin
      .from("messages")
      .select("*")
      .eq("session_id", session.id)
      .order("created_at", { ascending: true }),
    admin
      .from("submissions")
      .select("*")
      .eq("session_id", session.id)
      .order("created_at", { ascending: true }),
  ]);

  const history = (historyRes.data ?? []) as ChatMessageRow[];
  const submissions = (submissionsRes.data ?? []) as Submission[];
  const lastSubmission = submissions.length ? submissions[submissions.length - 1] : null;

  const language: Language = body.language === "javascript" ? "javascript" : "python";
  const lastCode = (typeof body.code === "string" && body.code.trim()
    ? body.code
    : lastSubmission?.code ?? ""
  ).slice(0, 20_000);

  const durationMinutes = Math.max(
    1,
    Math.round((Date.now() - new Date(session.started_at).getTime()) / 60_000)
  );

  const submissionSummaries = submissions
    .map(
      (s, i) =>
        `Attempt ${i + 1} — overall ${s.ai_feedback?.score ?? "?"}/100 ` +
        `(correctness ${s.correctness_score ?? "?"}, complexity ${s.complexity_score ?? "?"}, ` +
        `communication ${s.communication_score ?? "?"}): ${s.ai_feedback?.summary ?? ""}`
    )
    .join("\n");

  const { system, prompt } = buildReportPrompt({
    problem,
    transcript: toTranscript(history, 60),
    lastCode,
    language,
    hintsUsed: session.hints_used,
    solutionRevealed: session.solution_revealed,
    submissionSummaries,
    durationMinutes,
  });

  let reportOutput;
  try {
    const { object } = await generateObject({
      model: interviewerModel(),
      schema: sessionReportSchema,
      system,
      prompt,
      temperature: 0.3,
      maxTokens: 2000,
    });
    reportOutput = object;
  } catch (err) {
    console.error("end-session report failed:", err);
    return NextResponse.json(
      { error: "Couldn't generate the session report. Please try again." },
      { status: 502 }
    );
  }

  const finalScore = computeFinalScore({
    lastSubmission,
    suggestedScore: reportOutput.suggestedScore,
    hintsUsed: session.hints_used,
    solutionRevealed: session.solution_revealed,
  });

  // Seeing the full solution means the problem wasn't solved independently.
  const solved = reportOutput.solved && !session.solution_revealed;

  const report: SessionReport = {
    ...reportOutput,
    solved,
    finalScore,
    hintsUsed: session.hints_used,
    solutionRevealed: session.solution_revealed,
  };

  const { error: updateError } = await admin
    .from("sessions")
    .update({
      status: "completed",
      ended_at: new Date().toISOString(),
      final_score: finalScore,
      report,
    })
    .eq("id", session.id);

  if (updateError) {
    return NextResponse.json({ error: updateError.message }, { status: 500 });
  }

  // ── Adaptive progress update: one row per topic on this problem ──────────
  const { data: existingData } = await admin
    .from("user_progress")
    .select("*")
    .eq("user_id", userId)
    .eq("problem_id", problem.id);
  const existing = (existingData ?? []) as ProgressRow[];
  const existingByTopic = new Map(existing.map((row) => [row.topic, row]));

  const now = new Date().toISOString();
  const upserts = problem.tags.map((topic) => {
    const prev = existingByTopic.get(topic);
    return {
      user_id: userId,
      problem_id: problem.id,
      topic,
      mastery_score: updatedMastery(prev ? prev.mastery_score : null, finalScore),
      attempts: (prev?.attempts ?? 0) + 1,
      solved: (prev?.solved ?? false) || solved,
      last_seen: now,
    };
  });

  const { error: progressError } = await admin
    .from("user_progress")
    .upsert(upserts, { onConflict: "user_id,problem_id,topic" });

  if (progressError) {
    // The report exists; progress tracking failing shouldn't block the user.
    console.error("user_progress upsert failed:", progressError.message);
  }

  return NextResponse.json({ sessionId: session.id });
}
