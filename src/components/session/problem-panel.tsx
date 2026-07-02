"use client";

import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { DifficultyBadge } from "@/components/shared/difficulty-badge";
import type { PublicProblem } from "@/lib/types";

export function ProblemPanel({ problem }: { problem: PublicProblem }) {
  return (
    <div className="thin-scrollbar h-full overflow-y-auto p-4">
      <div className="space-y-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-bold leading-snug">{problem.title}</h2>
            <DifficultyBadge difficulty={problem.difficulty} />
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {problem.tags.map((t) => (
              <Badge key={t} variant="secondary" className="text-[10px]">
                {t}
              </Badge>
            ))}
          </div>
        </div>

        <Separator />

        <p className="whitespace-pre-line text-[13.5px] leading-relaxed">{problem.statement}</p>

        <div>
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Examples
          </h3>
          <div className="space-y-2.5">
            {problem.examples.map((ex, i) => (
              <div key={i} className="rounded-md border bg-muted/40 p-3 font-mono text-xs leading-relaxed">
                <p>
                  <span className="font-semibold text-muted-foreground">Input: </span>
                  {ex.input}
                </p>
                <p className="mt-0.5">
                  <span className="font-semibold text-muted-foreground">Output: </span>
                  {ex.output}
                </p>
                {ex.explanation && (
                  <p className="mt-1.5 font-sans text-muted-foreground">{ex.explanation}</p>
                )}
              </div>
            ))}
          </div>
        </div>

        <div>
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Constraints
          </h3>
          <ul className="space-y-1 font-mono text-xs">
            {problem.constraints.split("\n").map((c, i) => (
              <li key={i} className="flex gap-1.5">
                <span className="text-primary">▸</span>
                {c}
              </li>
            ))}
          </ul>
        </div>

        <Separator />
        <p className="pb-2 text-xs italic text-muted-foreground">
          Talk through your approach before coding — your interviewer is listening.
        </p>
      </div>
    </div>
  );
}
