import assert from "node:assert/strict";
import { AddressInfo } from "node:net";
import { createAppServer } from "../server/index";
import {
  buildChapterExam,
  gradeObjectiveQuestion,
} from "../server/engine/quizGrader";
import { getTopicPackById, loadCourseRuntime } from "../server/store";

async function main() {
  const server = createAppServer();
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const port = (server.address() as AddressInfo).port;
  const base = `http://127.0.0.1:${port}`;

  try {
    // 1. Health & 1.0.0 check
    const health = await fetch(`${base}/api/health`).then((r) => r.json());
    assert.equal(health.ok, true);
    assert.equal(health.version, "1.0.0");

    // 2. Pack list & course outline
    const packsRes = await fetch(`${base}/api/packs`).then((r) => r.json());
    assert.equal(packsRes.packs[0].pack_id, "aixue-v1-ch01");
    assert.equal(packsRes.packs[0].chapter_count, 1);
    assert.equal(packsRes.packs[0].section_count, 3);

    // 3. Section textbook & sanitized quiz (no answer leakage)
    const secRes = await fetch(
      `${base}/api/packs/aixue-v1-ch01/chapters/ch01/sections/ch01_s01`
    ).then((r) => r.json());
    assert.equal(secRes.section.textbook_blocks.length, 3);
    const clozeClient = secRes.section.quiz.objective_questions.find(
      (q: any) => q.type === "cloze_match"
    );
    assert.ok(clozeClient, "Section 1 should include a cloze_match puzzle");
    assert.equal("answers" in clozeClient, false, "Must not leak cloze answers");
    assert.ok(Array.isArray(clozeClient.word_bank));

    // 4. Mark section read
    const readRes = await fetch(
      `${base}/api/packs/aixue-v1-ch01/chapters/ch01/sections/ch01_s01/read`,
      { method: "POST" }
    ).then((r) => r.json());
    assert.equal(readRes.progress.read_completed, true);

    // 5. Objective grading: MCQ, Multi-Select, Cloze Match, Fill-Blank
    const pack = getTopicPackById("aixue-v1-ch01")!;

    const mcq1 = pack.chapters[0].sections[0].section_quiz.objective_questions.find(
      (q) => q.type === "mcq"
    )!;
    const wrongMcq = gradeObjectiveQuestion(mcq1, "A", "ch01", "ch01_s01", 14);
    assert.equal(wrongMcq.passed, false);
    assert.ok(wrongMcq.review_target.subsection_ref.length > 0);

    const ms1 = pack.chapters[0].sections[2].section_quiz.objective_questions.find(
      (q) => q.type === "multi_select"
    )!;
    assert.equal(ms1.type, "multi_select");
    const msWrong = gradeObjectiveQuestion(ms1, ["A"], "ch01", "ch01_s03", 14);
    assert.equal(msWrong.passed, false);
    assert.ok(msWrong.why_wrong.includes("漏选"));
    const msPass = gradeObjectiveQuestion(ms1, ms1.correct_options, "ch01", "ch01_s03", 14);
    assert.equal(msPass.passed, true);

    const cl1 = pack.chapters[0].sections[0].section_quiz.objective_questions.find(
      (q) => q.type === "cloze_match"
    )!;
    assert.equal(cl1.type, "cloze_match");
    const clPartial = gradeObjectiveQuestion(
      cl1,
      [cl1.answers[0], "错词", ...cl1.answers.slice(2)],
      "ch01",
      "ch01_s01",
      14
    );
    assert.equal(clPartial.passed, false);
    assert.ok(clPartial.why_wrong.includes("第 2 空"));
    const clPass = gradeObjectiveQuestion(cl1, cl1.answers, "ch01", "ch01_s01", 14);
    assert.equal(clPass.passed, true);
    assert.equal(clPass.score, 14);

    // 6. Chapter Exam draws from all 3 sections
    const st = loadCourseRuntime(pack);
    const exam = buildChapterExam(pack.chapters[0], st);
    assert.equal(exam.objective_questions.length, 9);
    const covered = new Set(exam.objective_questions.map((q) => q.source_section_id));
    assert.equal(covered.size, 3);

    // 7. Due reminders endpoint
    const due = await fetch(`${base}/api/reminders/due`).then((r) => r.json());
    assert.equal(typeof due.summary_text, "string");

    // 8. Reject malformed topic pack import before touching disk
    const badImportRes = await fetch(`${base}/api/packs/import`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        manifest: { pack_id: "broken-pack", title: "Broken" },
        chapters: [{ chapter_id: "ch1", title: "Empty Chapter", sections: [] }],
      }),
    });
    assert.equal(badImportRes.status, 400);

    // 9. Static path traversal protection
    const traversalRes = await fetch(`${base}/..%2fpackage.json`);
    assert.equal(traversalRes.status, 403);

    await fetch(`${base}/api/packs/aixue-v1-ch01/reset`, { method: "POST" });

    console.log("ALL 9 END-TO-END TESTS (INCLUDING IMPORT VALIDATION & PATH GUARD) PASSED!");
  } finally {
    server.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
