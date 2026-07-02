import { generateObject } from "ai";
import { NextResponse } from "next/server";
import { interviewerModel } from "@/lib/ai/model";
import { analysisToMarkdown, buildAnalysisPrompt } from "@/lib/ai/prompts";
import { codeAnalysisSchema } from "@/lib/ai/schemas";
import { authorizeSession, isErrorResponse, toTranscript } from "@/lib/api";
import type { AnalyzeRequestBody, ChatMessageRow, CodeAnalysis, Language } from "@/lib/types";

export const maxDuration = 60;

const VALID_LANGUAGES: Language[] = ["python", "javascript"];

export async function POST(request: Request) {
  let body: AnalyzeRequestBody;
  try {
    body = (await request.json()) as AnalyzeRequestBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const language = VALID_LANGUAGES.includes(body.language) ? body.language : "python";
  const code = typeof body.code === "string" ? body.code.slice(0, 20_000) : "";

  if (!code.trim()) {
    return NextResponse.json({ error: "There's no code to analyze yet." }, { status: 400 });
  }

  const ctx = await authorizeSession(body.sessionId);
  if (isErrorResponse(ctx)) return ctx;
  const { session, problem, admin } = ctx;

  if (session.status === "completed") {
    return NextResponse.json({ error: "This session has already ended." }, { status: 400 });
  }

  const { data: historyData } = await admin
    .from("messages")
    .select("*")
    .eq("session_id", session.id)
    .order("created_at", { ascending: true });
  const history = (historyData ?? []) as ChatMessageRow[];

  const { system, prompt } = buildAnalysisPrompt({
    problem,
    code,
    language,
    transcript: toTranscript(history),
    hintsUsed: session.hints_used,
  });

  let analysis: CodeAnalysis;
  try {
    const { object } = await generateObject({
      model: interviewerModel(),
      schema: codeAnalysisSchema,
      system,
      prompt,
      temperature: 0.2,
      maxTokens: 2000,
    });
    analysis = object;
  } catch (err) {
    console.error("analyze-code failed:", err);
    return NextResponse.json(
      { error: "The reviewer couldn't process this code. Please try again." },
      { status: 502 }
    );
  }

  // Persist the submission and mirror the review into the chat history so the
  // session survives page reloads.
  await admin.from("submissions").insert({
    session_id: session.id,
    language,
    code,
    ai_feedback: analysis,
    correctness_score: analysis.correctnessScore,
    complexity_score: analysis.complexityScore,
    communication_score: analysis.communicationScore,
  });

  await admin.from("messages").insert([
    {
      session_id: session.id,
      role: "user",
      content: "I'd like a review of my current code.",
    },
    {
      session_id: session.id,
      role: "assistant",
      content: analysisToMarkdown(analysis),
    },
  ]);

  return NextResponse.json({ analysis });
}
