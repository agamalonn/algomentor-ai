import Link from "next/link";
import { CheckCircle2, ChevronRight, XCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DifficultyBadge } from "@/components/shared/difficulty-badge";
import { createClient } from "@/lib/supabase/server";
import type { SessionWithProblem } from "@/lib/types";
import { cn, formatDateTime, formatDuration, scoreTone } from "@/lib/utils";

export const metadata = { title: "History" };

const TONE_TEXT = {
  success: "text-success",
  warning: "text-warning",
  destructive: "text-destructive",
} as const;

export default async function HistoryPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data } = await supabase
    .from("sessions")
    .select("*, problems(id, slug, title, difficulty, tags)")
    .eq("user_id", user!.id)
    .order("started_at", { ascending: false });

  const sessions = (data ?? []) as SessionWithProblem[];
  const completed = sessions.filter((s) => s.status === "completed");
  const active = sessions.filter((s) => s.status === "active");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Session history</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Every mock interview you&apos;ve run, with full reports.
        </p>
      </div>

      {active.length > 0 && (
        <Card className="border-warning/40">
          <CardContent className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-medium">
                You have {active.length} session{active.length > 1 ? "s" : ""} in progress
              </p>
              <p className="text-sm text-muted-foreground">
                {active[0].problems?.title} · started {formatDateTime(active[0].started_at)}
              </p>
            </div>
            <Button asChild>
              <Link href={`/session/${active[0].id}`}>Resume session</Link>
            </Button>
          </CardContent>
        </Card>
      )}

      {completed.length === 0 ? (
        <Card>
          <CardContent className="flex h-48 flex-col items-center justify-center gap-3 text-center">
            <p className="font-medium">No completed sessions yet</p>
            <p className="max-w-sm text-sm text-muted-foreground">
              Finish an interview session and your full scorecard will appear here.
            </p>
            <Button variant="outline" asChild>
              <Link href="/problems">Browse problems</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0">
            <ul className="divide-y">
              {completed.map((s) => {
                const solved = s.report?.solved ?? false;
                return (
                  <li key={s.id}>
                    <Link
                      href={`/history/${s.id}`}
                      className="group flex items-center gap-4 px-5 py-4 transition-colors hover:bg-accent/40"
                    >
                      {solved ? (
                        <CheckCircle2 className="h-5 w-5 shrink-0 text-success" />
                      ) : (
                        <XCircle className="h-5 w-5 shrink-0 text-muted-foreground" />
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium">{s.problems?.title ?? "Unknown problem"}</p>
                        <p className="text-xs text-muted-foreground">
                          {formatDateTime(s.started_at)} · {formatDuration(s.started_at, s.ended_at)} ·{" "}
                          {s.hints_used} hint{s.hints_used === 1 ? "" : "s"}
                        </p>
                      </div>
                      {s.problems && <DifficultyBadge difficulty={s.problems.difficulty} />}
                      <span
                        className={cn(
                          "w-14 text-right text-lg font-bold tabular-nums",
                          s.final_score !== null ? TONE_TEXT[scoreTone(s.final_score)] : "text-muted-foreground"
                        )}
                      >
                        {s.final_score ?? "—"}
                      </span>
                      <ChevronRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
