"use client";

import { AlertTriangle, Bug, CheckCircle2, Clock, Database, MessageSquareQuote, Sparkles } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import type { CodeAnalysis } from "@/lib/types";
import { cn, scoreTone } from "@/lib/utils";

const TONE_TEXT = {
  success: "text-success",
  warning: "text-warning",
  destructive: "text-destructive",
} as const;

const TONE_BG = {
  success: "bg-success/10 border-success/30",
  warning: "bg-warning/10 border-warning/30",
  destructive: "bg-destructive/10 border-destructive/30",
} as const;

export function AnalysisCard({ analysis }: { analysis: CodeAnalysis }) {
  const tone = scoreTone(analysis.score);

  return (
    <div className={cn("rounded-lg border p-4", TONE_BG[tone])}>
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-semibold">Code review</p>
        <p className={cn("text-xl font-bold tabular-nums", TONE_TEXT[tone])}>
          {analysis.score}
          <span className="text-xs font-normal text-muted-foreground">/100</span>
        </p>
      </div>

      <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted-foreground">
        <span>Correctness {analysis.correctnessScore}</span>
        <span>Complexity {analysis.complexityScore}</span>
        <span>Communication {analysis.communicationScore}</span>
      </div>

      <p className="mt-3 text-sm leading-relaxed">{analysis.summary}</p>

      <Separator className="my-3" />

      <div className="space-y-3 text-[13px]">
        <Section icon={CheckCircle2} title="Correctness" body={analysis.correctness} />

        {analysis.bugs.length > 0 && (
          <ListSection icon={Bug} title="Possible bugs" items={analysis.bugs} />
        )}
        {analysis.edgeCases.length > 0 && (
          <ListSection icon={AlertTriangle} title="Missing edge cases" items={analysis.edgeCases} />
        )}

        <div className="grid gap-2 sm:grid-cols-2">
          <div className="rounded-md border bg-background/60 p-2.5">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
              <Clock className="h-3.5 w-3.5" /> Time
            </p>
            <p className="mt-1 font-mono text-xs">{analysis.timeComplexity}</p>
          </div>
          <div className="rounded-md border bg-background/60 p-2.5">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
              <Database className="h-3.5 w-3.5" /> Space
            </p>
            <p className="mt-1 font-mono text-xs">{analysis.spaceComplexity}</p>
          </div>
        </div>

        <Section icon={Sparkles} title="Code quality" body={analysis.codeQuality} />
        <Section icon={MessageSquareQuote} title="Interview communication" body={analysis.interviewFeedback} />
      </div>

      <div className="mt-3 rounded-md border border-primary/30 bg-primary/5 p-2.5 text-[13px]">
        <span className="font-semibold text-primary">Next step: </span>
        {analysis.nextHint}
      </div>
    </div>
  );
}

function Section({
  icon: Icon,
  title,
  body,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  body: string;
}) {
  return (
    <div>
      <p className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
        <Icon className="h-3.5 w-3.5" /> {title}
      </p>
      <p className="mt-1 leading-relaxed">{body}</p>
    </div>
  );
}

function ListSection({
  icon: Icon,
  title,
  items,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  items: string[];
}) {
  return (
    <div>
      <p className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
        <Icon className="h-3.5 w-3.5" /> {title}
      </p>
      <ul className="mt-1 space-y-1">
        {items.map((item, i) => (
          <li key={i} className="flex gap-2 leading-relaxed">
            <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-current opacity-60" />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
