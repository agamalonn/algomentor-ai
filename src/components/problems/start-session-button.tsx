"use client";

import * as React from "react";
import { useFormStatus } from "react-dom";
import { Loader2, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { startSession } from "@/lib/actions";

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="lg" className="w-full" disabled={pending}>
      {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
      {pending ? "Preparing your interviewer…" : label}
    </Button>
  );
}

export function StartSessionButton({
  problemId,
  label = "Start interview session",
}: {
  problemId: string;
  label?: string;
}) {
  const action = startSession.bind(null, problemId);
  return (
    <form action={action}>
      <SubmitButton label={label} />
    </form>
  );
}
