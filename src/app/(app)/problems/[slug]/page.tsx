import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, Lightbulb } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { DifficultyBadge } from "@/components/shared/difficulty-badge";
import { StartSessionButton } from "@/components/problems/start-session-button";
import { createClient } from "@/lib/supabase/server";
import type { Problem, ProgressRow, Session } from "@/lib/types";
import { formatDate } from "@/lib/utils";

export const metadata = { title: "Problem" };

export default async function ProblemDetailPage({ params }: { params: { slug: string } }) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: problemData } = await supabase
    .from("problems")
    .select("*")
    .eq("slug", params.slug)
    .maybeSingle();

  if (!problemData) notFound();
  const problem = problemData as Problem;

  const [progressRes, sessionsRes] = await Promise.all([
    supabase
      .from("user_progress")
      .select("*")
      .eq("user_id", user!.id)
      .eq("problem_id", problem.id),
    supabase
      .from("sessions")
      .select("id, status, started_at, final_score")
      .eq("user_id", user!.id)
      .eq("problem_id", problem.id)
      .order("started_at", { ascending: false })
      .limit(5),
  ]);

  const progress = (progressRes.data ?? []) as ProgressRow[];
  const pastSessions = (sessionsRes.data ?? []) as Pick<
    Session,
    "id" | "status" | "started_at" | "final_score"
  >[];

  const solved = progress.some((p) => p.solved);
  const attempts = progress.length > 0 ? Math.max(...progress.map((p) => p.attempts)) : 0;
  const bestScore = pastSessions.reduce<number | null>(
    (best, s) => (s.final_score !== null && (best === null || s.final_score > best) ? s.final_score : best),
    null
  );

  return (
    <div className="space-y-6">
      <Link
        href="/problems"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        All problems
      </Link>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main column */}
        <div className="space-y-6 lg:col-span-2">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-bold tracking-tight">{problem.title}</h1>
              <DifficultyBadge difficulty={problem.difficulty} />
              {solved && (
                <span className="flex items-center gap-1 text-sm text-success">
                  <CheckCircle2 className="h-4 w-4" /> Solved
                </span>
              )}
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {problem.tags.map((t) => (
                <Badge key={t} variant="secondary">
                  {t}
                </Badge>
              ))}
            </div>
          </div>

          <Card>
            <CardContent className="p-6">
              <p className="whitespace-pre-line text-[15px] leading-relaxed">{problem.statement}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Examples</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {problem.examples.map((ex, i) => (
                <div key={i} className="rounded-lg border bg-muted/40 p-4 font-mono text-[13px]">
                  <p>
                    <span className="font-semibold text-muted-foreground">Input: </span>
                    {ex.input}
                  </p>
                  <p className="mt-1">
                    <span className="font-semibold text-muted-foreground">Output: </span>
                    {ex.output}
                  </p>
                  {ex.explanation && (
                    <p className="mt-2 font-sans text-[13px] text-muted-foreground">{ex.explanation}</p>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Constraints</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-1.5 font-mono text-[13px]">
                {problem.constraints.split("\n").map((c, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="text-primary">▸</span>
                    {c}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <Card>
            <CardContent className="space-y-4 p-5">
              <StartSessionButton
                problemId={problem.id}
                label={attempts > 0 ? "Practice again" : "Start interview session"}
              />
              <p className="flex items-start gap-2 text-xs text-muted-foreground">
                <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warning" />
                Your AI interviewer will ask you to explain your approach before you code. Treat it like
                the real thing — think out loud.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Your history</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Attempts</span>
                <span className="font-medium tabular-nums">{attempts}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Best score</span>
                <span className="font-medium tabular-nums">{bestScore ?? "—"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Status</span>
                <span className="font-medium">{solved ? "Solved" : attempts > 0 ? "In progress" : "Not attempted"}</span>
              </div>

              {pastSessions.length > 0 && (
                <>
                  <Separator />
                  <ul className="space-y-2">
                    {pastSessions.map((s) => (
                      <li key={s.id}>
                        <Link
                          href={s.status === "active" ? `/session/${s.id}` : `/history/${s.id}`}
                          className="flex items-center justify-between rounded-md px-2 py-1.5 text-xs transition-colors hover:bg-accent"
                        >
                          <span className="text-muted-foreground">
                            {formatDate(s.started_at)}
                            {s.status === "active" ? " · in progress" : ""}
                          </span>
                          <span className="font-medium tabular-nums">
                            {s.final_score !== null ? `${s.final_score}/100` : "→"}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
