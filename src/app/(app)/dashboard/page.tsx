import Link from "next/link";
import { ArrowRight, CheckCircle2, Flame, Gauge, ListChecks } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StatCard } from "@/components/dashboard/stat-card";
import { ScoreTrend } from "@/components/dashboard/score-trend";
import { TopicMastery } from "@/components/dashboard/topic-mastery";
import { RecentSessions } from "@/components/dashboard/recent-sessions";
import { RecommendedProblems } from "@/components/dashboard/recommended-problems";
import { createClient } from "@/lib/supabase/server";
import { aggregateTopics, recommendProblems } from "@/lib/recommendations";
import type { Problem, Profile, ProgressRow, SessionWithProblem } from "@/lib/types";
import { formatDate } from "@/lib/utils";

export const metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [profileRes, sessionsRes, progressRes, problemsRes] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user!.id).single(),
    supabase
      .from("sessions")
      .select("*, problems(id, slug, title, difficulty, tags)")
      .eq("user_id", user!.id)
      .order("started_at", { ascending: false }),
    supabase.from("user_progress").select("*").eq("user_id", user!.id),
    supabase.from("problems").select("id, slug, title, difficulty, tags"),
  ]);

  const profile = (profileRes.data ?? null) as Profile | null;
  const sessions = (sessionsRes.data ?? []) as SessionWithProblem[];
  const progress = (progressRes.data ?? []) as ProgressRow[];
  const problems = (problemsRes.data ?? []) as Pick<
    Problem,
    "id" | "slug" | "title" | "difficulty" | "tags"
  >[];

  const completed = sessions.filter((s) => s.status === "completed");
  const scored = completed.filter((s) => s.final_score !== null);
  const solvedProblemIds = new Set(progress.filter((p) => p.solved).map((p) => p.problem_id));
  const avgScore =
    scored.length > 0
      ? Math.round(scored.reduce((acc, s) => acc + (s.final_score ?? 0), 0) / scored.length)
      : null;

  const topicStats = aggregateTopics(progress);
  const recommendations = recommendProblems({
    problems,
    progress,
    recentScores: scored.map((s) => s.final_score ?? 0),
  });

  const trendPoints = scored
    .slice(0, 10)
    .reverse()
    .map((s) => ({
      score: s.final_score ?? 0,
      label: `${s.problems?.title ?? "Session"} · ${formatDate(s.started_at)}`,
    }));

  const firstName = profile?.full_name?.split(" ")[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            {firstName ? `Welcome back, ${firstName}` : "Welcome back"}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {profile?.target_role
              ? `Preparing for ${profile.target_role} interviews.`
              : "Your interview preparation, at a glance."}
          </p>
        </div>
        <Button asChild>
          <Link href="/problems">
            Practice now
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={ListChecks} label="Total sessions" value={String(sessions.length)} hint={`${completed.length} completed`} />
        <StatCard
          icon={CheckCircle2}
          label="Problems solved"
          value={`${solvedProblemIds.size}/${problems.length}`}
          hint="Across the problem bank"
        />
        <StatCard
          icon={Gauge}
          label="Average score"
          value={avgScore !== null ? `${avgScore}` : "—"}
          hint={avgScore !== null ? "Last sessions, out of 100" : "Complete a session to get scored"}
        />
        <StatCard
          icon={Flame}
          label="Strongest topic"
          value={topicStats[0]?.topic ?? "—"}
          hint={topicStats.length ? `${topicStats[0].mastery}% mastery` : "No data yet"}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <ScoreTrend points={trendPoints} />
        </div>
        <div className="lg:col-span-2">
          <TopicMastery stats={topicStats} />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <RecentSessions sessions={sessions.slice(0, 6)} />
        </div>
        <div className="lg:col-span-2">
          <RecommendedProblems recommendations={recommendations} />
        </div>
      </div>
    </div>
  );
}
