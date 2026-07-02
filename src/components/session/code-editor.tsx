"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import { useTheme } from "next-themes";
import { Loader2, RotateCcw, SearchCode } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { LANGUAGE_LABELS, LANGUAGES, type Language } from "@/lib/types";

const MonacoEditor = dynamic(() => import("@monaco-editor/react"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
      Loading editor…
    </div>
  ),
});

export function CodeEditor({
  code,
  language,
  onCodeChange,
  onLanguageChange,
  onReset,
  onAnalyze,
  analyzing,
  disabled,
}: {
  code: string;
  language: Language;
  onCodeChange: (code: string) => void;
  onLanguageChange: (lang: Language) => void;
  onReset: () => void;
  onAnalyze: () => void;
  analyzing: boolean;
  disabled: boolean;
}) {
  const { resolvedTheme } = useTheme();

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between gap-2 border-b px-3 py-2">
        <div className="flex items-center gap-2">
          <Select value={language} onValueChange={(v) => onLanguageChange(v as Language)}>
            <SelectTrigger className="h-8 w-[130px] text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {LANGUAGES.map((lang) => (
                <SelectItem key={lang} value={lang}>
                  {LANGUAGE_LABELS[lang]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button variant="ghost" size="sm" onClick={onReset} title="Reset to starter code">
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </Button>
        </div>
        <Button size="sm" onClick={onAnalyze} disabled={analyzing || disabled}>
          {analyzing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <SearchCode className="h-3.5 w-3.5" />}
          {analyzing ? "Reviewing…" : "Analyze code"}
        </Button>
      </div>
      <div className="min-h-0 flex-1">
        <MonacoEditor
          height="100%"
          language={language}
          value={code}
          onChange={(value) => onCodeChange(value ?? "")}
          theme={resolvedTheme === "dark" ? "vs-dark" : "light"}
          options={{
            fontSize: 13.5,
            fontFamily: "'JetBrains Mono', 'Fira Code', Menlo, Consolas, monospace",
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            automaticLayout: true,
            tabSize: language === "python" ? 4 : 2,
            wordWrap: "on",
            padding: { top: 12 },
            renderLineHighlight: "gutter",
            smoothScrolling: true,
          }}
        />
      </div>
    </div>
  );
}
