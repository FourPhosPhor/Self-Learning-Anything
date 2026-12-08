import fs from "node:fs";
import path from "node:path";
import {
  AppSettings,
  CourseRuntimeState,
  TopicPack,
} from "./types/topicPack";
import {
  computeCourseOverallPct,
  createInitialCourseState,
} from "./engine/quizGrader";

export const ROOT_DIR = path.resolve(__dirname, "..");
export const PACKS_DIR = path.join(ROOT_DIR, "packs");
export const DATA_DIR = path.join(ROOT_DIR, "data");
export const RUNTIME_DIR = path.join(DATA_DIR, "runtime");
export const SETTINGS_FILE = path.join(DATA_DIR, "settings.json");
export const LOG_FILE = path.join(DATA_DIR, "exam_log.jsonl");

export function ensureDirs(): void {
  fs.mkdirSync(PACKS_DIR, { recursive: true });
  fs.mkdirSync(RUNTIME_DIR, { recursive: true });
}

export function loadDotEnv(): void {
  const envPath = path.join(ROOT_DIR, ".env");
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, "utf-8").split(/\r?\n/);
  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    const val = line.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
    if (!(key in process.env)) {
      process.env[key] = val;
    }
  }
}

function atomicWriteJson(targetPath: string, data: unknown): void {
  const tmp = `${targetPath}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), "utf-8");
  fs.renameSync(tmp, targetPath);
}

export function loadAllTopicPacks(): TopicPack[] {
  ensureDirs();
  const files = fs
    .readdirSync(PACKS_DIR)
    .filter((f) => f.endsWith(".json"))
    .sort();

  const packs: TopicPack[] = [];
  for (const file of files) {
    try {
      const raw = fs.readFileSync(path.join(PACKS_DIR, file), "utf-8");
      const parsed = JSON.parse(raw) as TopicPack;
      if (parsed?.manifest?.pack_id && Array.isArray(parsed?.chapters)) {
        packs.push(parsed);
      }
    } catch {
      // Skip malformed files
    }
  }
  return packs;
}

export function getTopicPackById(packId: string): TopicPack | null {
  return (
    loadAllTopicPacks().find((p) => p.manifest.pack_id === packId) ?? null
  );
}

export function saveTopicPackToDisk(pack: TopicPack): void {
  ensureDirs();
  const safeId = pack.manifest.pack_id.replace(/[^a-zA-Z0-9_-]/g, "_");
  atomicWriteJson(path.join(PACKS_DIR, `${safeId}.json`), pack);
}

export function loadCourseRuntime(pack: TopicPack): CourseRuntimeState {
  ensureDirs();
  const safeId = pack.manifest.pack_id.replace(/[^a-zA-Z0-9_-]/g, "_");
  const file = path.join(RUNTIME_DIR, `${safeId}.json`);
  if (fs.existsSync(file)) {
    try {
      const saved = JSON.parse(
        fs.readFileSync(file, "utf-8")
      ) as CourseRuntimeState;
      const fresh = createInitialCourseState(pack);
      return {
        pack_id: pack.manifest.pack_id,
        sections: { ...fresh.sections, ...saved.sections },
        chapters: { ...fresh.chapters, ...saved.chapters },
        recent_reports: Array.isArray(saved.recent_reports)
          ? saved.recent_reports
          : [],
      };
    } catch {
      // Fall back to fresh state
    }
  }
  const initial = createInitialCourseState(pack);
  saveCourseRuntime(initial);
  return initial;
}

export function saveCourseRuntime(state: CourseRuntimeState): void {
  ensureDirs();
  const safeId = state.pack_id.replace(/[^a-zA-Z0-9_-]/g, "_");
  atomicWriteJson(path.join(RUNTIME_DIR, `${safeId}.json`), state);
}

export function appendExamLog(entry: Record<string, unknown>): void {
  ensureDirs();
  fs.appendFileSync(
    LOG_FILE,
    `${JSON.stringify({ ...entry, created_at: new Date().toISOString() })}\n`,
    "utf-8"
  );
}

export function loadServerSettings(): AppSettings {
  ensureDirs();
  const fromEnv: AppSettings = {
    baseUrl: process.env.LLM_BASE_URL || "https://api.deepseek.com/v1",
    apiKey: process.env.LLM_API_KEY || "",
    graderModel: process.env.LLM_GRADER_MODEL || "deepseek-reasoner",
    tutorModel: process.env.LLM_TUTOR_MODEL || "deepseek-chat",
  };
  if (!fs.existsSync(SETTINGS_FILE)) return fromEnv;
  try {
    const saved = JSON.parse(fs.readFileSync(SETTINGS_FILE, "utf-8"));
    return {
      ...fromEnv,
      ...saved,
      apiKey: saved.apiKey || fromEnv.apiKey,
    };
  } catch {
    return fromEnv;
  }
}

export function saveServerSettings(patch: Partial<AppSettings>): AppSettings {
  const current = loadServerSettings();
  const next: AppSettings = {
    ...current,
    ...patch,
    apiKey:
      typeof patch.apiKey === "string" && patch.apiKey.trim().length > 0
        ? patch.apiKey.trim()
        : current.apiKey,
  };
  atomicWriteJson(SETTINGS_FILE, next);
  return next;
}

export function maskSettingsForClient(settings: AppSettings) {
  const key = settings.apiKey || "";
  return {
    baseUrl: settings.baseUrl,
    graderModel: settings.graderModel,
    tutorModel: settings.tutorModel,
    hasApiKey: key.length > 0,
    apiKeyPreview:
      key.length > 8 ? `${key.slice(0, 4)}...${key.slice(-4)}` : key ? "已配置" : "",
  };
}

export function getPackSummary(pack: TopicPack) {
  const st = loadCourseRuntime(pack);
  const today = new Date().toISOString().slice(0, 10);
  const allSecs = pack.chapters.flatMap((c) => c.sections);
  const studiedCount = allSecs.filter(
    (s) => st.sections[s.section_id]?.read_completed
  ).length;
  const dueCount = allSecs.filter((s) => {
    const p = st.sections[s.section_id];
    return p?.next_review_at && p.next_review_at <= today;
  }).length;

  return {
    pack_id: pack.manifest.pack_id,
    series: pack.manifest.series,
    title: pack.manifest.title,
    attribution: pack.manifest.attribution,
    chapter_count: pack.chapters.length,
    section_count: allSecs.length,
    studied_count: studiedCount,
    overall_pct: computeCourseOverallPct(pack, st),
    due_review_count: dueCount,
  };
}

export function buildDueRemindersPayload(now: Date = new Date()) {
  const today = now.toISOString().slice(0, 10);
  const packs = loadAllTopicPacks();
  let totalDue = 0;

  const packList = packs.map((pack) => {
    const st = loadCourseRuntime(pack);
    const dueSections: Array<{
      chapter_id: string;
      section_id: string;
      title: string;
      mastery_level: number;
      next_review_at: string;
    }> = [];

    for (const ch of pack.chapters) {
      for (const sec of ch.sections) {
        const p = st.sections[sec.section_id];
        if (p?.next_review_at && p.next_review_at <= today) {
          dueSections.push({
            chapter_id: ch.chapter_id,
            section_id: sec.section_id,
            title: `${ch.title.split(" ")[0]} ${sec.title}`,
            mastery_level: p.mastery_level,
            next_review_at: p.next_review_at,
          });
        }
      }
    }

    totalDue += dueSections.length;
    return {
      pack_id: pack.manifest.pack_id,
      title: pack.manifest.title,
      overall_pct: computeCourseOverallPct(pack, st),
      due_sections: dueSections,
    };
  });

  const summary =
    totalDue > 0
      ? `今日有 ${totalDue} 个教材小节到期间隔复习：${packList
          .flatMap((p) => p.due_sections.map((d) => `「${d.title}」(${d.mastery_level}/5)`))
          .slice(0, 5)
          .join("、")}。`
      : "今日暂无到期复习小节，可按章节继续学习新教材并完成节考。";

  return {
    generated_at: now.toISOString(),
    total_due_sections: totalDue,
    has_due_items: totalDue > 0,
    summary_text: summary,
    packs: packList,
  };
}
