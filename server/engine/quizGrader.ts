import {
  AppSettings,
  ChapterDef,
  CourseRuntimeState,
  ObjectiveQuestion,
  OpenSynthesisQuestion,
  QuestionGradeItem,
  QuizGradeReport,
  SectionDef,
  SectionProgress,
  TopicPack,
} from "../types/topicPack";
import { runStrictGrader } from "./llmClient";

const REVIEW_LADDER_DAYS = [1, 3, 7, 14, 30];

export function createInitialCourseState(pack: TopicPack): CourseRuntimeState {
  const sections: Record<string, SectionProgress> = {};
  const chapters: CourseRuntimeState["chapters"] = {};

  for (const ch of pack.chapters) {
    chapters[ch.chapter_id] = {
      chapter_id: ch.chapter_id,
      best_exam_score: null,
      exam_attempts: 0,
      exam_passed: false,
      last_exam_at: null,
    };
    for (const sec of ch.sections) {
      sections[sec.section_id] = {
        section_id: sec.section_id,
        chapter_id: ch.chapter_id,
        read_completed: false,
        mastery_level: 0,
        best_score: null,
        attempts: 0,
        passed_count: 0,
        wrong_question_ids: [],
        last_tested_at: null,
        next_review_at: null,
        review_interval_days: 1,
      };
    }
  }

  return {
    pack_id: pack.manifest.pack_id,
    sections,
    chapters,
    recent_reports: [],
  };
}

function normalizeBlank(s: string): string {
  return String(s || "")
    .trim()
    .toLowerCase()
    .replace(/[\s，。、“”‘’：；？！,.!?"'()（）\-—]/g, "");
}

function addDaysIso(baseDate: Date, days: number): string {
  return new Date(baseDate.getTime() + days * 86400_000).toISOString().slice(0, 10);
}

export function gradeObjectiveQuestion(
  q: ObjectiveQuestion,
  userAnswer: string | string[],
  chapterId: string,
  sectionId: string,
  maxScore: number
): QuestionGradeItem {
  const reviewTarget = {
    chapter_id: chapterId,
    chapter_ref: q.chapter_ref,
    section_id: sectionId,
    section_ref: q.section_ref,
    subsection_ref: q.subsection_ref,
  };

  if (q.type === "mcq") {
    const rawAns = String(Array.isArray(userAnswer) ? userAnswer[0] || "" : userAnswer || "").trim();
    const passed = rawAns.toUpperCase() === q.correct_option.toUpperCase();
    const correctOptObj = q.options.find((o) => o.key === q.correct_option);
    const correctDisplay = correctOptObj
      ? `${q.correct_option}. ${correctOptObj.text}`
      : q.correct_option;

    return {
      question_id: q.id,
      type: "mcq",
      question: q.question,
      user_answer: rawAns || "（未作答）",
      correct_answer: correctDisplay,
      passed,
      score: passed ? maxScore : 0,
      max_score: maxScore,
      verdict: passed ? "pass" : "wrong",
      why_wrong: passed
        ? "回答正确。"
        : `你选了 ${rawAns || "空"}，正确答案是 ${q.correct_option}。解析：${q.explanation}`,
      review_target: reviewTarget,
    };
  }

  if (q.type === "multi_select") {
    const rawList = Array.isArray(userAnswer)
      ? userAnswer
      : String(userAnswer || "")
          .split(/[,，\s]+/)
          .filter(Boolean);
    const chosen = Array.from(new Set(rawList.map((x) => x.trim().toUpperCase()))).sort();
    const expected = Array.from(
      new Set(q.correct_options.map((x) => x.trim().toUpperCase()))
    ).sort();

    const extra = chosen.filter((k) => !expected.includes(k));
    const missing = expected.filter((k) => !chosen.includes(k));
    const passed = extra.length === 0 && missing.length === 0;

    const whyParts: string[] = [];
    if (extra.length > 0) whyParts.push(`多选/错选了 ${extra.join("、")}`);
    if (missing.length > 0) whyParts.push(`漏选了 ${missing.join("、")}`);

    return {
      question_id: q.id,
      type: "multi_select",
      question: q.question,
      user_answer: chosen.length > 0 ? chosen.join(", ") : "（未作答）",
      correct_answer: expected.join(", "),
      passed,
      score: passed ? maxScore : 0,
      max_score: maxScore,
      verdict: passed ? "pass" : extra.length === 0 && chosen.length > 0 ? "partial" : "wrong",
      why_wrong: passed
        ? "全部正确选中。"
        : `${whyParts.join("，")}。解析：${q.explanation}`,
      review_target: reviewTarget,
    };
  }

  if (q.type === "cloze_match") {
    const slots = Array.isArray(userAnswer)
      ? userAnswer.map((s) => String(s || "").trim())
      : [];
    let correctSlots = 0;
    const wrongSlotNotes: string[] = [];

    for (let i = 0; i < q.answers.length; i++) {
      const got = slots[i] || "";
      const exp = q.answers[i];
      if (got === exp) {
        correctSlots += 1;
      } else {
        wrongSlotNotes.push(`第 ${i + 1} 空填了“${got || "空"}”（应为“${exp}”）`);
      }
    }

    const passed = correctSlots === q.answers.length;
    const partialScore =
      q.answers.length > 0
        ? Math.round((correctSlots / q.answers.length) * maxScore)
        : 0;

    return {
      question_id: q.id,
      type: "cloze_match",
      question: q.question,
      user_answer:
        slots.length > 0
          ? slots.map((s, i) => `(${i + 1})${s || "空"}`).join("  ")
          : "（未作答）",
      correct_answer: q.answers.map((a, i) => `(${i + 1})${a}`).join("  "),
      passed,
      score: passed ? maxScore : partialScore,
      max_score: maxScore,
      verdict: passed ? "pass" : correctSlots > 0 ? "partial" : "wrong",
      why_wrong: passed
        ? "全部空格匹配正确。"
        : `${wrongSlotNotes.join("；")}。解析：${q.explanation}`,
      review_target: reviewTarget,
    };
  }

  const rawAns = String(Array.isArray(userAnswer) ? userAnswer[0] || "" : userAnswer || "").trim();
  const normUser = normalizeBlank(rawAns);
  const passed =
    normUser.length > 0 &&
    q.accepted_answers.some((acc) => normalizeBlank(acc) === normUser);

  return {
    question_id: q.id,
    type: "fill_blank",
    question: q.question,
    user_answer: rawAns || "（未作答）",
    correct_answer: q.display_answer,
    passed,
    score: passed ? maxScore : 0,
    max_score: maxScore,
    verdict: passed ? "pass" : "wrong",
    why_wrong: passed
      ? "回答正确。"
      : `你填的是“${rawAns || "空"}”，标准答案是“${q.display_answer}”。解析：${q.explanation}`,
    review_target: reviewTarget,
  };
}

export async function gradeOpenSynthesis(params: {
  q: OpenSynthesisQuestion;
  userAnswer: string;
  chapterId: string;
  sectionId: string;
  maxScore: number;
  settings: AppSettings;
}): Promise<QuestionGradeItem> {
  const rawAns = String(params.userAnswer || "").trim();
  if (!rawAns) {
    return {
      question_id: params.q.id,
      type: "open_synthesis",
      question: params.q.question,
      user_answer: "（未作答）",
      correct_answer: params.q.reference_summary,
      passed: false,
      score: 0,
      max_score: params.maxScore,
      verdict: "wrong",
      why_wrong: `未填写综合陈述。请回看教材并围绕要点作答：${params.q.reference_summary}`,
      review_target: {
        chapter_id: params.chapterId,
        chapter_ref: params.q.chapter_ref,
        section_id: params.sectionId,
        section_ref: params.q.section_ref,
        subsection_ref: params.q.subsection_ref,
      },
    };
  }

  const { graderOutput, finalVerdict } = await runStrictGrader({
    settings: params.settings,
    question: params.q.question,
    mustInclude: params.q.must_include,
    vagueTraps: params.q.vague_traps,
    commonMisconceptions: params.q.common_misconceptions,
    userAnswer: rawAns,
    isLevel5Check: false,
  });

  const totalPoints = params.q.must_include.length || 1;
  const metPoints = graderOutput.rubric_checks.filter((c) => c.met).length;

  let score = 0;
  if (finalVerdict === "pass") {
    score = params.maxScore;
  } else if (finalVerdict === "partial") {
    score = Math.round((metPoints / totalPoints) * params.maxScore * 0.7);
  }

  const missingReasons = graderOutput.rubric_checks
    .filter((c) => !c.met)
    .map((c) => c.gap_reason || `遗漏要点 [${c.point_id}]`);

  const whyWrongParts: string[] = [];
  if (finalVerdict === "pass") {
    whyWrongParts.push("核心因果要点已全部原文命中，判定掌握本节主线。");
  } else {
    if (graderOutput.matched_vague_trap) {
      whyWrongParts.push(`触发敷衍/笼统拦截：${graderOutput.matched_vague_trap}`);
    }
    if (graderOutput.detected_misconceptions.length > 0) {
      whyWrongParts.push(
        `存在概念误区：${graderOutput.detected_misconceptions.join("；")}`
      );
    }
    if (missingReasons.length > 0) {
      whyWrongParts.push(`缺失要点：${missingReasons.join("；")}`);
    }
    if (whyWrongParts.length === 0) {
      whyWrongParts.push("未能在你的回答中找到足够的原文因果举证。");
    }
  }

  return {
    question_id: params.q.id,
    type: "open_synthesis",
    question: params.q.question,
    user_answer: rawAns,
    correct_answer: params.q.reference_summary,
    passed: finalVerdict === "pass",
    score,
    max_score: params.maxScore,
    verdict: finalVerdict,
    why_wrong: whyWrongParts.join(" "),
    rubric_checks: graderOutput.rubric_checks,
    matched_vague_trap: graderOutput.matched_vague_trap,
    review_target: {
      chapter_id: params.chapterId,
      chapter_ref: params.q.chapter_ref,
      section_id: params.sectionId,
      section_ref: params.q.section_ref,
      subsection_ref: params.q.subsection_ref,
    },
  };
}

export function buildChapterExam(
  chapter: ChapterDef,
  state: CourseRuntimeState
): {
  objective_questions: Array<ObjectiveQuestion & { source_section_id: string }>;
  capstone_synthesis: OpenSynthesisQuestion;
} {
  const perSec = chapter.chapter_exam.objective_per_section || 3;
  const picked: Array<ObjectiveQuestion & { source_section_id: string }> = [];

  for (const sec of chapter.sections) {
    const secProg = state.sections[sec.section_id];
    const wrongSet = new Set(secProg?.wrong_question_ids || []);
    const pool = [...sec.section_quiz.objective_questions];

    pool.sort((a, b) => {
      const aWrong = wrongSet.has(a.id) ? 0 : 1;
      const bWrong = wrongSet.has(b.id) ? 0 : 1;
      return aWrong - bWrong;
    });

    for (const q of pool.slice(0, perSec)) {
      picked.push({ ...q, source_section_id: sec.section_id });
    }
  }

  return {
    objective_questions: picked,
    capstone_synthesis: chapter.chapter_exam.capstone_synthesis,
  };
}

export async function gradeSectionQuizSubmission(params: {
  pack: TopicPack;
  chapter: ChapterDef;
  section: SectionDef;
  state: CourseRuntimeState;
  answers: Record<string, string | string[]>;
  settings: AppSettings;
  now?: Date;
}): Promise<{ report: QuizGradeReport; nextState: CourseRuntimeState }> {
  const now = params.now ?? new Date();
  const objQs = params.section.section_quiz.objective_questions;
  const openQ = params.section.section_quiz.open_synthesis;

  const objMaxEach = objQs.length > 0 ? Math.floor(70 / objQs.length) : 0;
  const openMax = 100 - objMaxEach * objQs.length;

  const items: QuestionGradeItem[] = [];
  let objCorrect = 0;

  for (const q of objQs) {
    const graded = gradeObjectiveQuestion(
      q,
      params.answers[q.id] ?? "",
      params.chapter.chapter_id,
      params.section.section_id,
      objMaxEach
    );
    if (graded.passed) objCorrect += 1;
    items.push(graded);
  }

  const rawOpen = params.answers[openQ.id];
  const openGraded = await gradeOpenSynthesis({
    q: openQ,
    userAnswer: Array.isArray(rawOpen) ? rawOpen.join(" ") : String(rawOpen || ""),
    chapterId: params.chapter.chapter_id,
    sectionId: params.section.section_id,
    maxScore: openMax,
    settings: params.settings,
  });
  items.push(openGraded);

  const totalScore = items.reduce((s, it) => s + it.score, 0);
  const passed = totalScore >= 75 && openGraded.verdict !== "wrong";

  const report: QuizGradeReport = {
    exam_type: "section_quiz",
    pack_id: params.pack.manifest.pack_id,
    chapter_id: params.chapter.chapter_id,
    section_id: params.section.section_id,
    total_score: totalScore,
    max_score: 100,
    passed,
    objective_correct: objCorrect,
    objective_total: objQs.length,
    synthesis_verdict: openGraded.verdict,
    items,
    graded_at: now.toISOString(),
  };

  const nextState: CourseRuntimeState = structuredClone(params.state);
  const prog = nextState.sections[params.section.section_id];
  prog.read_completed = true;
  prog.attempts += 1;
  prog.last_tested_at = now.toISOString();
  prog.best_score =
    prog.best_score === null ? totalScore : Math.max(prog.best_score, totalScore);

  prog.wrong_question_ids = items
    .filter((it) => !it.passed && it.type !== "open_synthesis")
    .map((it) => it.question_id);

  if (passed) {
    prog.passed_count += 1;
    const targetLvl =
      totalScore >= 95 && prog.passed_count >= 2
        ? 5
        : prog.passed_count >= 2
        ? 4
        : 3;
    prog.mastery_level = Math.max(prog.mastery_level, targetLvl);

    const idx = REVIEW_LADDER_DAYS.indexOf(prog.review_interval_days);
    const nextInterval =
      prog.passed_count === 1
        ? 1
        : idx >= 0 && idx < REVIEW_LADDER_DAYS.length - 1
        ? REVIEW_LADDER_DAYS[idx + 1]
        : REVIEW_LADDER_DAYS[REVIEW_LADDER_DAYS.length - 1];
    prog.review_interval_days = nextInterval;
    prog.next_review_at = addDaysIso(now, nextInterval);
  } else {
    prog.mastery_level = Math.max(1, Math.min(2, prog.mastery_level || 1));
    prog.review_interval_days = 1;
    prog.next_review_at = addDaysIso(now, 1);
  }

  nextState.recent_reports = [report, ...nextState.recent_reports].slice(0, 20);
  return { report, nextState };
}

export async function gradeChapterExamSubmission(params: {
  pack: TopicPack;
  chapter: ChapterDef;
  state: CourseRuntimeState;
  questionIds: string[];
  answers: Record<string, string | string[]>;
  settings: AppSettings;
  now?: Date;
}): Promise<{ report: QuizGradeReport; nextState: CourseRuntimeState }> {
  const now = params.now ?? new Date();

  const qMap = new Map<string, { q: ObjectiveQuestion; sectionId: string }>();
  for (const sec of params.chapter.sections) {
    for (const q of sec.section_quiz.objective_questions) {
      qMap.set(q.id, { q, sectionId: sec.section_id });
    }
  }

  const chosenObjs = params.questionIds
    .map((id) => qMap.get(id))
    .filter(Boolean) as Array<{ q: ObjectiveQuestion; sectionId: string }>;

  const objMaxEach =
    chosenObjs.length > 0 ? Math.floor(70 / chosenObjs.length) : 0;
  const capMax = 100 - objMaxEach * chosenObjs.length;

  const items: QuestionGradeItem[] = [];
  let objCorrect = 0;

  for (const { q, sectionId } of chosenObjs) {
    const graded = gradeObjectiveQuestion(
      q,
      params.answers[q.id] ?? "",
      params.chapter.chapter_id,
      sectionId,
      objMaxEach
    );
    if (graded.passed) objCorrect += 1;
    items.push(graded);
  }

  const capQ = params.chapter.chapter_exam.capstone_synthesis;
  const rawCap = params.answers[capQ.id];
  const capGraded = await gradeOpenSynthesis({
    q: capQ,
    userAnswer: Array.isArray(rawCap) ? rawCap.join(" ") : String(rawCap || ""),
    chapterId: params.chapter.chapter_id,
    sectionId: params.chapter.sections[params.chapter.sections.length - 1].section_id,
    maxScore: capMax,
    settings: params.settings,
  });
  items.push(capGraded);

  const totalScore = items.reduce((s, it) => s + it.score, 0);
  const passed = totalScore >= 75 && capGraded.verdict !== "wrong";

  const report: QuizGradeReport = {
    exam_type: "chapter_exam",
    pack_id: params.pack.manifest.pack_id,
    chapter_id: params.chapter.chapter_id,
    total_score: totalScore,
    max_score: 100,
    passed,
    objective_correct: objCorrect,
    objective_total: chosenObjs.length,
    synthesis_verdict: capGraded.verdict,
    items,
    graded_at: now.toISOString(),
  };

  const nextState: CourseRuntimeState = structuredClone(params.state);
  const chProg = nextState.chapters[params.chapter.chapter_id];
  chProg.exam_attempts += 1;
  chProg.last_exam_at = now.toISOString();
  chProg.best_exam_score =
    chProg.best_exam_score === null
      ? totalScore
      : Math.max(chProg.best_exam_score, totalScore);
  if (passed) chProg.exam_passed = true;

  nextState.recent_reports = [report, ...nextState.recent_reports].slice(0, 20);
  return { report, nextState };
}

export function computeCourseOverallPct(
  pack: TopicPack,
  state: CourseRuntimeState
): number {
  const allSecs = pack.chapters.flatMap((c) => c.sections);
  if (allSecs.length === 0) return 0;
  const sum = allSecs.reduce(
    (acc, s) => acc + (state.sections[s.section_id]?.mastery_level || 0),
    0
  );
  return Math.round((sum / (allSecs.length * 5)) * 100);
}
