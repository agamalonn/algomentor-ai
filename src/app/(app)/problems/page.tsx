import Link from "next/link";
import { CheckCircle2, ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { DifficultyBadge } from "@/components/shared/difficulty-badge";
import { ProblemFilters } from "@/components/problems/problem-filters";
import { createClient } from "@/lib/supabase/server";
import type { Problem, ProgressRow } from "@/lib/types";
import { truncate } from "@/lib/utils";

export const metadata = { title: "Problems" };

interface SearchParams {
  difficulty?: string;
  topic?: string;
  q?: string;
}

export default async function ProblemsPage({ searchParams }: { searchParams: SearchParams }) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let query = supabase
    .from("problems")
    .select("id, slug, title, difficulty, tags, statement")
    .order("difficulty", { ascending: true })
    .order("title", { ascending: true });

  if (searchParams.difficulty) query = query.eq("difficulty", searchParams.difficulty);
  if (searchParams.topic) query = query.contains("tags", [searchParams.topic]);
  if (searchParams.q) query = query.ilike("title", `%${searchParams.q}%`);

  const [problemsRes, progressRes] = await Promise.all([
    query,
    supabase.from("user_progress").select("problem_id, solved, attempts").eq("user_id", user!.id),
  ]);

  const problems = (problemsRes.data ?? []) as Pick<
    Problem,
    "id" | "slug" | "title" | "difficulty" | "tags" | "statement"
  >[];
  const progress = (progressRes.data ?? []) as Pick<ProgressRow, "problem_id" | "solved" | "attempts">[];

  const solvedIds = new Set(progress.filter((p) => p.solved).map((p) => p.problem_id));
  const attemptedIds = new Set(progress.filter((p) => p.attempts > 0).map((p) => p.problem_id));

  // Order Easy → Medium → Hard regardless of alphabetical difficulty sort.
  const rank = { Easy: 0, Medium: 1, Hard: 2 } as const;
  problems.sort((a, b) => rank[a.difficulty] - rank[b.difficulty] || a.title.localeCompare(b.title));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Problem bank</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {problems.length} original problems. Pick one and interview against the AI.
        </p>
      </div>

      <ProblemFilters />

      {problems.length === 0 ? (
        <Card>
          <CardContent className="flex h-40 flex-col items-center justify-center gap-1 text-center">
            <p className="font-medium">No problems match those filters</p>
            <p className="text-sm text-muted-foreground">
              Try clearing the search or choosing a different topic.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {problems.map((p) => (
            <Link key={p.id} href={`/problems/${p.slug}`} className="group">
              <Card className="h-full transition-all hover:border-primary/40 hover:shadow-md">
                <CardContent className="flex h-full flex-col p-5">
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="font-semibold leading-snug group-hover:text-primary">
                      {p.title}
                    </h2>
                    <div className="flex shrink-0 items-center gap-2">
                      {solvedIds.has(p.id) && (
                        <CheckCircle2 className="h-4 w-4 text-success" aria-label="Solved" />
                      )}
                      <DifficultyBadge difficulty={p.difficulty} />
                    </div>
                  </div>
                  <p className="mt-2 flex-1 text-sm text-muted-foreground">
                    {truncate(p.statement.replace(/`/g, ""), 140)}
                  </p>
                  <div className="mt-3 flex items-center justify-between">
                    <div className="flex flex-wrap gap-1.5">
                      {p.tags.map((t) => (
                        <Badge key={t} variant="secondary" className="text-[10px]">
                          {t}
                        </Badge>
                      ))}
                    </div>
                    <span className="flex items-center text-xs text-muted-foreground">
                      {attemptedIds.has(p.id) && !solvedIds.has(p.id) ? "Attempted · " : ""}
                      <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
