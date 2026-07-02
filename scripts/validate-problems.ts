/**
 * Sanity-check the problem bank: required fields, unique slugs, valid tags,
 * both starter languages present. Run with `npm run validate:problems`.
 */
import { PROBLEMS } from "../src/lib/data/problems";
import { ALL_TOPICS, DIFFICULTIES } from "../src/lib/types";

let failures = 0;

function assert(cond: boolean, message: string) {
  if (!cond) {
    failures++;
    console.error(`  ✗ ${message}`);
  }
}

const slugs = new Set<string>();

for (const p of PROBLEMS) {
  const label = p.slug || p.title || "<unnamed>";
  assert(!!p.slug && /^[a-z0-9-]+$/.test(p.slug), `${label}: slug must be kebab-case`);
  assert(!slugs.has(p.slug), `${label}: duplicate slug`);
  slugs.add(p.slug);

  assert(p.title.length > 3, `${label}: title too short`);
  assert(DIFFICULTIES.includes(p.difficulty), `${label}: invalid difficulty '${p.difficulty}'`);
  assert(p.tags.length >= 1, `${label}: needs at least one tag`);
  for (const tag of p.tags) {
    assert((ALL_TOPICS as readonly string[]).includes(tag), `${label}: unknown tag '${tag}'`);
  }
  assert(p.statement.length > 100, `${label}: statement suspiciously short`);
  assert(p.examples.length >= 2, `${label}: needs at least two examples`);
  for (const ex of p.examples) {
    assert(!!ex.input && !!ex.output, `${label}: example missing input/output`);
  }
  assert(p.constraints.length > 0, `${label}: missing constraints`);
  assert(p.starter_code.python.includes("def "), `${label}: python starter missing def`);
  assert(p.starter_code.javascript.includes("function "), `${label}: js starter missing function`);
  assert(p.expected_approach.length > 40, `${label}: expected approach too short`);
  assert(p.expected_time_complexity.startsWith("O("), `${label}: time complexity should be big-O`);
  assert(p.expected_space_complexity.length > 0, `${label}: missing space complexity`);
  assert(p.common_mistakes.length >= 3, `${label}: needs >= 3 common mistakes`);
  assert(p.follow_up_questions.length >= 2, `${label}: needs >= 2 follow-ups`);
}

const byDifficulty = PROBLEMS.reduce<Record<string, number>>((acc, p) => {
  acc[p.difficulty] = (acc[p.difficulty] ?? 0) + 1;
  return acc;
}, {});
const coveredTopics = new Set(PROBLEMS.flatMap((p) => p.tags));

console.log(`Problems: ${PROBLEMS.length}`);
console.log(`Difficulty spread:`, byDifficulty);
console.log(`Topics covered: ${coveredTopics.size}/${ALL_TOPICS.length}`);
for (const topic of ALL_TOPICS) {
  assert(coveredTopics.has(topic), `topic '${topic}' has no problems`);
}

if (failures > 0) {
  console.error(`\n${failures} validation failure(s).`);
  process.exit(1);
}
console.log("All problems valid ✓");
