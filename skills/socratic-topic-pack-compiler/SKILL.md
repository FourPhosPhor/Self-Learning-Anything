---
name: socratic-topic-pack-compiler
description: Compile textbooks, Typst/Markdown/PDF source materials, or GitHub repos into 1.0.0 Topic Pack JSON files for the Self-Learning-Anything web app (textbook reading + key-point-driven section quizzes supporting single-choice, multi-select, fill-in-the-blank, and drag-and-drop cloze puzzle + 1 anti-sycophancy open synthesis + chapter exams). Use whenever asked to create, compile, convert, or batch-generate a new subject, chapter, or topic pack ("专题包", "生成第X章", "做成专题", "编译教材", "socratic pack").
---
# socratic-topic-pack-compiler

Compile raw source materials (Typst, Markdown, PDF, or web/GitHub repos) into validated `1.0.0` `TopicPack` JSON files ready to drop into the `packs/` folder of **Self-Learning-Anything**.

## When to Use

- The user provides a textbook, chapter, PDF, Markdown, or GitHub repo and asks to turn it into a Topic Pack ("专题包").
- The user asks to generate additional chapters for an existing course pack.
- The user wants to update or add exam questions, anti-sycophancy rubrics, or textbook sections inside an existing pack.

## Workflow

### 1. Inspect Source Material and Extract Key Points First

- Prefer clean markup sources (`.typ`, `.md`, `.tex`) over PDF whenever available so math formulas, tables, exercises, and answer keys stay lossless.
- Check license and author metadata (for example, CC BY-NC-SA 4.0) and preserve exact attribution inside `manifest.attribution`.
- Map the material strictly to a 2-level hierarchy: `chapters[]` -> `sections[]`. Keep each section focused enough to read in 3-5 minutes on a phone.
- Before writing any quiz questions for a section, extract the concrete `key_points` of every subsection first. Let the count and density of those key points determine the quiz length and question-type mix rather than forcing a fixed question count.

### 2. Author Textbook Blocks (`textbook_blocks`)

For each section, distill the source into 2-4 readable `textbook_blocks`:

- `subsection_id`: Unique ID (e.g., `ch02_s01_u1`).
- `title`: Clear subsection heading (e.g., `一、核心机制`). Keep this string exact because quiz `subsection_ref` values match against it for click-to-highlight review jump-back.
- `paragraphs`: Concise, faithful prose grounded 100% in the source material. Wrap inline math in `$ ... $` and block math in `$$ ... $$` for KaTeX rendering.
- `key_points`: Atomic takeaway bullets covering every testable fact or mechanism in the subsection.
- `comparison_table` (optional): `{ headers: string[], rows: string[][] }` whenever the source compares 2+ mechanisms, models, or trade-offs.
- `callout` (optional): `{ label: string, text: string }` for high-frequency misconceptions or rules of thumb.

### 3. Design Key-Point-Driven Section Quizzes (`section_quiz`)

Match the number and type of `objective_questions` to the section's key-point density (no hard-coded 5-6 limit; light sections may have 3-4 objective questions while dense sections may have 6-8 or pack multiple points into `multi_select` and `cloze_match`):

- `mcq` (single-choice): Best for testing one crisp mechanism, distinction, or failure mode. 4 plausible options (`A`-`D`), 1 `correct_option`, concise `explanation`.
- `multi_select` (multiple-choice): Use when a subsection has 3+ parallel properties, conditions, or pitfalls so one question efficiently tests multiple key points without tedious repetition. Provide `correct_options` (array of option keys, e.g., `["A", "C", "D"]`).
- `fill_blank` (short recall): Use `____` in `question` for a single high-value term or formula symbol. Provide `accepted_answers` (case- and punctuation-insensitive synonyms) plus `display_answer`.
- `cloze_match` (drag-and-drop puzzle fill-in-the-blank): Ideal when a section has a multi-step causal chain, architecture stack, or dense cluster of keywords. Write one coherent paragraph `template` with indexed blanks `{{0}}`, `{{1}}`, `{{2}}`..., list the exact expected tile for each blank in `answers[]`, and provide `word_bank[]` containing all `answers` plus 0-2 plausible distractor tiles (the server shuffles `word_bank` before sending it to the browser, where users drag or tap tiles into slots, swap slots, or drag tiles back).
- Every objective question MUST include `chapter_ref`, `section_ref`, and `subsection_ref` (matching a `textbook_blocks[].title` in the same section so wrong answers jump straight to the exact subsection and highlight it).
- `open_synthesis`: Exactly 1 capstone synthesis question per section, graded by the anti-sycophancy LLM engine (`enforceStrictVerdict()` requires verbatim quotes from the user's answer):
  - `must_include`: 2-3 atomic causal propositions (`point_id`, `description`).
  - `vague_traps`: 1-2 plausible-sounding handwavy FAIL examples.
  - `common_misconceptions`: 1-2 frequent wrong attributions.
  - `reference_summary`: 2-4 sentence gold-standard explanation shown after submission.

### 4. Configure Chapter Exam (`chapter_exam`) and Calibration

- `chapter_exam.objective_per_section`: Integer scaled to chapter density (e.g., `2`-`4`). The server automatically draws objective questions from every section's `section_quiz`, prioritizing questions the user previously missed.
- `chapter_exam.capstone_synthesis`: 1 cross-section integrative `open_synthesis` case combining mechanisms across sections.
- `calibration_cases`: Include 3 test cases at the pack root (`expected_verdict` covering `vague`, `wrong`, and `pass`) so the user can benchmark any `grader_model` for sycophancy.

### 5. Exact 1.0.0 JSON Skeleton

```json
{
  "schema_version": "1.0.0",
  "manifest": {
    "pack_id": "course-slug-ch01",
    "series": "Series Title",
    "title": "Chapter or Course Title",
    "language": "zh-CN",
    "attribution": {
      "author": "Author Name",
      "source_repo": "https://example.com/repo",
      "source_files": ["ch01.typ"],
      "license": "CC BY-NC-SA 4.0",
      "engine_protocol": "socratic-tutor (Jane Street, MIT)"
    }
  },
  "chapters": [
    {
      "chapter_id": "ch01",
      "title": "第1章 标题",
      "intro": "本章导语",
      "sections": [
        {
          "section_id": "ch01_s01",
          "title": "第1节 标题",
          "lead": "本节核心问题",
          "focus_tags": ["关键词1", "关键词2"],
          "textbook_blocks": [
            {
              "subsection_id": "ch01_s01_u1",
              "title": "一、小节标题",
              "paragraphs": ["正文段落"],
              "key_points": ["要点1", "要点2"],
              "comparison_table": { "headers": ["列1", "列2"], "rows": [["值1", "值2"]] },
              "callout": { "label": "易错提醒", "text": "提醒内容" }
            }
          ],
          "section_quiz": {
            "objective_questions": [
              {
                "id": "q_s1_mcq1",
                "type": "mcq",
                "question": "单选题干",
                "options": [
                  { "key": "A", "text": "选项A" },
                  { "key": "B", "text": "选项B" },
                  { "key": "C", "text": "选项C" },
                  { "key": "D", "text": "选项D" }
                ],
                "correct_option": "B",
                "explanation": "错因与原理解析",
                "chapter_ref": "第1章 标题",
                "section_ref": "第1节 标题",
                "subsection_ref": "一、小节标题"
              },
              {
                "id": "q_s1_ms1",
                "type": "multi_select",
                "question": "多选题干（选出所有正确项）",
                "options": [
                  { "key": "A", "text": "选项A" },
                  { "key": "B", "text": "选项B" },
                  { "key": "C", "text": "选项C" },
                  { "key": "D", "text": "选项D" }
                ],
                "correct_options": ["A", "C"],
                "explanation": "逐项解析",
                "chapter_ref": "第1章 标题",
                "section_ref": "第1节 标题",
                "subsection_ref": "一、小节标题"
              },
              {
                "id": "q_s1_cloze1",
                "type": "cloze_match",
                "question": "将下方词块拖入对应空格，还原核心机制：",
                "template": "先由 {{0}} 完成第一步，再通过 {{1}} 实现最终效果。",
                "answers": ["机制A", "机制B"],
                "word_bank": ["机制A", "机制B", "干扰项C"],
                "explanation": "机制链条解析",
                "chapter_ref": "第1章 标题",
                "section_ref": "第1节 标题",
                "subsection_ref": "一、小节标题"
              }
            ],
            "open_synthesis": {
              "id": "q_s1_open",
              "type": "open_synthesis",
              "question": "【本节综合陈述】...",
              "must_include": [{ "point_id": "p1", "description": "原子因果要点" }],
              "vague_traps": ["听起来像对其实没说机制的敷衍答案"],
              "common_misconceptions": ["常见错误归因"],
              "reference_summary": "参考综合陈述",
              "chapter_ref": "第1章 标题",
              "section_ref": "第1节 标题",
              "subsection_ref": "第1节全节"
            }
          }
        }
      ],
      "chapter_exam": {
        "objective_per_section": 3,
        "capstone_synthesis": {
          "id": "q_ch01_capstone",
          "type": "open_synthesis",
          "question": "【本章综合应用】...",
          "must_include": [{ "point_id": "f1", "description": "跨节要点" }],
          "vague_traps": ["笼统敷衍回答"],
          "common_misconceptions": ["常见混淆"],
          "reference_summary": "参考总结",
          "chapter_ref": "第1章 标题",
          "section_ref": "全章综合",
          "subsection_ref": "核心机制综合"
        }
      }
    }
  ],
  "calibration_cases": []
}
```

### 6. Validate Before Delivering

Always run a Python validation check on every generated `.json` file before delivery:

```python
import json, re, sys
data = json.load(open(sys.argv[1], encoding="utf-8"))
assert data["schema_version"] == "1.0.0"
assert data["manifest"]["pack_id"]
seen_qids = set()
for ch in data["chapters"]:
    assert ch["sections"], f"Empty chapter {ch['chapter_id']}"
    for sec in ch["sections"]:
        sub_titles = [b["title"] for b in sec["textbook_blocks"]]
        objs = sec["section_quiz"]["objective_questions"]
        assert len(objs) >= 2, f"Too few objective questions in {sec['section_id']}"
        for q in objs:
            assert q["id"] not in seen_qids, f"Duplicate question id {q['id']}"
            seen_qids.add(q["id"])
            assert q["subsection_ref"] in sub_titles, f"Unmatched subsection_ref {q['subsection_ref']}"
            if q["type"] == "mcq":
                assert q["correct_option"] in [o["key"] for o in q["options"]]
            elif q["type"] == "multi_select":
                keys = {o["key"] for o in q["options"]}
                assert len(q["correct_options"]) >= 2 and set(q["correct_options"]).issubset(keys)
            elif q["type"] == "cloze_match":
                slots = [int(m) for m in re.findall(r"\{\{(\d+)\}\}", q["template"])]
                assert slots == list(range(len(q["answers"]))), f"Slot mismatch in {q['id']}"
                for ans in q["answers"]:
                    assert ans in q["word_bank"], f"Missing answer {ans} in word_bank"
            elif q["type"] == "fill_blank":
                assert q["accepted_answers"]
        op = sec["section_quiz"]["open_synthesis"]
        assert op["must_include"] and op["vague_traps"]
print("VALID TOPIC PACK:", data["manifest"]["pack_id"], "questions:", len(seen_qids))
```

## Gotchas

- Never invent facts, numbers, or textbook sections not present in the user's source material.
- Keep `subsection_ref` on every objective question identical to a `textbook_blocks[].title` string in that section; mismatches break the highlight-on-jump review experience.
- In `cloze_match`, keep blank indices strictly sequential (`{{0}}`, `{{1}}`, ...) with no skipped numbers, and ensure every entry in `answers` appears in `word_bank`.
- Avoid overly broad `must_include` points in `open_synthesis` because the server enforces verbatim substring quotes from the user's answer. Each point should test one concrete mechanism or distinction.
