import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { TopicStat } from "@/lib/types";
import { cn } from "@/lib/utils";

function barColor(mastery: number) {
  if (mastery >= 75) return "bg-success";
  if (mastery >= 50) return "bg-warning";
  return "bg-destructive";
}

export function TopicMastery({ stats }: { stats: TopicStat[] }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">Topic mastery</CardTitle>
        <CardDescription>Strongest at the top — weakest topics are what we recommend next</CardDescription>
      </CardHeader>
      <CardContent>
        {stats.length === 0 ? (
          <div className="flex h-[160px] items-center justify-center text-center text-sm text-muted-foreground">
            No topic data yet.
            <br />
            Finish a session to build your mastery profile.
          </div>
        ) : (
          <ul className="space-y-3.5">
            {stats.map((s) => (
              <li key={s.topic}>
                <div className="mb-1 flex items-center justify-between text-sm">
                  <span className="font-medium">{s.topic}</span>
                  <span className={cn("tabular-nums text-muted-foreground")}>{s.mastery}%</span>
                </div>
                <Progress value={s.mastery} indicatorClassName={barColor(s.mastery)} />
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
