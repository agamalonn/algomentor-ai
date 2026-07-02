import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import type { ChatMessageRow, Problem, Session } from "@/lib/types";

export interface SessionContext {
  userId: string;
  session: Session;
  problem: Problem;
  admin: ReturnType<typeof createAdminClient>;
}

/**
 * Shared guard for the AI routes: authenticates the caller, verifies they own
 * the session, and loads the problem. Returns a NextResponse on failure.
 */
export async function authorizeSession(
  sessionId: string | undefined
): Promise<SessionContext | NextResponse> {
  if (!sessionId || typeof sessionId !== "string") {
    return NextResponse.json({ error: "Missing sessionId" }, { status: 400 });
  }

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "You must be signed in." }, { status: 401 });
  }

  // RLS also scopes this, but keep the explicit ownership filter for clarity.
  const { data, error } = await supabase
    .from("sessions")
    .select("*, problems(*)")
    .eq("id", sessionId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  if (!data) {
    return NextResponse.json({ error: "Session not found." }, { status: 404 });
  }

  const session = data as Session & { problems: Problem | null };
  if (!session.problems) {
    return NextResponse.json({ error: "Problem not found for session." }, { status: 404 });
  }

  const { problems, ...rest } = session;
  return {
    userId: user.id,
    session: rest as Session,
    problem: problems,
    admin: createAdminClient(),
  };
}

export function isErrorResponse(value: SessionContext | NextResponse): value is NextResponse {
  return value instanceof NextResponse;
}

/** Render recent history as a compact transcript for analysis prompts. */
export function toTranscript(messages: ChatMessageRow[], limit = 30): string {
  return messages
    .slice(-limit)
    .map((m) => {
      const speaker = m.role === "assistant" ? "Interviewer" : "Candidate";
      const content = m.content.length > 700 ? m.content.slice(0, 700) + " …[truncated]" : m.content;
      return `${speaker}: ${content}`;
    })
    .join("\n\n");
}
