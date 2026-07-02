import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Bot,
  BrainCircuit,
  Code2,
  MessageSquareQuote,
  Target,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Logo } from "@/components/layout/logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";

const FEATURES = [
  {
    icon: Bot,
    title: "A real interviewer, not an answer machine",
    description:
      "The AI opens by asking for your approach, probes your reasoning with Socratic questions, and never blurts out the solution.",
  },
  {
    icon: BrainCircuit,
    title: "Progressive hint ladder",
    description:
      "Stuck? Hints escalate gently — from a nudge about an edge case to a pseudocode sketch — and every hint affects your score, like it would in real life.",
  },
  {
    icon: Code2,
    title: "Deep code review",
    description:
      "One click analyzes correctness, bugs, missed edge cases, time & space complexity, code quality, and how well you communicated.",
  },
  {
    icon: Target,
    title: "Adaptive practice plan",
    description:
      "Every session updates your per-topic mastery. The app recommends the next problem based on weak topics, recent scores, and difficulty progression.",
  },
  {
    icon: MessageSquareQuote,
    title: "FAANG-calibrated debriefs",
    description:
      "End each session with a scorecard: strengths, weaknesses, complexity feedback, and what a top-tier interviewer would have expected.",
  },
  {
    icon: BarChart3,
    title: "Progress you can see",
    description:
      "Score trends, topic mastery bars, and session history keep your preparation honest week over week.",
  },
];

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur">
        <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between px-4 md:px-8">
          <Logo />
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button variant="ghost" asChild>
              <Link href="/login">Sign in</Link>
            </Button>
            <Button asChild>
              <Link href="/login?mode=signup">Get started</Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="hero-glow">
          <div className="mx-auto flex w-full max-w-6xl flex-col items-center px-4 py-20 text-center md:px-8 md:py-28">
            <Badge variant="secondary" className="mb-5">
              AI-powered technical interview coaching
            </Badge>
            <h1 className="max-w-3xl text-4xl font-bold leading-tight tracking-tight md:text-6xl">
              Practice like it&apos;s the <span className="gradient-text">real interview</span>
            </h1>
            <p className="mt-5 max-w-2xl text-base text-muted-foreground md:text-lg">
              AlgoMentor AI is a senior-engineer interviewer that guides instead of solving. Explain your
              approach, write real code, earn hints — and get the honest, structured feedback that turns
              practice into offers.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button size="lg" asChild>
                <Link href="/login?mode=signup">
                  Start practicing free
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/login">I already have an account</Link>
              </Button>
            </div>

            {/* Mini interview preview */}
            <Card className="mt-14 w-full max-w-2xl text-left shadow-lg">
              <CardContent className="space-y-3 p-5 font-mono text-[13px] leading-relaxed">
                <p className="text-muted-foreground">
                  <span className="mr-2 rounded bg-primary/10 px-1.5 py-0.5 font-sans text-[11px] font-medium text-primary">
                    Interviewer
                  </span>
                  Before you code — what happens to your sliding window when a fourth distinct value
                  shows up?
                </p>
                <p>
                  <span className="mr-2 rounded bg-muted px-1.5 py-0.5 font-sans text-[11px] font-medium">
                    You
                  </span>
                  I&apos;d shrink from the left until only k distinct values remain… decrementing counts
                  as I go.
                </p>
                <p className="text-muted-foreground">
                  <span className="mr-2 rounded bg-primary/10 px-1.5 py-0.5 font-sans text-[11px] font-medium text-primary">
                    Interviewer
                  </span>
                  Good. And when does a value actually leave the window? Walk me through it on
                  [4,4,2,4,3] with k=2.
                </p>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Features */}
        <section className="border-t bg-muted/30">
          <div className="mx-auto w-full max-w-6xl px-4 py-16 md:px-8 md:py-20">
            <h2 className="text-center text-2xl font-bold tracking-tight md:text-3xl">
              Built to make you better, not to give you answers
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-center text-muted-foreground">
              Every part of the product mirrors how strong candidates actually prepare.
            </p>
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((f) => (
                <Card key={f.title} className="transition-shadow hover:shadow-md">
                  <CardContent className="p-6">
                    <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
                      <f.icon className="h-5 w-5 text-primary" />
                    </div>
                    <h3 className="font-semibold">{f.title}</h3>
                    <p className="mt-1.5 text-sm text-muted-foreground">{f.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section>
          <div className="mx-auto w-full max-w-6xl px-4 py-16 md:px-8 md:py-20">
            <h2 className="text-center text-2xl font-bold tracking-tight md:text-3xl">How a session works</h2>
            <div className="mt-10 grid gap-8 md:grid-cols-3">
              {[
                {
                  step: "01",
                  title: "Pick a problem",
                  text: "Ten original problems across arrays, graphs, DP, sliding window and more — each with constraints, examples, and starter code in Python or JavaScript.",
                },
                {
                  step: "02",
                  title: "Interview live",
                  text: "Explain your approach first. Code in a Monaco editor while the AI interviewer questions, hints, and reviews — exactly like the real thing.",
                },
                {
                  step: "03",
                  title: "Get your scorecard",
                  text: "A structured report scores correctness, complexity, and communication, then tells you what to review and which problem to try next.",
                },
              ].map((s) => (
                <div key={s.step} className="relative">
                  <span className="text-4xl font-bold text-primary/15">{s.step}</span>
                  <h3 className="mt-2 font-semibold">{s.title}</h3>
                  <p className="mt-1.5 text-sm text-muted-foreground">{s.text}</p>
                </div>
              ))}
            </div>
            <div className="mt-14 flex justify-center">
              <Button size="lg" asChild>
                <Link href="/login?mode=signup">
                  Run your first mock interview
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-3 px-4 py-6 text-sm text-muted-foreground md:flex-row md:px-8">
          <Logo />
          <p>Original practice problems · Built with Next.js, Supabase & the Vercel AI SDK</p>
        </div>
      </footer>
    </div>
  );
}
