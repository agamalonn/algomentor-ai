import { streamText, type CoreMessage } from "ai";
import { NextResponse } from "next/server";
import { interviewerModel } from "@/lib/ai/model";
import { buildInterviewerSystemPrompt } from "@/lib/ai/prompts";
import { authorizeSession, isErrorResponse } from "@/lib/api";
import type { ChatAction, ChatMessageRow, ChatRequestBody, Language } from "@/lib/types";

export const maxDuration = 60;

const VALID_ACTIONS: ChatAction[] = ["kickoff", "chat", "hint", "explain", "solution"];
const VALID_LANGUAGES: Language[] = ["python", "javascript"];

/** Canonical user-message text persisted for button-triggered actions. */
const DEFAULT_CONTENT: Partial<Record<ChatAction, string>> = {
  hint: "Could I get a hint?",
  explain: "Can you explain what's wrong with my current approach?",
  solution: "Please show me the full solution.",
};

export async function POST(request: Request) {
  let body: ChatRequestBody;
  try {
    body = (await request.json()) as ChatRequestBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const action = VALID_ACTIONS.includes(body.action) ? body.action : "chat";
  const language = VALID_LANGUAGES.includes(body.language) ? body.language : "python";
  const code = typeof body.code === "string" ? body.code.slice(0, 20_000) : "";

  const ctx = await authorizeSession(body.sessionId);
  if (isErrorResponse(ctx)) return ctx;
  const { session, problem, admin, userId } = ctx;

  if (session.status === "completed") {
    return NextResponse.json({ error: "This session has already ended." }, { status: 400 });
  }

  if (process.env.ANTHROPIC_API_KEY === undefined) {
    return NextResponse.json(
      { error: "ANTHROPIC_API_KEY is not configured on the server." },
      { status: 500 }
    );
  }

  // Update session counters that gate hint escalation / scoring.
  let hintsUsed = session.hints_used;
  if (action === "hint") {
    hintsUsed += 1;
    await admin.from("sessions").update({ hints_used: hintsUsed }).eq("id", session.id);
  }
  if (action === "solution" && !session.solution_revealed) {
    await admin.from("sessions").update({ solution_revealed: true }).eq("id", session.id);
  }

  // History BEFORE persisting the new user message, so ordering is explicit.
  const { data: historyData } = await admin
    .from("messages")
    .select("*")
    .eq("session_id", session.id)
    .order("created_at", { ascending: true });
  const history = (historyData ?? []) as ChatMessageRow[];

  const userContent =
    action === "kickoff" ? null : (body.content?.trim() || DEFAULT_CONTENT[action]) ?? null;

  if (userContent) {
    await admin.from("messages").insert({
      session_id: session.id,
      role: "user",
      content: userContent.slice(0, 8_000),
    });
  }

  // Fetch profile for light personalization.
  const { data: profile } = await admin
    .from("profiles")
    .select("full_name, target_role")
    .eq("id", userId)
    .maybeSingle();

  const system = buildInterviewerSystemPrompt({
    problem,
    code,
    language,
    hintsUsed,
    action,
    candidateName: profile?.full_name ?? null,
    targetRole: profile?.target_role ?? null,
  });

  const coreMessages: CoreMessage[] = history.slice(-40).map((m) => ({
    role: m.role === "assistant" ? ("assistant" as const) : ("user" as const),
    content: m.content,
  }));
  if (userContent) {
    coreMessages.push({ role: "user", content: userContent });
  } else if (coreMessages.length === 0) {
    // Anthropic requires at least one user message.
    coreMessages.push({ role: "user", content: "(The candidate has just joined the session.)" });
  }

  const result = streamText({
    model: interviewerModel(),
    system,
    messages: coreMessages,
    temperature: 0.6,
    maxTokens: action === "solution" ? 1800 : 700,
    onFinish: async ({ text }) => {
      if (!text.trim()) return;
      await admin.from("messages").insert({
        session_id: session.id,
        role: "assistant",
        content: text,
      });
    },
  });

  return result.toTextStreamResponse();
}
