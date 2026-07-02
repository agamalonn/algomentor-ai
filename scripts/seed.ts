/**
 * Seed the Supabase `problems` table with the AlgoMentor AI problem bank.
 *
 * Usage:
 *   1. Copy .env.example → .env.local and fill in the Supabase values
 *      (requires SUPABASE_SERVICE_ROLE_KEY — the anon key cannot write problems).
 *   2. npm run seed
 *
 * The script upserts by slug, so it is safe to run repeatedly.
 */
import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";
import { PROBLEMS } from "../src/lib/data/problems";

config({ path: ".env.local" });
config({ path: ".env" });

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
  console.error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.\n" +
      "Copy .env.example to .env.local and fill in your Supabase credentials."
  );
  process.exit(1);
}

const supabase = createClient(url, serviceKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

async function main() {
  console.log(`Seeding ${PROBLEMS.length} problems…`);

  const rows = PROBLEMS.map((p) => ({
    slug: p.slug,
    title: p.title,
    difficulty: p.difficulty,
    tags: p.tags,
    statement: p.statement,
    examples: p.examples,
    constraints: p.constraints,
    starter_code: p.starter_code,
    expected_approach: p.expected_approach,
    expected_time_complexity: p.expected_time_complexity,
    expected_space_complexity: p.expected_space_complexity,
    common_mistakes: p.common_mistakes,
    follow_up_questions: p.follow_up_questions,
  }));

  const { data, error } = await supabase
    .from("problems")
    .upsert(rows, { onConflict: "slug" })
    .select("slug, title, difficulty");

  if (error) {
    console.error("Seed failed:", error.message);
    process.exit(1);
  }

  for (const row of data ?? []) {
    console.log(`  ✓ [${row.difficulty.padEnd(6)}] ${row.title} (${row.slug})`);
  }
  console.log("Done.");
}

main();
