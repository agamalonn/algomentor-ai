"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Code2, Eye, FileText, Flag, Lightbulb, Loader2, MessageSquare, Timer } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import { ChatPanel } from "@/components/session/chat-panel";
import { CodeEditor } from "@/components/session/code-editor";
import { ProblemPanel } from "@/components/session/problem-panel";
import { DifficultyBadge } from "@/components/shared/difficulty-badge";
import { consumeTextStream, readErrorMessage } from "@/lib/stream";
import type { ChatAction, ChatMessageRow, CodeAnalysis, Language, PublicProblem } from "@/lib/types";
import { cn } from "@/lib/utils";

export interface UiMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  analysis?: CodeAnalysis;
}

type MobileTab = "problem" | "code" | "chat";

let localId = 0;
const nextId = () => `local-${++localId}`;

export function SessionClient({
  sessionId,
  startedAt,
  initialHintsUsed,
  initialSolutionRevealed,
  problem,
  initialMessages,
  preferredLanguage,
}: {
  sessionId: string;
  startedAt: string;
  initialHintsUsed: number;
  initialSolutionRevealed: boolean;
  problem: PublicProblem;
  initialMessages: ChatMessageRow[];
  preferredLanguage: Language;
}) {
  const router = useRouter();

  const [language, setLanguage] = React.useState<Language>(preferredLanguage);
  const [codeByLang, setCodeByLang] = React.useState<Record<Language, string>>({
    python: problem.starter_code.python,
    javascript: problem.starter_code.javascript,
  });
  const code = codeByLang[language];

  const [messages, setMessages] = React.useState<UiMessage[]>(
    initialMessages.map((m) => ({ id: m.id, role: m.role, content: m.content }))
  );
  const [streaming, setStreaming] = React.useState(false);
  const [analyzing, setAnalyzing] = React.useState(false);
  const [ending, setEnding] = React.useState(false);
  const [hintsUsed, setHintsUsed] = React.useState(initialHintsUsed);
  const [solutionRevealed, setSolutionRevealed] = React.useState(initialSolutionRevealed);
  const [showSolutionDialog, setShowSolutionDialog] = React.useState(false);
  const [showEndDialog, setShowEndDialog] = React.useState(false);
  const [mobileTab, setMobileTab] = React.useState<MobileTab>("problem");

  const kickoffSent = React.useRef(false);
  const storageKey = React.useCallback(
    (lang: Language) => `algomentor:${sessionId}:${lang}`,
    [sessionId]
  );

  // Restore drafted code after mount (avoids SSR hydration mismatch).
  React.useEffect(() => {
    setCodeByLang((prev) => {
      const restored = { ...prev };
      for (const lang of ["python", "javascript"] as Language[]) {
        const saved = window.localStorage.getItem(storageKey(lang));
        if (saved) restored[lang] = saved;
      }
      return restored;
    });
  }, [storageKey]);

  function updateCode(next: string) {
    setCodeByLang((prev) => ({ ...prev, [language]: next }));
    try {
      window.localStorage.setItem(storageKey(language), next);
    } catch {
      /* storage full/unavailable — drafts just won't persist */
    }
  }

  function resetCode() {
    setCodeByLang((prev) => ({ ...prev, [language]: problem.starter_code[language] }));
    try {
      window.localStorage.removeItem(storageKey(language));
    } catch {
      /* noop */
    }
  }

  const busy = streaming || analyzing || ending;

  const runChat = React.useCallback(
    async (action: ChatAction, userText?: string) => {
      if (streaming || analyzing || ending) return;

      const optimistic: UiMessage[] = [];
      if (userText) optimistic.push({ id: nextId(), role: "user", content: userText });
      const assistantId = nextId();
      optimistic.push({ id: assistantId, role: "assistant", content: "" });
      setMessages((prev) => [...prev, ...optimistic]);
      setStreaming(true);

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sessionId,
            action,
            content: userText,
            code: codeByLang[language],
            language,
          }),
        });

        if (!res.ok) throw new Error(await readErrorMessage(res));

        await consumeTextStream(res, (chunk) => {
          setMessages((prev) =>
            prev.map((m) => (m.id === assistantId ? { ...m, content: m.content + chunk } : m))
          );
        });

        if (action === "hint") setHintsUsed((h) => h + 1);
        if (action === "solution") setSolutionRevealed(true);
      } catch (err) {
        setMessages((prev) => prev.filter((m) => m.id !== assistantId));
        toast.error(err instanceof Error ? err.message : "The interviewer is unavailable right now.");
      } finally {
        setStreaming(false);
      }
    },
    [streaming, analyzing, ending, sessionId, codeByLang, language]
  );

  // Interviewer opens the session.
  React.useEffect(() => {
    if (initialMessages.length === 0 && !kickoffSent.current) {
      kickoffSent.current = true;
      void runChat("kickoff");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleAnalyze() {
    if (busy) return;
    if (!code.trim()) {
      toast.error("Write some code first — then I'll review it.");
      return;
    }
    setMessages((prev) => [
      ...prev,
      { id: nextId(), role: "user", content: "I'd like a review of my current code." },
    ]);
    setAnalyzing(true);
    try {
      const res = await fetch("/api/analyze-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, code, language }),
      });
      if (!res.ok) throw new Error(await readErrorMessage(res));
      const data = (await res.json()) as { analysis: CodeAnalysis };
      setMessages((prev) => [
        ...prev,
        { id: nextId(), role: "assistant", content: "", analysis: data.analysis },
      ]);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Code analysis failed.");
    } finally {
      setAnalyzing(false);
    }
  }

  async function handleEndSession() {
    setEnding(true);
    try {
      const res = await fetch("/api/end-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, code, language }),
      });
      if (!res.ok) throw new Error(await readErrorMessage(res));
      for (const lang of ["python", "javascript"] as Language[]) {
        try {
          window.localStorage.removeItem(storageKey(lang));
        } catch {
          /* noop */
        }
      }
      router.push(`/history/${sessionId}`);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not end the session.");
      setEnding(false);
      setShowEndDialog(false);
    }
  }

  const chatPanel = (
    <ChatPanel
      messages={messages}
      streaming={streaming}
      busy={busy}
      onSend={(text) => void runChat("chat", text)}
      onHint={() => void runChat("hint", "Could I get a hint?")}
      onExplain={() =>
        void runChat("explain", "Can you explain what's wrong with my current approach?")
      }
      onSolution={() => setShowSolutionDialog(true)}
    />
  );

  const editorPanel = (
    <CodeEditor
      code={code}
      language={language}
      onCodeChange={updateCode}
      onLanguageChange={setLanguage}
      onReset={resetCode}
      onAnalyze={() => void handleAnalyze()}
      analyzing={analyzing}
      disabled={busy}
    />
  );

  return (
    <div className="flex h-screen flex-col">
      {/* Header */}
      <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b px-4">
        <div className="flex min-w-0 items-center gap-3">
          <Button variant="ghost" size="icon" asChild className="shrink-0">
            <Link href="/dashboard" aria-label="Back to dashboard">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{problem.title}</p>
            <p className="text-[11px] text-muted-foreground">Live interview session</p>
          </div>
          <DifficultyBadge difficulty={problem.difficulty} />
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="hidden gap-1 sm:inline-flex">
            <Lightbulb className="h-3 w-3 text-warning" />
            {hintsUsed} hint{hintsUsed === 1 ? "" : "s"}
          </Badge>
          <Badge variant="secondary" className="hidden gap-1 sm:inline-flex">
            <Timer className="h-3 w-3" />
            <ElapsedTime since={startedAt} />
          </Badge>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowEndDialog(true)}
            disabled={ending}
            className="border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive"
          >
            {ending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Flag className="h-3.5 w-3.5" />}
            End session
          </Button>
        </div>
      </header>

      {/* Mobile tab switcher */}
      <div className="flex border-b lg:hidden">
        {(
          [
            { key: "problem", label: "Problem", icon: FileText },
            { key: "code", label: "Code", icon: Code2 },
            { key: "chat", label: "Interviewer", icon: MessageSquare },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            onClick={() => setMobileTab(tab.key)}
            className={cn(
              "flex flex-1 items-center justify-center gap-1.5 py-2.5 text-xs font-medium transition-colors",
              mobileTab === tab.key
                ? "border-b-2 border-primary text-primary"
                : "text-muted-foreground"
            )}
          >
            <tab.icon className="h-3.5 w-3.5" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Desktop: resizable 3-panel layout */}
      <div className="hidden min-h-0 flex-1 lg:block">
        <ResizablePanelGroup direction="horizontal">
          <ResizablePanel defaultSize={27} minSize={20} maxSize={40}>
            <ProblemPanel problem={problem} />
          </ResizablePanel>
          <ResizableHandle withHandle />
          <ResizablePanel defaultSize={73}>
            <ResizablePanelGroup direction="vertical">
              <ResizablePanel defaultSize={58} minSize={30}>
                {editorPanel}
              </ResizablePanel>
              <ResizableHandle withHandle />
              <ResizablePanel defaultSize={42} minSize={20}>
                {chatPanel}
              </ResizablePanel>
            </ResizablePanelGroup>
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>

      {/* Mobile: single panel at a time */}
      <div className="min-h-0 flex-1 lg:hidden">
        {mobileTab === "problem" && <ProblemPanel problem={problem} />}
        {mobileTab === "code" && editorPanel}
        {mobileTab === "chat" && chatPanel}
      </div>

      {/* Show-solution confirmation */}
      <Dialog open={showSolutionDialog} onOpenChange={setShowSolutionDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Eye className="h-4 w-4" /> Reveal the full solution?
            </DialogTitle>
            <DialogDescription>
              In a real interview there&apos;s no answer key. Revealing the solution marks this problem as
              not solved independently and applies a significant score penalty. Consider asking for one
              more hint instead.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowSolutionDialog(false)}>
              Keep trying
            </Button>
            <Button
              variant="ghost"
              className="text-muted-foreground"
              onClick={() => {
                setShowSolutionDialog(false);
                void runChat("solution", "Please show me the full solution.");
              }}
            >
              Show solution anyway
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* End-session confirmation */}
      <Dialog open={showEndDialog} onOpenChange={(open) => !ending && setShowEndDialog(open)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Flag className="h-4 w-4" /> End this session?
            </DialogTitle>
            <DialogDescription>
              Your interviewer will write a full debrief: final score, strengths, weaknesses, and what to
              practice next. You used {hintsUsed} hint{hintsUsed === 1 ? "" : "s"}
              {solutionRevealed ? " and revealed the solution" : ""}.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEndDialog(false)} disabled={ending}>
              Keep practicing
            </Button>
            <Button onClick={() => void handleEndSession()} disabled={ending}>
              {ending && <Loader2 className="h-4 w-4 animate-spin" />}
              {ending ? "Writing your report…" : "End & get report"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function ElapsedTime({ since }: { since: string }) {
  const [now, setNow] = React.useState(() => Date.now());

  React.useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const totalSec = Math.max(0, Math.floor((now - new Date(since).getTime()) / 1000));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;

  return (
    <span className="tabular-nums">
      {h > 0 ? `${h}:` : ""}
      {String(m).padStart(2, "0")}:{String(s).padStart(2, "0")}
    </span>
  );
}
