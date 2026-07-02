import { Badge } from "@/components/ui/badge";
import type { Difficulty } from "@/lib/types";

const VARIANT_BY_DIFFICULTY = {
  Easy: "success",
  Medium: "warning",
  Hard: "destructive",
} as const;

export function DifficultyBadge({ difficulty }: { difficulty: Difficulty }) {
  return <Badge variant={VARIANT_BY_DIFFICULTY[difficulty]}>{difficulty}</Badge>;
}
