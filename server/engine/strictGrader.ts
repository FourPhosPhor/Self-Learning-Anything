import { FinalVerdict, GraderOutput } from "../types/topicPack";

/**
 * Deterministic local anti-sycophancy gate.
 * Even if the LLM hallucinates llm_verdict="pass", this function verifies:
 * 1. Zero detected misconceptions
 * 2. Not flagged as vague/handwavy
 * 3. Every required rubric point has a non-empty verbatim_quote actually present in userAnswer
 * 4. Level 5 checks require teachable_clarity === true
 */
export function enforceStrictVerdict(
  graderOut: GraderOutput,
  userAnswer: string,
  requiredPointIds: string[],
  isLevel5Check: boolean
): FinalVerdict {
  const normalizedAnswer = normalizeForQuoteCheck(userAnswer);
  let metCount = 0;

  for (const pid of requiredPointIds) {
    const check = graderOut.rubric_checks.find((c) => c.point_id === pid);
    if (!check || !check.met) continue;

    const quote = normalizeForQuoteCheck(check.verbatim_quote || "");
    if (quote.length >= 2 && normalizedAnswer.includes(quote)) {
      metCount += 1;
    }
  }

  if (
    Array.isArray(graderOut.detected_misconceptions) &&
    graderOut.detected_misconceptions.length > 0
  ) {
    return "wrong";
  }

  if (graderOut.is_vague_or_handwavy || graderOut.matched_vague_trap) {
    return "vague";
  }

  if (metCount === 0) {
    return "wrong";
  }

  if (metCount < requiredPointIds.length) {
    return "partial";
  }

  if (isLevel5Check && !graderOut.teachable_clarity) {
    return "partial";
  }

  return "pass";
}

function normalizeForQuoteCheck(text: string): string {
  return text
    .toLowerCase()
    .replace(/[\s，。、“”‘’：；？！,.!?"'()（）\-—]/g, "");
}

/**
 * Extracts and parses JSON from an LLM response, tolerating markdown code fences
 * or thinking tags (<think>...</think>) emitted by reasoning models like DeepSeek-R1.
 */
export function parseGraderJson(rawContent: string): GraderOutput {
  const cleaned = rawContent
    .replace(/<think>[\s\S]*?<\/think>/gi, "")
    .trim();

  const fenceMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenceMatch ? fenceMatch[1].trim() : cleaned;

  const firstBrace = candidate.indexOf("{");
  const lastBrace = candidate.lastIndexOf("}");
  if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) {
    throw new Error("Grader did not return a valid JSON object.");
  }

  const parsed = JSON.parse(candidate.slice(firstBrace, lastBrace + 1));

  return {
    rubric_checks: Array.isArray(parsed.rubric_checks)
      ? parsed.rubric_checks
      : [],
    matched_vague_trap:
      typeof parsed.matched_vague_trap === "string" &&
      parsed.matched_vague_trap.trim().length > 0
        ? parsed.matched_vague_trap.trim()
        : null,
    detected_misconceptions: Array.isArray(parsed.detected_misconceptions)
      ? parsed.detected_misconceptions.filter(
          (x: unknown) => typeof x === "string" && x.trim().length > 0
        )
      : [],
    is_vague_or_handwavy: Boolean(parsed.is_vague_or_handwavy),
    teachable_clarity: Boolean(parsed.teachable_clarity),
    llm_verdict: normalizeVerdict(parsed.llm_verdict),
  };
}

function normalizeVerdict(val: unknown): FinalVerdict {
  if (val === "pass" || val === "partial" || val === "vague" || val === "wrong") {
    return val;
  }
  return "wrong";
}
