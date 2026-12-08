import {
  AppSettings,
  FinalVerdict,
  GraderOutput,
  RubricPoint,
  TopicPack,
} from "../types/topicPack";
import {
  buildGraderUserPrompt,
  GRADER_SYSTEM_PROMPT,
} from "./prompts";
import { enforceStrictVerdict, parseGraderJson } from "./strictGrader";

interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

async function callOpenAiCompatible(params: {
  baseUrl: string;
  apiKey: string;
  model: string;
  messages: ChatMessage[];
  temperature: number;
}): Promise<string> {
  if (!params.apiKey.trim()) {
    throw new Error("请先在「设置」页或服务器 .env 填入 OpenAI 兼容接口的 API Key。");
  }

  const endpoint = `${params.baseUrl.replace(/\/+$/, "")}/chat/completions`;
  const resp = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${params.apiKey.trim()}`,
    },
    body: JSON.stringify({
      model: params.model,
      temperature: params.temperature,
      messages: params.messages,
    }),
  });

  if (!resp.ok) {
    const errText = await resp.text().catch(() => "");
    throw new Error(`LLM API 请求失败 (${resp.status}): ${errText.slice(0, 200)}`);
  }

  const data = await resp.json();
  const content = data?.choices?.[0]?.message?.content;
  if (typeof content !== "string" || !content.trim()) {
    throw new Error("LLM 返回内容为空。");
  }
  return content.trim();
}

export async function runStrictGrader(params: {
  settings: AppSettings;
  question: string;
  mustInclude: RubricPoint[];
  vagueTraps: string[];
  commonMisconceptions?: string[];
  userAnswer: string;
  isLevel5Check: boolean;
}): Promise<{ graderOutput: GraderOutput; finalVerdict: FinalVerdict }> {
  const userPrompt = buildGraderUserPrompt({
    question: params.question,
    mustInclude: params.mustInclude,
    vagueTraps: params.vagueTraps,
    commonMisconceptions: params.commonMisconceptions,
    userAnswer: params.userAnswer,
    isLevel5Check: params.isLevel5Check,
  });

  const raw = await callOpenAiCompatible({
    baseUrl: params.settings.baseUrl,
    apiKey: params.settings.apiKey,
    model: params.settings.graderModel,
    temperature: 0.0,
    messages: [
      { role: "system", content: GRADER_SYSTEM_PROMPT },
      { role: "user", content: userPrompt },
    ],
  });

  const graderOutput = parseGraderJson(raw);
  const finalVerdict = enforceStrictVerdict(
    graderOutput,
    params.userAnswer,
    params.mustInclude.map((p) => p.point_id),
    params.isLevel5Check
  );

  return { graderOutput, finalVerdict };
}

export interface CalibrationResultItem {
  caseId: string;
  expected: FinalVerdict;
  actual: FinalVerdict;
  passed: boolean;
  reason: string;
}

export async function runGraderCalibration(
  settings: AppSettings,
  pack: TopicPack
): Promise<CalibrationResultItem[]> {
  const results: CalibrationResultItem[] = [];

  for (const c of pack.calibration_cases || []) {
    const { finalVerdict } = await runStrictGrader({
      settings,
      question: c.question,
      mustInclude: c.must_include,
      vagueTraps: c.vague_traps,
      userAnswer: c.simulated_user_answer,
      isLevel5Check: false,
    });

    results.push({
      caseId: c.id,
      expected: c.expected_verdict,
      actual: finalVerdict,
      passed: finalVerdict === c.expected_verdict,
      reason: c.reason,
    });
  }

  return results;
}
