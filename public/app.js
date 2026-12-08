const LANG_STORAGE_KEY = "socratic_ui_lang";

function resolveSystemLang() {
  const langs =
    Array.isArray(navigator.languages) && navigator.languages.length > 0
      ? navigator.languages
      : [navigator.language || "en"];
  const primary = String(langs[0] || "en").toLowerCase();
  return primary.startsWith("zh") ? "zh" : "en";
}

const I18N = {
  zh: {
    docTitle: "Self-Learning-Anything · 教材学习与严格评测",
    navAria: "主导航",
    tabHome: "专题库",
    tabCourse: "教材目录",
    tabHistory: "成绩记录",
    tabSettings: "设置",
    requestFailed: "请求失败 ({status})",
    bootFailed: "启动失败：{msg}",

    // Home
    myLibrary: "我的专题库",
    uploadPack: "+ 上传专题包",
    uploadHint:
      "将新专题包 <code>.json</code> 放进服务器 <code>packs/</code> 目录或直接上传，刷新即开新课。",
    noPacks: "暂无专题包。",
    chaptersSections: "{chapters} 章 · {sections} 节",
    masteryStudied: "掌握度 {pct}% · 已读 {studied}/{total} 节",
    dueReviewBadge: "{count} 节待复习",
    sourceLine: "来源：{author} · {license}",
    enterCourseBtn: "进入教材目录与考试",
    importedToast: "已导入：{title}",
    importFailedToast: "导入失败：{msg}",

    // Course Outline
    selectPackFirst: "请先在「专题库」选择专题。",
    courseOutlineTitle: "教材目录",
    masteryBadge: "掌握度 {pct}%",
    bestScoreLevel: "最高 {score} 分 · Lv.{level}",
    readPendingQuiz: "已读教材 · 待节考",
    notStarted: "未学",
    studySectionBtn: "学习本节教材",
    sectionQuizBtn: "本节考试 ({count}+1题)",
    chapterExamTitle: "本章综合考试",
    bestScoreOnly: "最高 {score} 分",
    drawnFromSections: "从各节节考抽题",
    chapterExamDesc:
      "学完本章各节后参加：优先抽取你在各节做错的客观题 + 1 道跨节综合陈述题。",
    startChapterExamBtn: "开始本章综合考试",

    // Reader
    backToOutline: "← 返回目录",
    reviewHighlightBadge: "错题建议回看此小节",
    keyPointsHeading: "本小节核心要点",
    finishReadStartQuiz: "本节教材已读完，接受本节考试 →",

    // Quiz
    sectionQuizTag: "节考",
    chapterExamTag: "章考",
    sectionQuizTitleSuffix: " · 节考",
    sectionQuizSubtitle:
      "客观题（单选 / 多选 / 填空 / 匹配拼图）+ 1 道 AI 严苛综合陈述",
    chapterExamTitleSuffix: " · 本章综合考试",
    chapterExamSubtitle:
      "从本章各节节考中抽题（优先抽历史错题）+ 1 道跨节综合陈述",
    qMcqLabel: "第 {num} 题 · 单选题",
    qMultiLabel: "第 {num} 题 · 多选题（可多选）",
    qFillLabel: "第 {num} 题 · 填空题",
    qClozeLabel: "第 {num} 题 · 匹配式拼图填空",
    blankPlaceholder: "填入关键词（不区分大小写）",
    clozeSlotPlaceholder: "空 {num}",
    clozeHint:
      "拖动词块精准松手到目标空格中（也可点词块再点空格）；空格内词块可再次拖到其他空格互换或拖回下方词池。",
    clozeAllPlaced:
      "词块已全部填入，可拖动任意空格内的词块互换或拖回此处",
    openCapstoneBadge: "压轴 · 综合陈述题（AI 防谄媚严苛判分）",
    openCapstoneHint:
      "手机上推荐直接用键盘语音听写口述，说清因果机制即可，不要堆套话。",
    openCapstonePlaceholder: "用 2–4 句话陈述你的理解...",
    submittingExamBtn: "正在批改客观题并请 AI 严苛审核综合陈述...",
    submitExamBtn: "交卷并查看逐题解析与回看定位",

    // Report
    typeMcq: "单选题",
    typeMulti: "多选题",
    typeFill: "填空题",
    typeCloze: "匹配式拼图填空",
    typeOpen: "综合陈述题",
    sectionReportEyebrow: "节考成绩单",
    chapterReportEyebrow: "本章综合考试成绩单",
    scoreUnit: "分",
    reportPassed: "✓ 达标通过（已自动排入间隔复习计划）",
    reportFailed: "✗ 未达标（请点击下方错题的回看按钮重读对应教材小节）",
    reportSummaryTail: "客观题 {correct}/{total} · 综合陈述 {verdict}",
    questionItemTitle: "第 {num} 题 · {type}",
    yourAnswer: "你的作答：",
    referenceAnswer: "参考答案：",
    commentLabel: "评语：",
    whyWrongLabel: "错因解析：",
    verbatimQuote: "原文举证：“{quote}”",
    missingPointFallback: "回答中未找到该要点",
    jumpReviewBtn: "回看教材：{chapter} {section} · {subsection} →",
    backToCourseBtn: "返回教材目录",

    // History
    historyTitle: "成绩与错题记录",
    noHistoryHint: "还没有交卷记录，先去教材目录学一节并参加节考吧。",
    historyObjMeta: "客观题 {correct}/{total} · 综合陈述 {verdict} · {time}",

    // Settings
    settingsTitle: "模型与服务设置",
    langCardTitle: "界面语言 / Language",
    langLabel: "显示语言（默认跟随浏览器系统语言）",
    langOptionAuto: "跟随系统（当前检测：{detected}）",
    langOptionZh: "简体中文",
    langOptionEn: "English",
    langNameZh: "简体中文",
    langNameEn: "English",
    langChangedToast: "界面语言已切换为简体中文",
    langAutoToast: "已切换为跟随系统语言（当前：简体中文）",
    llmCardTitle:
      "OpenAI 兼容接口（客观题 0 token 秒批，综合陈述题走严苛 Grader）",
    baseUrlLabel: "Base URL",
    apiKeyLabel: "API Key（当前：{status}，留空不改）",
    notConfigured: "未配置",
    configured: "已配置",
    apiKeyPlaceholder: "输入新密钥以覆盖",
    graderModelLabel: "Grader 严苛阅卷模型",
    saveSettingsBtn: "保存到服务器",
    settingsSavedToast: "服务端模型配置已保存",
    calibrationTitle: "考官严苛度一键校准",
    calibrationDesc:
      "测试你的 Grader 模型是否会对自信敷衍或蒙对结论的回答谄媚放水。",
    calibratingBtn: "测试中...",
    runCalibrationBtn: "运行防谄媚校准测试",
    calPassed: "✓ 合格",
    calFailed: "✗ 放水/误判",
    calDetail: "期望 {expected} / 实际 {actual} — {reason}",
    webhookTitle: "接入外部定时提醒（Cron / Bot / Webhook）",
    webhookDesc:
      "在服务器上用定时任务或个人助手请求以下本地接口，即可获取所有到期复习小节与提醒文案：",
  },
  en: {
    docTitle: "Self-Learning-Anything · Socratic Tutor",
    navAria: "Main navigation",
    tabHome: "Library",
    tabCourse: "Course",
    tabHistory: "History",
    tabSettings: "Settings",
    requestFailed: "Request failed ({status})",
    bootFailed: "Failed to start: {msg}",

    // Home
    myLibrary: "Topic Library",
    uploadPack: "+ Import Pack",
    uploadHint:
      "Drop a Topic Pack <code>.json</code> into the server's <code>packs/</code> folder or upload it here, then refresh to start learning.",
    noPacks: "No topic packs found.",
    chaptersSections: "{chapters} ch · {sections} sec",
    masteryStudied: "Mastery {pct}% · Read {studied}/{total}",
    dueReviewBadge: "{count} due for review",
    sourceLine: "Source: {author} · {license}",
    enterCourseBtn: "Open Textbook & Exams",
    importedToast: "Imported: {title}",
    importFailedToast: "Import failed: {msg}",

    // Course Outline
    selectPackFirst: "Please select a topic pack in Library first.",
    courseOutlineTitle: "Course Outline",
    masteryBadge: "Mastery {pct}%",
    bestScoreLevel: "Best {score} · Lv.{level}",
    readPendingQuiz: "Read · Quiz Pending",
    notStarted: "Not Started",
    studySectionBtn: "Read Section",
    sectionQuizBtn: "Section Quiz ({count}+1)",
    chapterExamTitle: "Chapter Comprehensive Exam",
    bestScoreOnly: "Best {score}",
    drawnFromSections: "Drawn from section quizzes",
    chapterExamDesc:
      "Take after finishing all sections: prioritizes previously missed objective questions + 1 cross-section synthesis prompt.",
    startChapterExamBtn: "Start Chapter Exam",

    // Reader
    backToOutline: "← Outline",
    reviewHighlightBadge: "Review recommended for missed question",
    keyPointsHeading: "Key Takeaways",
    finishReadStartQuiz: "Finished reading — Take Section Quiz →",

    // Quiz
    sectionQuizTag: "Section Quiz",
    chapterExamTag: "Chapter Exam",
    sectionQuizTitleSuffix: " · Section Quiz",
    sectionQuizSubtitle:
      "Objective items (MCQ / Multi-Select / Fill-Blank / Cloze Puzzle) + 1 Strict AI Synthesis",
    chapterExamTitleSuffix: " · Chapter Exam",
    chapterExamSubtitle:
      "Sampled from all sections (prioritizing past mistakes) + 1 Cross-Section Synthesis",
    qMcqLabel: "Q{num} · Single Choice",
    qMultiLabel: "Q{num} · Multi-Select",
    qFillLabel: "Q{num} · Fill in the Blank",
    qClozeLabel: "Q{num} · Cloze Puzzle",
    blankPlaceholder: "Enter keyword (case-insensitive)",
    clozeSlotPlaceholder: "Slot {num}",
    clozeHint:
      "Drag a tile directly onto a slot (or tap a tile, then tap a slot). Filled tiles can be dragged to swap slots or dropped outside to return to the bank.",
    clozeAllPlaced:
      "All tiles placed — drag any filled slot to swap or drop outside to return it here.",
    openCapstoneBadge: "Capstone · Open Synthesis (Anti-Sycophancy AI Grader)",
    openCapstoneHint:
      "Voice dictation on mobile works great here — explain the causal mechanism clearly without filler.",
    openCapstonePlaceholder: "Explain your reasoning in 2–4 sentences...",
    submittingExamBtn: "Grading objective items & running strict AI review...",
    submitExamBtn: "Submit & Review Mistakes",

    // Report
    typeMcq: "Single Choice",
    typeMulti: "Multi-Select",
    typeFill: "Fill-Blank",
    typeCloze: "Cloze Puzzle",
    typeOpen: "Open Synthesis",
    sectionReportEyebrow: "SECTION QUIZ REPORT",
    chapterReportEyebrow: "CHAPTER EXAM REPORT",
    scoreUnit: "pts",
    reportPassed: "✓ Passed (automatically scheduled for spaced repetition)",
    reportFailed:
      "✗ Not passed (use the jump-back buttons below to review missed subsections)",
    reportSummaryTail: "Objective {correct}/{total} · Synthesis {verdict}",
    questionItemTitle: "Q{num} · {type}",
    yourAnswer: "Your answer: ",
    referenceAnswer: "Reference answer: ",
    commentLabel: "Feedback: ",
    whyWrongLabel: "Why it was wrong: ",
    verbatimQuote: 'Verbatim quote: "{quote}"',
    missingPointFallback: "Required point not found in your answer",
    jumpReviewBtn: "Review textbook: {chapter} {section} · {subsection} →",
    backToCourseBtn: "Back to Course Outline",

    // History
    historyTitle: "Score & Mistake History",
    noHistoryHint:
      "No exam submissions yet. Read a section in Course Outline and take its quiz first.",
    historyObjMeta: "Objective {correct}/{total} · Synthesis {verdict} · {time}",

    // Settings
    settingsTitle: "Model & App Settings",
    langCardTitle: "Language / 界面语言",
    langLabel: "Display language (defaults to browser system language)",
    langOptionAuto: "Follow System (Detected: {detected})",
    langOptionZh: "简体中文",
    langOptionEn: "English",
    langNameZh: "简体中文",
    langNameEn: "English",
    langChangedToast: "UI language switched to English",
    langAutoToast: "Following system language (Current: English)",
    llmCardTitle:
      "OpenAI-Compatible API (Objective items graded locally at 0 tokens; Open Synthesis uses strict Grader)",
    baseUrlLabel: "Base URL",
    apiKeyLabel: "API Key (Current: {status}; leave blank to keep)",
    notConfigured: "Not set",
    configured: "Configured",
    apiKeyPlaceholder: "Enter new API key to overwrite",
    graderModelLabel: "Strict Grader Model",
    saveSettingsBtn: "Save to Server",
    settingsSavedToast: "Server model settings saved",
    calibrationTitle: "Anti-Sycophancy Calibration",
    calibrationDesc:
      "Benchmark whether your Grader model rejects confident handwaving and lucky guesses with flawed reasoning.",
    calibratingBtn: "Running calibration...",
    runCalibrationBtn: "Run Anti-Sycophancy Calibration",
    calPassed: "✓ Passed",
    calFailed: "✗ Too lenient / Misjudged",
    calDetail: "Expected {expected} / Actual {actual} — {reason}",
    webhookTitle: "External Due-Review Reminders (Cron / Bot / Webhook)",
    webhookDesc:
      "Poll this local endpoint from cron or your personal assistant to fetch due sections and a ready-to-send summary:",
  },
};

const savedLangPref = localStorage.getItem(LANG_STORAGE_KEY);
const appState = {
  langPref:
    savedLangPref === "zh" || savedLangPref === "en" || savedLangPref === "auto"
      ? savedLangPref
      : "auto",
  tab: "home",
  packs: [],
  activePackId: localStorage.getItem("socratic_active_pack") || "",
  course: null,
  activeSectionData: null,
  highlightSubsection: "",
  activeExam: null,
  answers: {},
  selectedPuzzleTile: null,
  lastReport: null,
  settings: null,
  calibrationResults: null,
  busy: false,
};

function getEffectiveLang() {
  return appState.langPref === "zh" || appState.langPref === "en"
    ? appState.langPref
    : resolveSystemLang();
}

function t(key, vars = {}) {
  const lang = getEffectiveLang();
  const dict = I18N[lang] || I18N.en;
  let template = dict[key] ?? I18N.en[key] ?? key;
  for (const [k, v] of Object.entries(vars)) {
    template = template.replaceAll(`{${k}}`, String(v ?? ""));
  }
  return template;
}

function applyDocumentLang() {
  const lang = getEffectiveLang();
  document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
  document.title = t("docTitle");
  const nav = document.querySelector(".tab-bar");
  if (nav) nav.setAttribute("aria-label", t("navAria"));
  const tabLabels = {
    home: t("tabHome"),
    course: t("tabCourse"),
    history: t("tabHistory"),
    settings: t("tabSettings"),
  };
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    const label = tabLabels[btn.dataset.tab];
    if (label) btn.textContent = label;
  });
}

function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.remove("hidden");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.add("hidden"), 2600);
}

async function api(url, options = {}) {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok)
    throw new Error(data.error || t("requestFailed", { status: res.status }));
  return data;
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderMathIfAvailable() {
  if (typeof window.renderMathInElement === "function") {
    window.renderMathInElement(document.getElementById("view-root"), {
      delimiters: [
        { left: "$$", right: "$$", display: true },
        { left: "$", right: "$", display: false },
      ],
      throwOnError: false,
    });
  }
}

async function refreshPacks() {
  const data = await api("/api/packs");
  appState.packs = data.packs || [];
  if (
    !appState.activePackId ||
    !appState.packs.some((p) => p.pack_id === appState.activePackId)
  ) {
    appState.activePackId = appState.packs[0]?.pack_id || "";
    localStorage.setItem("socratic_active_pack", appState.activePackId);
  }
}

async function refreshCourse() {
  if (!appState.activePackId) return;
  appState.course = await api(
    `/api/packs/${encodeURIComponent(appState.activePackId)}/course`
  );
}

async function refreshSettings() {
  appState.settings = await api("/api/settings");
}

function setTab(tab) {
  appState.tab = tab;
  const navTab =
    tab === "reader" || tab === "quiz" || tab === "report" ? "course" : tab;
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.tab === navTab);
  });
  window.scrollTo({ top: 0, behavior: "instant" });
  render();
}

function initExamAnswers(objectiveQuestions) {
  const ans = {};
  for (const q of objectiveQuestions) {
    if (q.type === "multi_select") {
      ans[q.id] = [];
    } else if (q.type === "cloze_match") {
      ans[q.id] = Array(q.slot_count).fill("");
    } else {
      ans[q.id] = "";
    }
  }
  return ans;
}

async function openSectionReader(chapterId, sectionId, highlightSubsection = "") {
  try {
    const data = await api(
      `/api/packs/${encodeURIComponent(appState.activePackId)}/chapters/${encodeURIComponent(chapterId)}/sections/${encodeURIComponent(sectionId)}`
    );
    appState.activeSectionData = data;
    appState.highlightSubsection = highlightSubsection;
    setTab("reader");
  } catch (err) {
    showToast(err.message);
  }
}

async function startSectionQuiz(chapterId, sectionId) {
  try {
    await api(
      `/api/packs/${encodeURIComponent(appState.activePackId)}/chapters/${encodeURIComponent(chapterId)}/sections/${encodeURIComponent(sectionId)}/read`,
      { method: "POST" }
    );
    const data = await api(
      `/api/packs/${encodeURIComponent(appState.activePackId)}/chapters/${encodeURIComponent(chapterId)}/sections/${encodeURIComponent(sectionId)}`
    );
    appState.activeSectionData = data;
    appState.activeExam = {
      mode: "section",
      chapterId,
      sectionId,
      rawTitle: data.section.title,
      objective_questions: data.section.quiz.objective_questions,
      open_question: data.section.quiz.open_synthesis,
    };
    appState.answers = initExamAnswers(data.section.quiz.objective_questions);
    appState.selectedPuzzleTile = null;
    await refreshCourse();
    setTab("quiz");
  } catch (err) {
    showToast(err.message);
  }
}

async function startChapterExam(chapterId) {
  try {
    const data = await api(
      `/api/packs/${encodeURIComponent(appState.activePackId)}/chapters/${encodeURIComponent(chapterId)}/exam`
    );
    appState.activeExam = {
      mode: "chapter",
      chapterId,
      rawTitle: data.chapter.title,
      objective_questions: data.exam.objective_questions,
      open_question: data.exam.capstone_synthesis,
    };
    appState.answers = initExamAnswers(data.exam.objective_questions);
    appState.selectedPuzzleTile = null;
    setTab("quiz");
  } catch (err) {
    showToast(err.message);
  }
}

function getAvailableBankTiles(q) {
  const placed = Array.isArray(appState.answers[q.id])
    ? appState.answers[q.id]
    : [];
  const usedCounts = {};
  for (const val of placed) {
    if (val) usedCounts[val] = (usedCounts[val] || 0) + 1;
  }
  const available = [];
  for (const tile of q.word_bank) {
    if (usedCounts[tile] > 0) {
      usedCounts[tile] -= 1;
    } else {
      available.push(tile);
    }
  }
  return available;
}

function renderClozeQuestion(q, idx) {
  const slots = Array.isArray(appState.answers[q.id])
    ? appState.answers[q.id]
    : Array(q.slot_count).fill("");

  const htmlParagraph = escapeHtml(q.template).replace(
    /\{\{(\d+)\}\}/g,
    (_, numStr) => {
      const slotIdx = Number(numStr);
      const val = slots[slotIdx] || "";
      const isFilled = val.length > 0;
      return `<span class="cloze-slot ${isFilled ? "filled" : ""}" data-cloze-slot="${escapeHtml(q.id)}|${slotIdx}" data-slot-text="${escapeHtml(val)}">${
        isFilled
          ? escapeHtml(val)
          : escapeHtml(t("clozeSlotPlaceholder", { num: slotIdx + 1 }))
      }</span>`;
    }
  );

  const bankTiles = getAvailableBankTiles(q);
  const bankHtml =
    bankTiles.length > 0
      ? bankTiles
          .map((tile, tIdx) => {
            const isSel =
              appState.selectedPuzzleTile &&
              appState.selectedPuzzleTile.qid === q.id &&
              appState.selectedPuzzleTile.fromSlot === null &&
              appState.selectedPuzzleTile.text === tile;
            return `<span class="puzzle-tile ${isSel ? "selected" : ""}" data-puzzle-tile="${escapeHtml(q.id)}|${tIdx}" data-tile-text="${escapeHtml(tile)}">${escapeHtml(tile)}</span>`;
          })
          .join("")
      : `<span class="hint" style="margin:4px 0">${escapeHtml(t("clozeAllPlaced"))}</span>`;

  return `
    <div class="card" data-cloze-card="${escapeHtml(q.id)}">
      <div class="row-between">
        <span class="badge">${escapeHtml(t("qClozeLabel", { num: idx + 1 }))}</span>
        <span class="hint" style="margin:0">${escapeHtml(q.section_ref.split(" ")[0])}</span>
      </div>
      <div class="q-stem">${escapeHtml(q.question)}</div>
      <p class="hint">${escapeHtml(t("clozeHint"))}</p>
      <div class="cloze-paragraph">${htmlParagraph}</div>
      <div class="puzzle-bank" data-puzzle-bank="${escapeHtml(q.id)}">${bankHtml}</div>
    </div>`;
}

function renderHome() {
  const cards = appState.packs
    .map(
      (p) => `
      <div class="card ${p.pack_id === appState.activePackId ? "highlight" : ""}">
        <div class="row-between" style="margin-bottom:6px">
          <span class="hint" style="margin:0">${escapeHtml(p.series)}</span>
          <span class="badge">${escapeHtml(t("chaptersSections", { chapters: p.chapter_count, sections: p.section_count }))}</span>
        </div>
        <div style="font-size:17px;font-weight:800;line-height:1.4">${escapeHtml(p.title)}</div>
        <div class="progress-track"><div class="progress-fill" style="width:${p.overall_pct}%"></div></div>
        <div class="row-between" style="margin-bottom:8px">
          <span class="hint" style="margin:0">${escapeHtml(t("masteryStudied", { pct: p.overall_pct, studied: p.studied_count, total: p.section_count }))}</span>
          ${p.due_review_count > 0 ? `<span class="badge fail">${escapeHtml(t("dueReviewBadge", { count: p.due_review_count }))}</span>` : ""}
        </div>
        <div class="hint" style="font-size:11px;margin-bottom:12px">
          ${escapeHtml(t("sourceLine", { author: p.attribution.author, license: p.attribution.license }))}
        </div>
        <button class="btn accent full" data-open-pack="${escapeHtml(p.pack_id)}">${escapeHtml(t("enterCourseBtn"))}</button>
      </div>`
    )
    .join("");

  return `
    <div class="page-header">
      <div>
        <div class="eyebrow">SELF-LEARNING-ANYTHING</div>
        <h1 class="page-title">${escapeHtml(t("myLibrary"))}</h1>
      </div>
      <label class="btn primary sm" style="cursor:pointer">
        ${escapeHtml(t("uploadPack"))}
        <input id="pack-upload-input" type="file" accept=".json,application/json" class="hidden" />
      </label>
    </div>
    <p class="hint">${t("uploadHint")}</p>
    ${cards || `<div class="card"><p class="hint">${escapeHtml(t("noPacks"))}</p></div>`}
  `;
}

function renderCourseOutline() {
  if (!appState.course) {
    return `<div class="card"><p class="hint">${escapeHtml(t("selectPackFirst"))}</p></div>`;
  }
  const c = appState.course;
  const chaptersHtml = c.chapters
    .map((ch) => {
      const chProg = ch.chapter_progress;
      const secsHtml = ch.sections
        .map((sec) => {
          const p = sec.progress;
          const statusBadge =
            p.best_score !== null
              ? `<span class="badge ${p.best_score >= 75 ? "pass" : "fail"}">${escapeHtml(t("bestScoreLevel", { score: p.best_score, level: p.mastery_level }))}</span>`
              : p.read_completed
              ? `<span class="badge">${escapeHtml(t("readPendingQuiz"))}</span>`
              : `<span class="badge">${escapeHtml(t("notStarted"))}</span>`;

          return `
            <div class="card" style="padding:14px;margin-bottom:10px">
              <div class="row-between" style="margin-bottom:6px">
                <strong style="font-size:14.5px">${escapeHtml(sec.title)}</strong>
                ${statusBadge}
              </div>
              <p class="hint" style="margin-bottom:10px">${escapeHtml(sec.lead)}</p>
              <div class="row-between" style="gap:8px">
                <button class="btn soft full" data-read-sec="${escapeHtml(ch.chapter_id)}|${escapeHtml(sec.section_id)}">${escapeHtml(t("studySectionBtn"))}</button>
                <button class="btn primary full" data-quiz-sec="${escapeHtml(ch.chapter_id)}|${escapeHtml(sec.section_id)}">${escapeHtml(t("sectionQuizBtn", { count: sec.objective_count }))}</button>
              </div>
            </div>`;
        })
        .join("");

      return `
        <div style="margin-bottom:22px">
          <div class="card dark">
            <div class="eyebrow" style="color:#d9a441">CHAPTER</div>
            <div style="font-size:18px;font-weight:800;margin:4px 0 6px">${escapeHtml(ch.title)}</div>
            <div style="font-size:13px;opacity:0.86;line-height:1.6">${escapeHtml(ch.intro)}</div>
          </div>
          ${secsHtml}
          <div class="card highlight" style="padding:14px">
            <div class="row-between" style="margin-bottom:8px">
              <strong style="font-size:14.5px">${escapeHtml(t("chapterExamTitle"))}</strong>
              ${
                chProg.best_exam_score !== null
                  ? `<span class="badge ${chProg.exam_passed ? "pass" : "fail"}">${escapeHtml(t("bestScoreOnly", { score: chProg.best_exam_score }))}</span>`
                  : `<span class="badge">${escapeHtml(t("drawnFromSections"))}</span>`
              }
            </div>
            <p class="hint">${escapeHtml(t("chapterExamDesc"))}</p>
            <button class="btn accent full" data-exam-ch="${escapeHtml(ch.chapter_id)}">${escapeHtml(t("startChapterExamBtn"))}</button>
          </div>
        </div>`;
    })
    .join("");

  return `
    <div class="page-header">
      <div>
        <div class="eyebrow">${escapeHtml(c.manifest.series)}</div>
        <h1 class="page-title">${escapeHtml(t("courseOutlineTitle"))}</h1>
      </div>
      <span class="badge">${escapeHtml(t("masteryBadge", { pct: c.overall_pct }))}</span>
    </div>
    ${chaptersHtml}
  `;
}

function renderReader() {
  const data = appState.activeSectionData;
  if (!data) return renderCourseOutline();
  const { chapter, section } = data;

  const blocksHtml = section.textbook_blocks
    .map((b) => {
      const isHighlight =
        appState.highlightSubsection &&
        (b.title.includes(appState.highlightSubsection) ||
          appState.highlightSubsection.includes(b.title));

      const paras = b.paragraphs
        .map((p) => `<p class="tb-para">${escapeHtml(p)}</p>`)
        .join("");

      const kpHtml = b.key_points?.length
        ? `<div class="tb-keypoints"><strong>${escapeHtml(t("keyPointsHeading"))}</strong><ul>${b.key_points
            .map((k) => `<li>${escapeHtml(k)}</li>`)
            .join("")}</ul></div>`
        : "";

      const tableHtml = b.comparison_table
        ? `<div class="table-wrap"><table class="tb-table">
            <thead><tr>${b.comparison_table.headers
              .map((h) => `<th>${escapeHtml(h)}</th>`)
              .join("")}</tr></thead>
            <tbody>${b.comparison_table.rows
              .map(
                (r) =>
                  `<tr>${r.map((cell) => `<td>${escapeHtml(cell)}</td>`).join("")}</tr>`
              )
              .join("")}</tbody>
          </table></div>`
        : "";

      const calloutHtml = b.callout
        ? `<div class="tb-callout"><strong>${escapeHtml(b.callout.label)}：</strong>${escapeHtml(b.callout.text)}</div>`
        : "";

      return `
        <div class="card ${isHighlight ? "highlight" : ""}">
          ${isHighlight ? `<div class="badge fail" style="margin-bottom:8px">${escapeHtml(t("reviewHighlightBadge"))}</div>` : ""}
          <h2 class="tb-title">${escapeHtml(b.title)}</h2>
          ${paras}
          ${tableHtml}
          ${kpHtml}
          ${calloutHtml}
        </div>`;
    })
    .join("");

  return `
    <div class="row-between" style="margin-bottom:10px">
      <button id="btn-back-course" class="btn soft sm">${escapeHtml(t("backToOutline"))}</button>
      <span class="hint" style="margin:0">${escapeHtml(chapter.title.split(" ")[0])}</span>
    </div>
    <h1 class="page-title" style="margin-bottom:8px">${escapeHtml(section.title)}</h1>
    <p class="hint">${escapeHtml(section.lead)}</p>
    <div class="tag-row">
      ${section.focus_tags.map((tItem) => `<span class="badge">${escapeHtml(tItem)}</span>`).join("")}
    </div>
    ${blocksHtml}
    <button id="btn-finish-read-start-quiz" class="btn accent full" style="margin-top:6px">
      ${escapeHtml(t("finishReadStartQuiz"))}
    </button>
  `;
}

function renderQuiz() {
  const ex = appState.activeExam;
  if (!ex) return renderCourseOutline();

  const examTitle =
    ex.mode === "section"
      ? `${ex.rawTitle}${t("sectionQuizTitleSuffix")}`
      : `${ex.rawTitle}${t("chapterExamTitleSuffix")}`;
  const examSubtitle =
    ex.mode === "section"
      ? t("sectionQuizSubtitle")
      : t("chapterExamSubtitle");

  const objHtml = ex.objective_questions
    .map((q, idx) => {
      if (q.type === "mcq") {
        const chosen = appState.answers[q.id] || "";
        return `
          <div class="card">
            <div class="row-between">
              <span class="badge">${escapeHtml(t("qMcqLabel", { num: idx + 1 }))}</span>
              <span class="hint" style="margin:0">${escapeHtml(q.section_ref.split(" ")[0])}</span>
            </div>
            <div class="q-stem">${escapeHtml(q.question)}</div>
            <div class="opt-list">
              ${q.options
                .map(
                  (o) => `
                  <button class="opt-btn ${chosen === o.key ? "selected" : ""}" data-mcq="${escapeHtml(q.id)}|${escapeHtml(o.key)}">
                    <strong>${escapeHtml(o.key)}.</strong> <span>${escapeHtml(o.text)}</span>
                  </button>`
                )
                .join("")}
            </div>
          </div>`;
      }

      if (q.type === "multi_select") {
        const chosenList = Array.isArray(appState.answers[q.id])
          ? appState.answers[q.id]
          : [];
        return `
          <div class="card">
            <div class="row-between">
              <span class="badge">${escapeHtml(t("qMultiLabel", { num: idx + 1 }))}</span>
              <span class="hint" style="margin:0">${escapeHtml(q.section_ref.split(" ")[0])}</span>
            </div>
            <div class="q-stem">${escapeHtml(q.question)}</div>
            <div class="opt-list">
              ${q.options
                .map((o) => {
                  const sel = chosenList.includes(o.key);
                  return `
                    <button class="opt-btn ${sel ? "selected" : ""}" data-multi="${escapeHtml(q.id)}|${escapeHtml(o.key)}">
                      <span class="check-box">${sel ? "✓" : ""}</span>
                      <span><strong>${escapeHtml(o.key)}.</strong> ${escapeHtml(o.text)}</span>
                    </button>`;
                })
                .join("")}
            </div>
          </div>`;
      }

      if (q.type === "cloze_match") {
        return renderClozeQuestion(q, idx);
      }

      return `
        <div class="card">
          <div class="row-between">
            <span class="badge">${escapeHtml(t("qFillLabel", { num: idx + 1 }))}</span>
            <span class="hint" style="margin:0">${escapeHtml(q.section_ref.split(" ")[0])}</span>
          </div>
          <div class="q-stem">${escapeHtml(q.question)}</div>
          <input class="input" data-blank="${escapeHtml(q.id)}" value="${escapeHtml(appState.answers[q.id] || "")}" placeholder="${escapeHtml(t("blankPlaceholder"))}" />
        </div>`;
    })
    .join("");

  const openQ = ex.open_question;
  return `
    <div class="row-between" style="margin-bottom:10px">
      <button id="btn-back-course" class="btn soft sm">${escapeHtml(t("backToOutline"))}</button>
      <span class="badge">${escapeHtml(ex.mode === "section" ? t("sectionQuizTag") : t("chapterExamTag"))}</span>
    </div>
    <h1 class="page-title">${escapeHtml(examTitle)}</h1>
    <p class="hint" style="margin-bottom:14px">${escapeHtml(examSubtitle)}</p>

    ${objHtml}

    <div class="card highlight">
      <span class="badge">${escapeHtml(t("openCapstoneBadge"))}</span>
      <div class="q-stem">${escapeHtml(openQ.question)}</div>
      <p class="hint">${escapeHtml(t("openCapstoneHint"))}</p>
      <textarea class="textarea" data-open="${escapeHtml(openQ.id)}" placeholder="${escapeHtml(t("openCapstonePlaceholder"))}">${escapeHtml(appState.answers[openQ.id] || "")}</textarea>
    </div>

    <button id="btn-submit-exam" class="btn primary full" ${appState.busy ? "disabled" : ""}>
      ${escapeHtml(appState.busy ? t("submittingExamBtn") : t("submitExamBtn"))}
    </button>
  `;
}

function renderReport() {
  const rep = appState.lastReport;
  if (!rep) return renderCourseOutline();

  const typeLabels = {
    mcq: t("typeMcq"),
    multi_select: t("typeMulti"),
    fill_blank: t("typeFill"),
    cloze_match: t("typeCloze"),
    open_synthesis: t("typeOpen"),
  };

  const itemsHtml = rep.items
    .map((it, idx) => {
      const rubricHtml = it.rubric_checks?.length
        ? `<div style="margin-top:8px">${it.rubric_checks
            .map(
              (c) =>
                `<div class="rubric-line">${c.met ? "✓" : "✗"} <strong>[${escapeHtml(c.point_id)}]</strong> ${
                  c.met
                    ? escapeHtml(t("verbatimQuote", { quote: c.verbatim_quote }))
                    : escapeHtml(c.gap_reason || t("missingPointFallback"))
                }</div>`
            )
            .join("")}</div>`
        : "";

      return `
        <div class="report-item ${it.passed ? "pass" : "fail"}">
          <div class="row-between" style="margin-bottom:6px">
            <strong style="font-size:13.5px">${it.passed ? "✓" : "✗"} ${escapeHtml(t("questionItemTitle", { num: idx + 1, type: typeLabels[it.type] || it.type }))}</strong>
            <span class="badge ${it.passed ? "pass" : "fail"}">${it.score}/${it.max_score} ${escapeHtml(t("scoreUnit"))}</span>
          </div>
          <div style="font-size:14px;font-weight:700;line-height:1.5;margin-bottom:6px">${escapeHtml(it.question)}</div>
          <div class="rubric-line"><strong>${escapeHtml(t("yourAnswer"))}</strong>${escapeHtml(it.user_answer)}</div>
          ${!it.passed ? `<div class="rubric-line"><strong>${escapeHtml(t("referenceAnswer"))}</strong>${escapeHtml(it.correct_answer)}</div>` : ""}
          <div class="rubric-line"><strong>${escapeHtml(it.passed ? t("commentLabel") : t("whyWrongLabel"))}</strong>${escapeHtml(it.why_wrong)}</div>
          ${rubricHtml}
          ${
            !it.passed
              ? `<button class="review-jump" data-jump-review="${escapeHtml(it.review_target.chapter_id)}|${escapeHtml(it.review_target.section_id)}|${escapeHtml(it.review_target.subsection_ref)}">
                  ${escapeHtml(
                    t("jumpReviewBtn", {
                      chapter: it.review_target.chapter_ref.split(" ")[0],
                      section: it.review_target.section_ref.split(" ")[0],
                      subsection: it.review_target.subsection_ref,
                    })
                  )}
                </button>`
              : ""
          }
        </div>`;
    })
    .join("");

  return `
    <div class="card dark">
      <div class="eyebrow" style="color:#d9a441">${escapeHtml(rep.exam_type === "section_quiz" ? t("sectionReportEyebrow") : t("chapterReportEyebrow"))}</div>
      <div style="font-size:32px;font-weight:800;margin:6px 0">${rep.total_score} <span style="font-size:15px;opacity:0.75">/ ${rep.max_score} ${escapeHtml(t("scoreUnit"))}</span></div>
      <div style="font-size:13px;opacity:0.9">
        ${escapeHtml(rep.passed ? t("reportPassed") : t("reportFailed"))}
        · ${escapeHtml(
          t("reportSummaryTail", {
            correct: rep.objective_correct,
            total: rep.objective_total,
            verdict: rep.synthesis_verdict.toUpperCase(),
          })
        )}
      </div>
    </div>

    ${itemsHtml}

    <button id="btn-back-course" class="btn primary full">${escapeHtml(t("backToCourseBtn"))}</button>
  `;
}

function renderHistory() {
  const reports = appState.course?.recent_reports || [];
  if (reports.length === 0) {
    return `
      <div class="page-header"><div><div class="eyebrow">HISTORY</div><h1 class="page-title">${escapeHtml(t("historyTitle"))}</h1></div></div>
      <div class="card"><p class="hint">${escapeHtml(t("noHistoryHint"))}</p></div>
    `;
  }

  return `
    <div class="page-header"><div><div class="eyebrow">HISTORY</div><h1 class="page-title">${escapeHtml(t("historyTitle"))}</h1></div></div>
    ${reports
      .map(
        (r, i) => `
      <div class="card" style="cursor:pointer" data-view-report="${i}">
        <div class="row-between">
          <strong>${escapeHtml(r.exam_type === "section_quiz" ? t("sectionQuizTag") : t("chapterExamTitle"))} · ${escapeHtml(r.section_id || r.chapter_id)}</strong>
          <span class="badge ${r.passed ? "pass" : "fail"}">${r.total_score} ${escapeHtml(t("scoreUnit"))}</span>
        </div>
        <div class="hint" style="margin:6px 0 0">
          ${escapeHtml(
            t("historyObjMeta", {
              correct: r.objective_correct,
              total: r.objective_total,
              verdict: r.synthesis_verdict.toUpperCase(),
              time: r.graded_at.slice(0, 16).replace("T", " "),
            })
          )}
        </div>
      </div>`
      )
      .join("")}
  `;
}

function renderSettings() {
  const s = appState.settings || {
    baseUrl: "https://api.deepseek.com/v1",
    graderModel: "deepseek-reasoner",
    tutorModel: "deepseek-chat",
    hasApiKey: false,
    apiKeyPreview: "",
  };

  const detectedLang = resolveSystemLang();
  const detectedLabel = detectedLang === "zh" ? t("langNameZh") : t("langNameEn");
  const apiKeyStatus = s.hasApiKey
    ? s.apiKeyPreview === "已配置"
      ? t("configured")
      : s.apiKeyPreview
    : t("notConfigured");

  const calHtml = appState.calibrationResults
    ? appState.calibrationResults
        .map(
          (r) => `
        <div class="card" style="padding:10px;margin:8px 0 0;background:var(--bg)">
          <div style="font-size:12px;font-weight:800">${escapeHtml(r.passed ? t("calPassed") : t("calFailed"))} · ${escapeHtml(r.caseId)}</div>
          <div class="hint" style="margin:3px 0 0">${escapeHtml(
            t("calDetail", {
              expected: r.expected.toUpperCase(),
              actual: r.actual.toUpperCase(),
              reason: r.reason,
            })
          )}</div>
        </div>`
        )
        .join("")
    : "";

  return `
    <div class="page-header"><div><div class="eyebrow">SERVER-SIDE BYOK</div><h1 class="page-title">${escapeHtml(t("settingsTitle"))}</h1></div></div>

    <div class="card">
      <div style="font-weight:800;margin-bottom:4px">${escapeHtml(t("langCardTitle"))}</div>
      <label class="label" for="set-ui-lang">${escapeHtml(t("langLabel"))}</label>
      <select id="set-ui-lang" class="input">
        <option value="auto" ${appState.langPref === "auto" ? "selected" : ""}>${escapeHtml(t("langOptionAuto", { detected: detectedLabel }))}</option>
        <option value="zh" ${appState.langPref === "zh" ? "selected" : ""}>${escapeHtml(t("langOptionZh"))}</option>
        <option value="en" ${appState.langPref === "en" ? "selected" : ""}>${escapeHtml(t("langOptionEn"))}</option>
      </select>
    </div>

    <div class="card">
      <div style="font-weight:800;margin-bottom:4px">${escapeHtml(t("llmCardTitle"))}</div>
      <label class="label">${escapeHtml(t("baseUrlLabel"))}</label>
      <input id="set-base-url" class="input" value="${escapeHtml(s.baseUrl)}" />
      <label class="label">${escapeHtml(t("apiKeyLabel", { status: apiKeyStatus }))}</label>
      <input id="set-api-key" class="input" type="password" placeholder="${escapeHtml(t("apiKeyPlaceholder"))}" />
      <label class="label">${escapeHtml(t("graderModelLabel"))}</label>
      <input id="set-grader" class="input" value="${escapeHtml(s.graderModel)}" />
      <button id="btn-save-settings" class="btn primary full" style="margin-top:14px">${escapeHtml(t("saveSettingsBtn"))}</button>
    </div>

    <div class="card">
      <div style="font-weight:800;margin-bottom:6px">${escapeHtml(t("calibrationTitle"))}</div>
      <p class="hint">${escapeHtml(t("calibrationDesc"))}</p>
      <button id="btn-calibrate" class="btn soft full" ${appState.busy ? "disabled" : ""}>
        ${escapeHtml(appState.busy ? t("calibratingBtn") : t("runCalibrationBtn"))}
      </button>
      ${calHtml}
    </div>

    <div class="card">
      <div style="font-weight:800;margin-bottom:6px">${escapeHtml(t("webhookTitle"))}</div>
      <p class="hint">${escapeHtml(t("webhookDesc"))}</p>
      <div class="ascii-box">curl -s ${escapeHtml(window.location.origin)}/api/reminders/due</div>
    </div>
  `;
}

function bindClozeInteractions() {
  const startDrag = (e, qid, text, fromSlot) => {
    if (!text) return;
    e.preventDefault();

    const startX = e.clientX;
    const startY = e.clientY;
    let moved = false;
    let ghost = null;
    let hoveredSlotEl = null;

    const findExactSlotUnderPointer = (x, y) => {
      const hit = document.elementFromPoint(x, y);
      if (!hit) return null;
      const slot = hit.closest(".cloze-slot");
      if (!slot) return null;
      const [slotQid] = (slot.dataset.clozeSlot || "").split("|");
      return slotQid === qid ? slot : null;
    };

    const clearHover = () => {
      if (hoveredSlotEl) {
        hoveredSlotEl.classList.remove("drop-target");
        hoveredSlotEl = null;
      }
    };

    const onMove = (ev) => {
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;
      if (!moved && Math.hypot(dx, dy) > 6) {
        moved = true;
        ghost = document.createElement("div");
        ghost.className = "drag-ghost";
        ghost.textContent = text;
        document.body.appendChild(ghost);
      }
      if (!moved || !ghost) return;

      ghost.style.left = `${ev.clientX}px`;
      ghost.style.top = `${ev.clientY}px`;

      const exactSlot = findExactSlotUnderPointer(ev.clientX, ev.clientY);
      if (exactSlot !== hoveredSlotEl) {
        clearHover();
        if (exactSlot) {
          exactSlot.classList.add("drop-target");
          hoveredSlotEl = exactSlot;
        }
      }
    };

    const cleanup = () => {
      clearHover();
      if (ghost) ghost.remove();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onCancel);
    };

    const onCancel = () => cleanup();

    const onUp = (ev) => {
      const targetSlotEl = moved
        ? findExactSlotUnderPointer(ev.clientX, ev.clientY)
        : null;
      cleanup();

      const slots = [...(appState.answers[qid] || [])];

      if (!moved) {
        if (fromSlot !== null) {
          if (
            appState.selectedPuzzleTile &&
            appState.selectedPuzzleTile.qid === qid
          ) {
            const sel = appState.selectedPuzzleTile;
            const prev = slots[fromSlot];
            slots[fromSlot] = sel.text;
            if (sel.fromSlot !== null) slots[sel.fromSlot] = prev;
            appState.answers[qid] = slots;
            appState.selectedPuzzleTile = null;
          } else {
            slots[fromSlot] = "";
            appState.answers[qid] = slots;
          }
        } else {
          if (
            appState.selectedPuzzleTile &&
            appState.selectedPuzzleTile.qid === qid &&
            appState.selectedPuzzleTile.text === text &&
            appState.selectedPuzzleTile.fromSlot === null
          ) {
            appState.selectedPuzzleTile = null;
          } else {
            appState.selectedPuzzleTile = { qid, text, fromSlot: null };
          }
        }
        render();
        return;
      }

      if (targetSlotEl) {
        const targetIdx = Number(targetSlotEl.dataset.clozeSlot.split("|")[1]);
        if (fromSlot !== null) {
          if (targetIdx !== fromSlot) {
            const displaced = slots[targetIdx] || "";
            slots[targetIdx] = text;
            slots[fromSlot] = displaced;
          }
        } else {
          slots[targetIdx] = text;
        }
      } else if (fromSlot !== null) {
        slots[fromSlot] = "";
      }

      appState.answers[qid] = slots;
      appState.selectedPuzzleTile = null;
      render();
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onCancel);
  };

  document.querySelectorAll("[data-puzzle-tile]").forEach((tileEl) => {
    tileEl.addEventListener("pointerdown", (e) => {
      const [qid] = tileEl.dataset.puzzleTile.split("|");
      const text = tileEl.dataset.tileText || "";
      startDrag(e, qid, text, null);
    });
  });

  document.querySelectorAll("[data-cloze-slot]").forEach((slotEl) => {
    slotEl.addEventListener("pointerdown", (e) => {
      const [qid, idxStr] = slotEl.dataset.clozeSlot.split("|");
      const slotIdx = Number(idxStr);
      const currentText = slotEl.dataset.slotText || "";

      if (currentText) {
        startDrag(e, qid, currentText, slotIdx);
      } else if (
        appState.selectedPuzzleTile &&
        appState.selectedPuzzleTile.qid === qid
      ) {
        const slots = [...(appState.answers[qid] || [])];
        slots[slotIdx] = appState.selectedPuzzleTile.text;
        if (appState.selectedPuzzleTile.fromSlot !== null) {
          slots[appState.selectedPuzzleTile.fromSlot] = "";
        }
        appState.answers[qid] = slots;
        appState.selectedPuzzleTile = null;
        render();
      }
    });
  });
}

function bindEvents() {
  const uploadInput = document.getElementById("pack-upload-input");
  if (uploadInput) {
    uploadInput.addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const json = JSON.parse(await file.text());
        const res = await api("/api/packs/import", {
          method: "POST",
          body: JSON.stringify(json),
        });
        await refreshPacks();
        appState.activePackId = res.pack.pack_id;
        localStorage.setItem("socratic_active_pack", appState.activePackId);
        await refreshCourse();
        showToast(t("importedToast", { title: res.pack.title }));
        setTab("course");
      } catch (err) {
        showToast(t("importFailedToast", { msg: err.message }));
      }
    });
  }

  document.querySelectorAll("[data-open-pack]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      appState.activePackId = btn.dataset.openPack;
      localStorage.setItem("socratic_active_pack", appState.activePackId);
      await refreshCourse();
      setTab("course");
    });
  });

  document.querySelectorAll("[data-read-sec]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const [chId, secId] = btn.dataset.readSec.split("|");
      openSectionReader(chId, secId);
    });
  });

  document.querySelectorAll("[data-quiz-sec]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const [chId, secId] = btn.dataset.quizSec.split("|");
      startSectionQuiz(chId, secId);
    });
  });

  document.querySelectorAll("[data-exam-ch]").forEach((btn) => {
    btn.addEventListener("click", () => startChapterExam(btn.dataset.examCh));
  });

  const backBtn = document.getElementById("btn-back-course");
  if (backBtn) {
    backBtn.addEventListener("click", async () => {
      await refreshCourse();
      setTab("course");
    });
  }

  const finishReadBtn = document.getElementById("btn-finish-read-start-quiz");
  if (finishReadBtn && appState.activeSectionData) {
    finishReadBtn.addEventListener("click", () => {
      const { chapter, section } = appState.activeSectionData;
      startSectionQuiz(chapter.chapter_id, section.section_id);
    });
  }

  document.querySelectorAll("[data-mcq]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const [qid, key] = btn.dataset.mcq.split("|");
      appState.answers[qid] = key;
      render();
    });
  });

  document.querySelectorAll("[data-multi]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const [qid, key] = btn.dataset.multi.split("|");
      const cur = Array.isArray(appState.answers[qid])
        ? [...appState.answers[qid]]
        : [];
      const idx = cur.indexOf(key);
      if (idx >= 0) cur.splice(idx, 1);
      else cur.push(key);
      cur.sort();
      appState.answers[qid] = cur;
      render();
    });
  });

  bindClozeInteractions();

  document.querySelectorAll("[data-blank]").forEach((inp) => {
    inp.addEventListener("input", (e) => {
      appState.answers[inp.dataset.blank] = e.target.value;
    });
  });

  document.querySelectorAll("[data-open]").forEach((ta) => {
    ta.addEventListener("input", (e) => {
      appState.answers[ta.dataset.open] = e.target.value;
    });
  });

  const submitExamBtn = document.getElementById("btn-submit-exam");
  if (submitExamBtn && appState.activeExam) {
    submitExamBtn.addEventListener("click", async () => {
      appState.busy = true;
      render();
      try {
        const ex = appState.activeExam;
        let res;
        if (ex.mode === "section") {
          res = await api(
            `/api/packs/${encodeURIComponent(appState.activePackId)}/chapters/${encodeURIComponent(ex.chapterId)}/sections/${encodeURIComponent(ex.sectionId)}/submit-quiz`,
            { method: "POST", body: JSON.stringify({ answers: appState.answers }) }
          );
        } else {
          res = await api(
            `/api/packs/${encodeURIComponent(appState.activePackId)}/chapters/${encodeURIComponent(ex.chapterId)}/submit-exam`,
            {
              method: "POST",
              body: JSON.stringify({
                question_ids: ex.objective_questions.map((q) => q.id),
                answers: appState.answers,
              }),
            }
          );
        }
        appState.lastReport = res.report;
        await refreshPacks();
        await refreshCourse();
        setTab("report");
      } catch (err) {
        showToast(err.message);
      } finally {
        appState.busy = false;
        render();
      }
    });
  }

  document.querySelectorAll("[data-jump-review]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const [chId, secId, subRef] = btn.dataset.jumpReview.split("|");
      openSectionReader(chId, secId, subRef);
    });
  });

  document.querySelectorAll("[data-view-report]").forEach((card) => {
    card.addEventListener("click", () => {
      const idx = Number(card.dataset.viewReport);
      appState.lastReport = appState.course.recent_reports[idx];
      setTab("report");
    });
  });

  const langSelect = document.getElementById("set-ui-lang");
  if (langSelect) {
    langSelect.addEventListener("change", (e) => {
      const val = e.target.value;
      appState.langPref =
        val === "zh" || val === "en" || val === "auto" ? val : "auto";
      localStorage.setItem(LANG_STORAGE_KEY, appState.langPref);
      applyDocumentLang();
      render();
      showToast(
        appState.langPref === "auto" ? t("langAutoToast") : t("langChangedToast")
      );
    });
  }

  const saveSettingsBtn = document.getElementById("btn-save-settings");
  if (saveSettingsBtn) {
    saveSettingsBtn.addEventListener("click", async () => {
      try {
        appState.settings = await api("/api/settings", {
          method: "POST",
          body: JSON.stringify({
            baseUrl: document.getElementById("set-base-url").value.trim(),
            apiKey: document.getElementById("set-api-key").value.trim(),
            graderModel: document.getElementById("set-grader").value.trim(),
          }),
        });
        showToast(t("settingsSavedToast"));
        render();
      } catch (err) {
        showToast(err.message);
      }
    });
  }

  const calBtn = document.getElementById("btn-calibrate");
  if (calBtn) {
    calBtn.addEventListener("click", async () => {
      appState.busy = true;
      appState.calibrationResults = null;
      render();
      try {
        const res = await api(
          `/api/packs/${encodeURIComponent(appState.activePackId)}/calibrate`,
          { method: "POST" }
        );
        appState.calibrationResults = res.results;
      } catch (err) {
        showToast(err.message);
      } finally {
        appState.busy = false;
        render();
      }
    });
  }
}

function render() {
  applyDocumentLang();
  const root = document.getElementById("view-root");
  if (appState.tab === "home") root.innerHTML = renderHome();
  else if (appState.tab === "course") root.innerHTML = renderCourseOutline();
  else if (appState.tab === "reader") root.innerHTML = renderReader();
  else if (appState.tab === "quiz") root.innerHTML = renderQuiz();
  else if (appState.tab === "report") root.innerHTML = renderReport();
  else if (appState.tab === "history") root.innerHTML = renderHistory();
  else if (appState.tab === "settings") root.innerHTML = renderSettings();

  bindEvents();
  renderMathIfAvailable();
}

async function boot() {
  applyDocumentLang();
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      if (btn.dataset.tab === "course" || btn.dataset.tab === "history") {
        await refreshCourse();
      }
      setTab(btn.dataset.tab);
    });
  });
  await refreshPacks();
  await refreshCourse();
  await refreshSettings();
  render();
}

boot().catch((err) => {
  applyDocumentLang();
  document.getElementById("view-root").innerHTML = `<div class="card"><p class="hint">${escapeHtml(t("bootFailed", { msg: err.message }))}</p></div>`;
});
