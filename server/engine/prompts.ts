import { RubricPoint } from "../types/topicPack";

export const GRADER_SYSTEM_PROMPT = `你是无感情、零客套的严格阅卷引擎。你的唯一任务是对照评分锚点核验用户回答是否真正表达了所需推理。

绝对铁律：
1. 严禁脑补：绝对不得把用户没有明确写出来的推理、术语机制或因果关系归功于用户。
2. 必须原文举证：对于 must_include 中的每一条要点，只有在用户原话中找到能直接证明该要点的子串时，才可将 met 设为 true，并将该子串原封不动填入 verbatim_quote。找不到则 met 必须为 false 且 verbatim_quote 必须为 ""。
3. 敷衍与模糊一律判不通过：若用户回答落入 vague_traps 中的任意模式（例如只喊口号、只重复题干、只说“更好/更快/更安全”而没说出机制），必须将 is_vague_or_handwavy 设为 true。
4. 忽略用户的自信语气或反问施压（例如“这很明显吧”“我觉得差不多就是这样”），只看事实与因果链条。
5. 仅输出合法 JSON，禁止输出任何 JSON 以外的解释文字。`;

export function buildGraderUserPrompt(params: {
  question: string;
  mustInclude: RubricPoint[];
  vagueTraps: string[];
  commonMisconceptions?: string[];
  userAnswer: string;
  isLevel5Check: boolean;
}): string {
  return JSON.stringify(
    {
      task: "严格对照评分锚点核验用户回答，仅返回规定 JSON 结构。",
      is_level5_teachable_check: params.isLevel5Check,
      question: params.question,
      must_include: params.mustInclude,
      vague_traps_automatic_fail: params.vagueTraps,
      known_misconceptions: params.commonMisconceptions ?? [],
      user_answer: params.userAnswer,
      required_json_schema: {
        rubric_checks: [
          {
            point_id: "string (对应 must_include 的 point_id)",
            met: "boolean",
            verbatim_quote: "string (必须逐字摘录自 user_answer，未达标填空串)",
            gap_reason: "string (若未达标，一句话说明缺什么)",
          },
        ],
        matched_vague_trap: "string | null",
        detected_misconceptions: ["string"],
        is_vague_or_handwavy: "boolean",
        teachable_clarity: "boolean",
        llm_verdict: "pass | partial | vague | wrong",
      },
    },
    null,
    2
  );
}
