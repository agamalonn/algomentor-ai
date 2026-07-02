import { notFound, redirect } from "next/navigation";
import { SessionClient } from "@/components/session/session-client";
import { createClient } from "@/lib/supabase/server";
import type { ChatMessageRow, Problem, Profile, PublicProblem, Session } from "@/lib/types";

export const metadata = { title: "Interview session" };

export default async function SessionPage({ params }: { params: { id: string } }) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect(`/login?next=/session/${params.id}`);

  const { data: sessionData } = await supabase
    .from("sessions")
    .select("*, problems(*)")
    .eq("id", params.id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!sessionData) notFound();
  const session = sessionData as Session & { problems: Problem | null };

  if (session.status === "completed") redirect(`/history/${session.id}`);
  if (!session.problems) notFound();

  const [messagesRes, profileRes] = await Promise.all([
    supabase
      .from("messages")
      .select("*")
      .eq("session_id", session.id)
      .order("created_at", { ascending: true }),
    supabase.from("profiles").select("*").eq("id", user.id).single(),
  ]);

  const messages = (messagesRes.data ?? []) as ChatMessageRow[];
  const profile = (profileRes.data ?? null) as Profile | null;

  // Strip interviewer-only fields so solution guidance never reaches the browser.
  const {
    expected_approach: _approach,
    expected_time_complexity: _time,
    expected_space_complexity: _space,
    common_mistakes: _mistakes,
    ...publicProblem
  } = session.problems;

  return (
    <SessionClient
      sessionId={session.id}
      startedAt={session.started_at}
      initialHintsUsed={session.hints_used}
      initialSolutionRevealed={session.solution_revealed}
      problem={publicProblem as PublicProblem}
      initialMessages={messages}
      preferredLanguage={profile?.preferred_language === "javascript" ? "javascript" : "python"}
    />
  );
}
