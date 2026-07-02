import Link from "next/link";
import { ArrowUpRight, CheckCircle2, CircleDashed, XCircle } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DifficultyBadge } from "@/components/shared/difficulty-badge";
import type { SessionWithProblem } from "@/lib/types";
import { cn, formatDateTime, scoreTone } from "@/lib/utils";

const TONE_TEXT = {
  success: "text-success",
  warning: "text-warning",
  destructive: "text-destructive",
} as const;

export function RecentSessions({ sessions }: { sessions: SessionWithProblem[] }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">Recent sessions</CardTitle>
        <CardDescription>Your latest practice interviews</CardDescription>
      </CardHeader>
      <CardContent>
        {sessions.length === 0 ? (
          <div className="flex h-[160px] items-center justify-center text-sm text-muted-foreground">
            No sessions yet — pick a problem to get started.
          </div>
        ) : (
          <ul className="divide-y">
            {sessions.map((s) => {
              const solved = s.report?.solved ?? false;
              const active = s.status === "active";
              const href = active ? `/session/${s.id}` : `/history/${s.id}`;
              return (
                <li key={s.id}>
                  <Link
                    href={href}
                    className="group flex items-center gap-3 py-3 transition-colors hover:bg-accent/40"
                  >
                    {active ? (
                      <CircleDashed className="h-4 w-4 shrink-0 animate-pulse text-warning" />
                    ) : solved ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-success" />
                    ) : (
                      <XCircle className="h-4 w-4 shrink-0 text-muted-foreground" />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">
                        {s.problems?.title ?? "Unknown problem"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {active ? "In progress · " : ""}
                        {formatDateTime(s.started_at)}
                      </p>
                    </div>
                    {s.problems && <DifficultyBadge difficulty={s.problems.difficulty} />}
                    {s.final_score !== null && (
                      <span
                        className={cn(
                          "w-9 text-right text-sm font-semibold tabular-nums",
                          TONE_TEXT[scoreTone(s.final_score)]
                        )}
                      >
                        {s.final_score}
                      </span>
                    )}
                    <ArrowUpRight className="h-4 w-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
