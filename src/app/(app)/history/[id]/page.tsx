import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Award,
  BookOpen,
  CheckCircle2,
  Code2,
  Gauge,
  Lightbulb,
  MessageSquareQuote,
  ThumbsDown,
  ThumbsUp,
  XCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { DifficultyBadge } from "@/components/shared/difficulty-badge";
import { ScoreRing } from "@/components/shared/score-ring";
import { StartSessionButton } from "@/components/problems/start-session-button";
import { createClient } from "@/lib/supabase/server";
import { recommendProblems } from "@/lib/recommendations";
import type { Problem, ProgressRow, Session, Submission } from "@/lib/types";
import { formatDateTime, formatDuration } from "@/lib/utils";

export const metadata = { title: "Session report" };

export default async function SessionReportPage({ params }: { params: { id: string } }) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: sessionData } = await supabase
    .from("sessions")
    .select("*, problems(*)")
    .eq("id", params.id)
    .eq("user_id", user!.id)
    .maybeSingle();

  if (!sessionData) notFound();
  const session = sessionData as Session & { problems: Problem | null };
  const problem = session.problems;
  const report = session.report;

  if (session.status === "active" || !report || !problem) {
    // Session not finished — send them back to the live view.
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 text-center">
        <p className="font-medium">This session doesn&apos;t have a report yet.</p>
        <p className="text-sm text-muted-foreground">Finish the interview to generate your scorecard.</p>
        <Button asChild>
          <Link href={`/session/${session.id}`}>Resume session</Link>
        </Button>
      </div>
    );
  }

  const [submissionsRes, progressRes, problemsRes, scoresRes] = await Promise.all([
    supabase
      .from("submissions")
      .select("id, created_at, correctness_score, complexity_score, communication_score")
      .eq("session_id", session.id)
      .order("created_at", { ascending: true }),
    supabase.from("user_progress").select("*").eq("user_id", user!.id),
    supabase.from("problems").select("id, slug, title, difficulty, tags"),
    supabase
      .from("sessions")
      .select("final_score")
      .eq("user_id", user!.id)
      .eq("status", "completed")
      .not("final_score", "is", null)
      .order("started_at", { ascending: false })
      .limit(5),
  ]);

  const submissions = (submissionsRes.data ?? []) as Pick<
    Submission,
    "id" | "created_at" | "correctness_score" | "complexity_score" | "communication_score"
  >[];
  const progress = (progressRes.data ?? []) as ProgressRow[];
  const allProblems = (problemsRes.data ?? []) as Pick<
    Problem,
    "id" | "slug" | "title" | "difficulty" | "tags"
  >[];
  const recentScores = ((scoresRes.data ?? []) as { final_score: number | null }[]).map(
    (s) => s.final_score ?? 0
  );

  const recommendations = recommendProblems({
    problems: allProblems.filter((p) => p.id !== problem.id),
    progress,
    recentScores,
    limit: 1,
  });
  const nextUp = recommendations[0];

  const finalScore = session.final_score ?? report.finalScore ?? 0;

  return (
    <div className="space-y-6">
      <Link
        href="/history"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        All sessions
      </Link>

      {/* Header card */}
      <Card>
        <CardContent className="flex flex-col items-center gap-6 p-6 md:flex-row md:items-start">
          <ScoreRing score={finalScore} label="final score" />
          <div className="flex-1 space-y-3 text-center md:text-left">
            <div className="flex flex-wrap items-center justify-center gap-3 md:justify-start">
              <h1 className="text-xl font-bold tracking-tight">{problem.title}</h1>
              <DifficultyBadge difficulty={problem.difficulty} />
              {report.solved ? (
                <Badge variant="success" className="gap-1">
                  <CheckCircle2 className="h-3 w-3" /> Solved
                </Badge>
              ) : (
                <Badge variant="destructive" className="gap-1">
                  <XCircle className="h-3 w-3" /> Not solved
                </Badge>
              )}
            </div>
            <p className="text-sm leading-relaxed text-muted-foreground">{report.summary}</p>
            <p className="text-xs text-muted-foreground">
              {formatDateTime(session.started_at)} · {formatDuration(session.started_at, session.ended_at)} ·{" "}
              {session.hints_used} hint{session.hints_used === 1 ? "" : "s"} used
              {report.solutionRevealed ? " · full solution revealed" : ""}
            </p>
            {submissions.length > 0 && (
              <div className="flex flex-wrap justify-center gap-4 pt-1 md:justify-start">
                {(() => {
                  const last = submissions[submissions.length - 1];
                  return (
                    <>
                      <ScorePill label="Correctness" value={last.correctness_score} />
                      <ScorePill label="Complexity" value={last.complexity_score} />
                      <ScorePill label="Communication" value={last.communication_score} />
                    </>
                  );
                })()}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Strengths / weaknesses */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <ThumbsUp className="h-4 w-4 text-success" /> Strengths
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm">
              {report.strengths.map((s, i) => (
                <li key={i} className="flex gap-2">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-success" />
                  {s}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <ThumbsDown className="h-4 w-4 text-destructive" /> Areas to improve
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm">
              {report.weaknesses.map((w, i) => (
                <li key={i} className="flex gap-2">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-destructive" />
                  {w}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      {/* Detailed feedback */}
      <div className="grid gap-4 md:grid-cols-2">
        <FeedbackCard icon={Code2} title="Code quality" body={report.codeQualityFeedback} />
        <FeedbackCard icon={Gauge} title="Complexity" body={report.complexityFeedback} />
        <FeedbackCard
          icon={MessageSquareQuote}
          title="Communication"
          body={report.communicationFeedback}
        />
        <FeedbackCard
          icon={Award}
          title="What a FAANG interviewer would expect"
          body={report.interviewerExpectations}
        />
      </div>

      {/* Topics to review + next problem */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <BookOpen className="h-4 w-4 text-primary" /> Suggested review
            </CardTitle>
          </CardHeader>
          <CardContent>
            {report.topicsToReview.length === 0 ? (
              <p className="text-sm text-muted-foreground">Nothing specific — keep practicing!</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {report.topicsToReview.map((t, i) => (
                  <Badge key={i} variant="secondary">
                    {t}
                  </Badge>
                ))}
              </div>
            )}
            <Separator className="my-4" />
            <div className="flex items-start gap-2 text-sm text-muted-foreground">
              <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
              <p>
                Hints used: {report.hintsUsed}. Each hint after the first costs points — try to get further
                on your own next time.
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-primary/30">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Recommended next problem</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {nextUp ? (
              <>
                <div className="flex items-center justify-between gap-2">
                  <p className="font-medium">{nextUp.problem.title}</p>
                  <DifficultyBadge difficulty={nextUp.problem.difficulty} />
                </div>
                <p className="text-sm text-muted-foreground">{nextUp.reason}</p>
                <StartSessionButton problemId={nextUp.problem.id} label="Start next session" />
              </>
            ) : (
              <p className="text-sm text-muted-foreground">
                You&apos;ve worked through the whole bank — replay your weakest problems for mastery.
              </p>
            )}
            <Button variant="outline" className="w-full" asChild>
              <Link href={`/problems/${problem.slug}`}>Retry {problem.title}</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function ScorePill({ label, value }: { label: string; value: number | null }) {
  return (
    <div className="rounded-md border bg-muted/40 px-3 py-1.5 text-center">
      <p className="text-[10px] uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="text-sm font-bold tabular-nums">{value ?? "—"}</p>
    </div>
  );
}

function FeedbackCard({
  icon: Icon,
  title,
  body,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  body: string;
}) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Icon className="h-4 w-4 text-primary" /> {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm leading-relaxed text-muted-foreground">{body}</p>
      </CardContent>
    </Card>
  );
}
