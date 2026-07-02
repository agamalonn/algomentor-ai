import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface TrendPoint {
  score: number;
  label: string;
}

/** Dependency-free SVG line chart of recent session scores. */
export function ScoreTrend({ points }: { points: TrendPoint[] }) {
  const width = 560;
  const height = 180;
  const padX = 14;
  const padY = 18;

  const n = points.length;
  const xFor = (i: number) => (n === 1 ? width / 2 : padX + (i * (width - 2 * padX)) / (n - 1));
  const yFor = (score: number) => padY + (1 - score / 100) * (height - 2 * padY);

  const path = points.map((p, i) => `${i === 0 ? "M" : "L"}${xFor(i).toFixed(1)},${yFor(p.score).toFixed(1)}`).join(" ");
  const areaPath =
    n > 1
      ? `${path} L${xFor(n - 1).toFixed(1)},${height - padY} L${xFor(0).toFixed(1)},${height - padY} Z`
      : "";

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">Progress over time</CardTitle>
        <CardDescription>Final scores from your most recent completed sessions</CardDescription>
      </CardHeader>
      <CardContent>
        {n === 0 ? (
          <div className="flex h-[180px] items-center justify-center text-sm text-muted-foreground">
            Complete your first session to start the trend line.
          </div>
        ) : (
          <svg viewBox={`0 0 ${width} ${height}`} className="w-full" role="img" aria-label="Score trend chart">
            <defs>
              <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity="0.25" />
                <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity="0" />
              </linearGradient>
            </defs>
            {[25, 50, 75].map((g) => (
              <line
                key={g}
                x1={padX}
                x2={width - padX}
                y1={yFor(g)}
                y2={yFor(g)}
                stroke="hsl(var(--border))"
                strokeDasharray="4 6"
                strokeWidth="1"
              />
            ))}
            {areaPath && <path d={areaPath} fill="url(#trendFill)" />}
            <path d={path} fill="none" stroke="hsl(var(--primary))" strokeWidth="2.5" strokeLinecap="round" />
            {points.map((p, i) => (
              <g key={i}>
                <circle cx={xFor(i)} cy={yFor(p.score)} r="4" fill="hsl(var(--primary))" />
                <circle cx={xFor(i)} cy={yFor(p.score)} r="8" fill="hsl(var(--primary))" fillOpacity="0.15" />
                <title>{`${p.label}: ${p.score}`}</title>
              </g>
            ))}
          </svg>
        )}
      </CardContent>
    </Card>
  );
}
