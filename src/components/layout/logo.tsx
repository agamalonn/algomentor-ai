import Link from "next/link";
import { Braces } from "lucide-react";
import { cn } from "@/lib/utils";

export function Logo({ href = "/", className }: { href?: string; className?: string }) {
  return (
    <Link href={href} className={cn("flex items-center gap-2.5 font-semibold", className)}>
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-sm">
        <Braces className="h-4 w-4" />
      </span>
      <span className="text-[15px] tracking-tight">
        AlgoMentor <span className="text-primary">AI</span>
      </span>
    </Link>
  );
}
