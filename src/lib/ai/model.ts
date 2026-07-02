import { createAnthropic } from "@ai-sdk/anthropic";

const anthropic = createAnthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

/** The model used for all interviewer features. Override via ANTHROPIC_MODEL. */
export function interviewerModel() {
  return anthropic(process.env.ANTHROPIC_MODEL ?? "claude-sonnet-4-5");
}
