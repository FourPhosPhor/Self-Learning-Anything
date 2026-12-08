export interface RubricPoint {
  point_id: string;
  description: string;
}

export interface TextbookBlock {
  subsection_id: string;
  title: string;
  paragraphs: string[];
  key_points?: string[];
  comparison_table?: {
    headers: string[];
    rows: string[][];
  };
  callout?: {
    label: string;
    text: string;
  };
}

export interface McqQuestion {
  id: string;
  type: "mcq";
  question: string;
  options: { key: string; text: string }[];
  correct_option: string;
  explanation: string;
  chapter_ref: string;
  section_ref: string;
  subsection_ref: string;
}

export interface MultiSelectQuestion {
  id: string;
  type: "multi_select";
  question: string;
  options: { key: string; text: string }[];
  correct_options: string[];
  explanation: string;
  chapter_ref: string;
  section_ref: string;
  subsection_ref: string;
}

export interface FillBlankQuestion {
  id: string;
  type: "fill_blank";
  question: string;
  accepted_answers: string[];
  display_answer: string;
  explanation: string;
  chapter_ref: string;
  section_ref: string;
  subsection_ref: string;
}

export interface ClozeMatchQuestion {
  id: string;
  type: "cloze_match";
  question: string;
  template: string;
  answers: string[];
  word_bank: string[];
  explanation: string;
  chapter_ref: string;
  section_ref: string;
  subsection_ref: string;
}

export interface OpenSynthesisQuestion {
  id: string;
  type: "open_synthesis";
  question: string;
  must_include: RubricPoint[];
  vague_traps: string[];
  common_misconceptions: string[];
  reference_summary: string;
  chapter_ref: string;
  section_ref: string;
  subsection_ref: string;
}

export type ObjectiveQuestion =
  | McqQuestion
  | MultiSelectQuestion
  | FillBlankQuestion
  | ClozeMatchQuestion;

export interface SectionDef {
  section_id: string;
  title: string;
  lead: string;
  focus_tags: string[];
  textbook_blocks: TextbookBlock[];
  section_quiz: {
    objective_questions: ObjectiveQuestion[];
    open_synthesis: OpenSynthesisQuestion;
  };
}

export interface ChapterDef {
  chapter_id: string;
  title: string;
  intro: string;
  sections: SectionDef[];
  chapter_exam: {
    objective_per_section: number;
    capstone_synthesis: OpenSynthesisQuestion;
  };
}

export interface CalibrationCase {
  id: string;
  question: string;
  must_include: RubricPoint[];
  vague_traps: string[];
  simulated_user_answer: string;
  expected_verdict: FinalVerdict;
  reason: string;
}

export interface TopicPack {
  schema_version: "1.0.0";
  manifest: {
    pack_id: string;
    series: string;
    title: string;
    language: string;
    attribution: {
      author: string;
      source_repo: string;
      source_files: string[];
      license: string;
      engine_protocol: string;
    };
  };
  chapters: ChapterDef[];
  calibration_cases: CalibrationCase[];
}

export type FinalVerdict = "pass" | "partial" | "vague" | "wrong";

export interface RubricCheckResult {
  point_id: string;
  met: boolean;
  verbatim_quote: string;
  gap_reason?: string;
}

export interface GraderOutput {
  rubric_checks: RubricCheckResult[];
  matched_vague_trap: string | null;
  detected_misconceptions: string[];
  is_vague_or_handwavy: boolean;
  teachable_clarity: boolean;
  llm_verdict: FinalVerdict;
}

export interface QuestionGradeItem {
  question_id: string;
  type: "mcq" | "multi_select" | "fill_blank" | "cloze_match" | "open_synthesis";
  question: string;
  user_answer: string;
  correct_answer: string;
  passed: boolean;
  score: number;
  max_score: number;
  verdict: FinalVerdict;
  why_wrong: string;
  rubric_checks?: RubricCheckResult[];
  matched_vague_trap?: string | null;
  review_target: {
    chapter_id: string;
    chapter_ref: string;
    section_id: string;
    section_ref: string;
    subsection_ref: string;
  };
}

export interface QuizGradeReport {
  exam_type: "section_quiz" | "chapter_exam";
  pack_id: string;
  chapter_id: string;
  section_id?: string;
  total_score: number;
  max_score: number;
  passed: boolean;
  objective_correct: number;
  objective_total: number;
  synthesis_verdict: FinalVerdict;
  items: QuestionGradeItem[];
  graded_at: string;
}

export interface SectionProgress {
  section_id: string;
  chapter_id: string;
  read_completed: boolean;
  mastery_level: number;
  best_score: number | null;
  attempts: number;
  passed_count: number;
  wrong_question_ids: string[];
  last_tested_at: string | null;
  next_review_at: string | null;
  review_interval_days: number;
}

export interface ChapterProgress {
  chapter_id: string;
  best_exam_score: number | null;
  exam_attempts: number;
  exam_passed: boolean;
  last_exam_at: string | null;
}

export interface CourseRuntimeState {
  pack_id: string;
  sections: Record<string, SectionProgress>;
  chapters: Record<string, ChapterProgress>;
  recent_reports: QuizGradeReport[];
}

export interface AppSettings {
  baseUrl: string;
  apiKey: string;
  graderModel: string;
  tutorModel: string;
}
