"use client";

import * as React from "react";
import { Bot, Bug, Eye, Lightbulb, SendHorizonal, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { AnalysisCard } from "@/components/session/analysis-card";
import { Markdown } from "@/components/session/markdown";
import type { UiMessage } from "@/components/session/session-client";
import { cn } from "@/lib/utils";

export function ChatPanel({
  messages,
  streaming,
  onSend,
  onHint,
  onExplain,
  onSolution,
  busy,
}: {
  messages: UiMessage[];
  streaming: boolean;
  onSend: (text: string) => void;
  onHint: () => void;
  onExplain: () => void;
  onSolution: () => void;
  busy: boolean;
}) {
  const [input, setInput] = React.useState("");
  const scrollRef = React.useRef<HTMLDivElement>(null);

  const lastContentLength = messages.length
    ? messages[messages.length - 1].content.length
    : 0;

  React.useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages.length, lastContentLength]);

  function submit() {
    const text = input.trim();
    if (!text || busy) return;
    setInput("");
    onSend(text);
  }

  return (
    <div className="flex h-full flex-col">
      {/* Messages */}
      <div ref={scrollRef} className="thin-scrollbar min-h-0 flex-1 space-y-4 overflow-y-auto p-4">
        {messages.map((m) => (
          <div key={m.id} className={cn("flex gap-2.5", m.role === "user" && "flex-row-reverse")}>
            <div
              className={cn(
                "flex h-7 w-7 shrink-0 items-center justify-center rounded-full",
                m.role === "assistant" ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground"
              )}
            >
              {m.role === "assistant" ? <Bot className="h-4 w-4" /> : <User className="h-4 w-4" />}
            </div>
            <div className={cn("min-w-0 max-w-[85%]", m.role === "user" && "flex justify-end")}>
              {m.analysis ? (
                <AnalysisCard analysis={m.analysis} />
              ) : m.role === "assistant" ? (
                m.content ? (
                  <Markdown content={m.content} />
                ) : (
                  <TypingDots />
                )
              ) : (
                <div className="rounded-lg bg-primary px-3 py-2 text-sm text-primary-foreground">
                  <p className="whitespace-pre-wrap">{m.content}</p>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Quick actions */}
      <div className="flex flex-wrap items-center gap-1.5 border-t px-3 pt-2">
        <Button variant="outline" size="sm" onClick={onHint} disabled={busy} className="h-7 text-xs">
          <Lightbulb className="h-3.5 w-3.5 text-warning" />
          Ask for a hint
        </Button>
        <Button variant="outline" size="sm" onClick={onExplain} disabled={busy} className="h-7 text-xs">
          <Bug className="h-3.5 w-3.5 text-destructive" />
          Explain my mistake
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={onSolution}
          disabled={busy}
          className="h-7 text-xs text-muted-foreground"
          title="Not encouraged — this will hurt your score"
        >
          <Eye className="h-3.5 w-3.5" />
          Show solution
        </Button>
      </div>

      {/* Input */}
      <div className="flex items-end gap-2 p-3">
        <Textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              submit();
            }
          }}
          placeholder={streaming ? "Interviewer is typing…" : "Explain your thinking, ask questions…"}
          className="max-h-32 min-h-[42px] resize-none"
          rows={1}
          disabled={busy}
        />
        <Button size="icon" onClick={submit} disabled={busy || !input.trim()} aria-label="Send message">
          <SendHorizonal className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

function TypingDots() {
  return (
    <div className="flex items-center gap-1 py-2" aria-label="Interviewer is typing">
      <span className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-muted-foreground" />
      <span className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-muted-foreground [animation-delay:200ms]" />
      <span className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-muted-foreground [animation-delay:400ms]" />
    </div>
  );
}
