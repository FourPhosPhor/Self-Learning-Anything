import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { ObjectiveQuestion, TopicPack } from "./types/topicPack";
import {
  buildChapterExam,
  computeCourseOverallPct,
  createInitialCourseState,
  gradeChapterExamSubmission,
  gradeSectionQuizSubmission,
} from "./engine/quizGrader";
import { runGraderCalibration } from "./engine/llmClient";
import {
  appendExamLog,
  buildDueRemindersPayload,
  ensureDirs,
  getPackSummary,
  getTopicPackById,
  loadAllTopicPacks,
  loadCourseRuntime,
  loadDotEnv,
  loadServerSettings,
  maskSettingsForClient,
  ROOT_DIR,
  saveCourseRuntime,
  saveServerSettings,
  saveTopicPackToDisk,
} from "./store";

const PUBLIC_DIR = path.join(ROOT_DIR, "public");

const MIME_TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
};

function sendJson(
  res: http.ServerResponse,
  status: number,
  payload: unknown
): void {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  res.end(JSON.stringify(payload));
}

async function readJsonBody<T = Record<string, unknown>>(
  req: http.IncomingMessage
): Promise<T> {
  const chunks: Buffer[] = [];
  let total = 0;
  for await (const chunk of req) {
    total += chunk.length;
    if (total > 10 * 1024 * 1024) {
      throw new Error("Request body exceeds 10MB limit");
    }
    chunks.push(Buffer.from(chunk));
  }
  const text = Buffer.concat(chunks).toString("utf-8").trim();
  if (!text) return {} as T;
  return JSON.parse(text) as T;
}

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function sanitizeObjectiveForClient(q: ObjectiveQuestion) {
  if (q.type === "mcq") {
    return {
      id: q.id,
      type: "mcq",
      question: q.question,
      options: q.options,
      chapter_ref: q.chapter_ref,
      section_ref: q.section_ref,
    };
  }
  if (q.type === "multi_select") {
    return {
      id: q.id,
      type: "multi_select",
      question: q.question,
      options: q.options,
      chapter_ref: q.chapter_ref,
      section_ref: q.section_ref,
    };
  }
  if (q.type === "cloze_match") {
    return {
      id: q.id,
      type: "cloze_match",
      question: q.question,
      template: q.template,
      slot_count: q.answers.length,
      word_bank: shuffleArray(q.word_bank),
      chapter_ref: q.chapter_ref,
      section_ref: q.section_ref,
    };
  }
  return {
    id: q.id,
    type: "fill_blank",
    question: q.question,
    chapter_ref: q.chapter_ref,
    section_ref: q.section_ref,
  };
}

function validateTopicPack(pack: unknown): string | null {
  if (!pack || typeof pack !== "object") {
    return "专题包必须是一个合法的 JSON 对象。";
  }
  const p = pack as Partial<TopicPack>;
  if (!p.manifest || typeof p.manifest.pack_id !== "string" || !p.manifest.pack_id.trim()) {
    return "专题包 JSON 缺少有效的 manifest.pack_id 字段。";
  }
  if (typeof p.manifest.title !== "string" || !p.manifest.title.trim()) {
    return "专题包 JSON 缺少有效的 manifest.title 字段。";
  }
  if (!Array.isArray(p.chapters) || p.chapters.length === 0) {
    return "专题包 JSON 缺少非空的 chapters 数组。";
  }
  for (let ci = 0; ci < p.chapters.length; ci++) {
    const ch = p.chapters[ci];
    if (!ch || typeof ch.chapter_id !== "string" || !ch.chapter_id.trim()) {
      return `第 ${ci + 1} 章缺少 chapter_id。`;
    }
    if (!Array.isArray(ch.sections) || ch.sections.length === 0) {
      return `章节 ${ch.chapter_id} 缺少非空的 sections 数组。`;
    }
    if (!ch.chapter_exam?.capstone_synthesis?.id || !ch.chapter_exam?.capstone_synthesis?.question) {
      return `章节 ${ch.chapter_id} 缺少有效的 chapter_exam.capstone_synthesis。`;
    }
    for (let si = 0; si < ch.sections.length; si++) {
      const sec = ch.sections[si];
      if (!sec || typeof sec.section_id !== "string" || !sec.section_id.trim()) {
        return `章节 ${ch.chapter_id} 第 ${si + 1} 节缺少 section_id。`;
      }
      if (!Array.isArray(sec.textbook_blocks) || sec.textbook_blocks.length === 0) {
        return `小节 ${sec.section_id} 缺少非空的 textbook_blocks 数组。`;
      }
      if (
        !sec.section_quiz ||
        !Array.isArray(sec.section_quiz.objective_questions) ||
        !sec.section_quiz.open_synthesis?.id ||
        !sec.section_quiz.open_synthesis?.question
      ) {
        return `小节 ${sec.section_id} 缺少有效的 section_quiz（objective_questions 与 open_synthesis）。`;
      }
    }
  }
  return null;
}

export function createAppServer(): http.Server {
  loadDotEnv();
  ensureDirs();

  return http.createServer(async (req, res) => {
    const parsedUrl = new URL(req.url || "/", "http://localhost");
    const pathname = parsedUrl.pathname;
    const method = req.method || "GET";

    try {
      if (pathname === "/api/health" && method === "GET") {
        return sendJson(res, 200, { ok: true, version: "1.0.0", time: new Date().toISOString() });
      }

      if (pathname === "/api/reminders/due" && method === "GET") {
        return sendJson(res, 200, buildDueRemindersPayload());
      }

      if (pathname === "/api/settings" && method === "GET") {
        return sendJson(res, 200, maskSettingsForClient(loadServerSettings()));
      }

      if (pathname === "/api/settings" && method === "POST") {
        const body = await readJsonBody<{
          baseUrl?: string;
          apiKey?: string;
          graderModel?: string;
          tutorModel?: string;
        }>(req);
        return sendJson(res, 200, maskSettingsForClient(saveServerSettings(body)));
      }

      if (pathname === "/api/packs" && method === "GET") {
        return sendJson(res, 200, {
          packs: loadAllTopicPacks().map(getPackSummary),
        });
      }

      if (pathname === "/api/packs/import" && method === "POST") {
        const pack = await readJsonBody<TopicPack>(req);
        const validationError = validateTopicPack(pack);
        if (validationError) {
          return sendJson(res, 400, { error: validationError });
        }
        saveTopicPackToDisk(pack);
        loadCourseRuntime(pack);
        return sendJson(res, 200, { ok: true, pack: getPackSummary(pack) });
      }

      const courseMatch = pathname.match(/^\/api\/packs\/([^/]+)\/course$/);
      if (courseMatch && method === "GET") {
        const pack = getTopicPackById(decodeURIComponent(courseMatch[1]));
        if (!pack) return sendJson(res, 404, { error: "未找到该专题包" });
        const state = loadCourseRuntime(pack);
        return sendJson(res, 200, {
          manifest: pack.manifest,
          overall_pct: computeCourseOverallPct(pack, state),
          chapters: pack.chapters.map((ch) => ({
            chapter_id: ch.chapter_id,
            title: ch.title,
            intro: ch.intro,
            chapter_progress: state.chapters[ch.chapter_id],
            sections: ch.sections.map((sec) => ({
              section_id: sec.section_id,
              title: sec.title,
              lead: sec.lead,
              focus_tags: sec.focus_tags,
              objective_count: sec.section_quiz.objective_questions.length,
              progress: state.sections[sec.section_id],
            })),
          })),
          recent_reports: state.recent_reports,
        });
      }

      const resetMatch = pathname.match(/^\/api\/packs\/([^/]+)\/reset$/);
      if (resetMatch && method === "POST") {
        const pack = getTopicPackById(decodeURIComponent(resetMatch[1]));
        if (!pack) return sendJson(res, 404, { error: "未找到该专题包" });
        const fresh = createInitialCourseState(pack);
        saveCourseRuntime(fresh);
        return sendJson(res, 200, { ok: true });
      }

      const calMatch = pathname.match(/^\/api\/packs\/([^/]+)\/calibrate$/);
      if (calMatch && method === "POST") {
        const pack = getTopicPackById(decodeURIComponent(calMatch[1]));
        if (!pack) return sendJson(res, 404, { error: "未找到该专题包" });
        const results = await runGraderCalibration(loadServerSettings(), pack);
        return sendJson(res, 200, { results });
      }

      const secDetailMatch = pathname.match(
        /^\/api\/packs\/([^/]+)\/chapters\/([^/]+)\/sections\/([^/]+)$/
      );
      if (secDetailMatch && method === "GET") {
        const pack = getTopicPackById(decodeURIComponent(secDetailMatch[1]));
        if (!pack) return sendJson(res, 404, { error: "未找到专题包" });
        const ch = pack.chapters.find((c) => c.chapter_id === secDetailMatch[2]);
        const sec = ch?.sections.find((s) => s.section_id === secDetailMatch[3]);
        if (!ch || !sec) return sendJson(res, 404, { error: "未找到对应章节" });

        const state = loadCourseRuntime(pack);
        return sendJson(res, 200, {
          chapter: { chapter_id: ch.chapter_id, title: ch.title },
          section: {
            section_id: sec.section_id,
            title: sec.title,
            lead: sec.lead,
            focus_tags: sec.focus_tags,
            textbook_blocks: sec.textbook_blocks,
            quiz: {
              objective_questions: sec.section_quiz.objective_questions.map(
                sanitizeObjectiveForClient
              ),
              open_synthesis: {
                id: sec.section_quiz.open_synthesis.id,
                type: "open_synthesis",
                question: sec.section_quiz.open_synthesis.question,
              },
            },
          },
          progress: state.sections[sec.section_id],
        });
      }

      const secReadMatch = pathname.match(
        /^\/api\/packs\/([^/]+)\/chapters\/([^/]+)\/sections\/([^/]+)\/read$/
      );
      if (secReadMatch && method === "POST") {
        const pack = getTopicPackById(decodeURIComponent(secReadMatch[1]));
        if (!pack) return sendJson(res, 404, { error: "未找到专题包" });
        const state = loadCourseRuntime(pack);
        const prog = state.sections[secReadMatch[3]];
        if (!prog) return sendJson(res, 404, { error: "未找到该节" });
        prog.read_completed = true;
        if (prog.mastery_level === 0) prog.mastery_level = 1;
        saveCourseRuntime(state);
        return sendJson(res, 200, { ok: true, progress: prog });
      }

      const secQuizMatch = pathname.match(
        /^\/api\/packs\/([^/]+)\/chapters\/([^/]+)\/sections\/([^/]+)\/submit-quiz$/
      );
      if (secQuizMatch && method === "POST") {
        const pack = getTopicPackById(decodeURIComponent(secQuizMatch[1]));
        if (!pack) return sendJson(res, 404, { error: "未找到专题包" });
        const ch = pack.chapters.find((c) => c.chapter_id === secQuizMatch[2]);
        const sec = ch?.sections.find((s) => s.section_id === secQuizMatch[3]);
        if (!ch || !sec) return sendJson(res, 404, { error: "未找到对应章节" });

        const body = await readJsonBody<{
          answers?: Record<string, string | string[]>;
        }>(req);
        const state = loadCourseRuntime(pack);
        const { report, nextState } = await gradeSectionQuizSubmission({
          pack,
          chapter: ch,
          section: sec,
          state,
          answers: body.answers || {},
          settings: loadServerSettings(),
        });

        saveCourseRuntime(nextState);
        appendExamLog(report as unknown as Record<string, unknown>);
        return sendJson(res, 200, {
          report,
          progress: nextState.sections[sec.section_id],
        });
      }

      const chExamGetMatch = pathname.match(
        /^\/api\/packs\/([^/]+)\/chapters\/([^/]+)\/exam$/
      );
      if (chExamGetMatch && method === "GET") {
        const pack = getTopicPackById(decodeURIComponent(chExamGetMatch[1]));
        if (!pack) return sendJson(res, 404, { error: "未找到专题包" });
        const ch = pack.chapters.find((c) => c.chapter_id === chExamGetMatch[2]);
        if (!ch) return sendJson(res, 404, { error: "未找到该章" });

        const state = loadCourseRuntime(pack);
        const assembled = buildChapterExam(ch, state);
        return sendJson(res, 200, {
          chapter: { chapter_id: ch.chapter_id, title: ch.title },
          exam: {
            objective_questions: assembled.objective_questions.map(
              sanitizeObjectiveForClient
            ),
            capstone_synthesis: {
              id: assembled.capstone_synthesis.id,
              type: "open_synthesis",
              question: assembled.capstone_synthesis.question,
            },
          },
        });
      }

      const chExamSubmitMatch = pathname.match(
        /^\/api\/packs\/([^/]+)\/chapters\/([^/]+)\/submit-exam$/
      );
      if (chExamSubmitMatch && method === "POST") {
        const pack = getTopicPackById(decodeURIComponent(chExamSubmitMatch[1]));
        if (!pack) return sendJson(res, 404, { error: "未找到专题包" });
        const ch = pack.chapters.find((c) => c.chapter_id === chExamSubmitMatch[2]);
        if (!ch) return sendJson(res, 404, { error: "未找到该章" });

        const body = await readJsonBody<{
          question_ids?: string[];
          answers?: Record<string, string | string[]>;
        }>(req);

        const state = loadCourseRuntime(pack);
        const { report, nextState } = await gradeChapterExamSubmission({
          pack,
          chapter: ch,
          state,
          questionIds: body.question_ids || [],
          answers: body.answers || {},
          settings: loadServerSettings(),
        });

        saveCourseRuntime(nextState);
        appendExamLog(report as unknown as Record<string, unknown>);
        return sendJson(res, 200, {
          report,
          chapter_progress: nextState.chapters[ch.chapter_id],
        });
      }

      // --- Static PWA Frontend ---
      let decodedPath = pathname;
      try {
        decodedPath = decodeURIComponent(pathname);
      } catch {
        res.writeHead(400);
        res.end("Bad Request");
        return;
      }
      const safePath = decodedPath === "/" ? "/index.html" : decodedPath;
      const fullPath = path.resolve(PUBLIC_DIR, "." + safePath);
      if (fullPath !== PUBLIC_DIR && !fullPath.startsWith(PUBLIC_DIR + path.sep)) {
        res.writeHead(403);
        res.end("Forbidden");
        return;
      }

      if (fs.existsSync(fullPath) && fs.statSync(fullPath).isFile()) {
        const ext = path.extname(fullPath);
        res.writeHead(200, {
          "Content-Type": MIME_TYPES[ext] || "application/octet-stream",
        });
        fs.createReadStream(fullPath).pipe(res);
        return;
      }

      const indexFile = path.join(PUBLIC_DIR, "index.html");
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      fs.createReadStream(indexFile).pipe(res);
    } catch (err: any) {
      sendJson(res, 500, { error: err?.message || "Internal Server Error" });
    }
  });
}

if (require.main === module) {
  const port = Number(process.env.PORT || 3789);
  const host = process.env.HOST || "127.0.0.1";
  const server = createAppServer();
  server.listen(port, host, () => {
    console.log(`[Self-Learning-Anything] listening on http://${host}:${port}`);
    console.log(`[Self-Learning-Anything] due reminders endpoint: http://127.0.0.1:${port}/api/reminders/due`);
  });
}
