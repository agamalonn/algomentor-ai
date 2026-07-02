import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DifficultyBadge } from "@/components/shared/difficulty-badge";
import type { Recommendation } from "@/lib/types";

export function RecommendedProblems({ recommendations }: { recommendations: Recommendation[] }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-base">
          <Sparkles className="h-4 w-4 text-primary" />
          Recommended next
        </CardTitle>
        <CardDescription>Picked from your weak topics, recent scores, and difficulty curve</CardDescription>
      </CardHeader>
      <CardContent>
        {recommendations.length === 0 ? (
          <div className="flex h-[140px] flex-col items-center justify-center gap-2 text-center text-sm text-muted-foreground">
            You&apos;ve solved everything in the bank — impressive.
            <Button variant="outline" size="sm" asChild>
              <Link href="/problems">Browse problems</Link>
            </Button>
          </div>
        ) : (
          <ul className="space-y-3">
            {recommendations.map((rec) => (
              <li key={rec.problem.id}>
                <Link
                  href={`/problems/${rec.problem.slug}`}
                  className="group block rounded-lg border p-3.5 transition-colors hover:border-primary/40 hover:bg-accent/40"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-medium">{rec.problem.title}</p>
                    <DifficultyBadge difficulty={rec.problem.difficulty} />
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">{rec.reason}</p>
                  <div className="mt-2 flex items-center justify-between">
                    <div className="flex flex-wrap gap-1">
                      {rec.problem.tags.map((t) => (
                        <Badge key={t} variant="secondary" className="text-[10px]">
                          {t}
                        </Badge>
                      ))}
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
