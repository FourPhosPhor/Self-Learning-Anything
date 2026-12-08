# Self-Learning-Anything

<p align="center">
  <a href="README.md">简体中文</a> · <strong>English</strong>
</p>

A **deploy-once, learn-anything** self-hosted personal learning platform (mobile-first PWA + anti-sycophancy strict AI grading engine + reusable Topic Pack compiler Skill).

It separates the learning stack into three clean layers:
1. **Universal Self-Hosted Shell (Web / PWA)**: Zero native-build dependencies, secure `127.0.0.1` binding by default, cross-device progress sync, bilingual UI (English / Chinese, follows system language by default and switchable in Settings), built-in KaTeX math rendering, and hot-loadable `packs/` folder — drop in a `.json` Topic Pack and refresh to start a new subject.
2. **Textbook Reading + Section Quiz + Chapter Exam Engine**:
   - Read structured **Chapter -> Section** textbook cards (key points, comparison tables, misconception callouts).
   - Take a **Section Quiz** right after reading: dynamically scaled to the section's key points, supporting **single-choice (`mcq`)**, **multi-select (`multi_select`)**, **fill-in-the-blank (`fill_blank`)**, and **drag-and-drop cloze puzzle (`cloze_match`)** (shuffled word tiles with precision single-slot hit-testing, swappable/removable slots, and tap-to-place fallback). Objective questions are graded locally at zero token cost; each section ends with **1 open synthesis question** graded by an anti-sycophancy LLM judge (`enforceStrictVerdict()` requires verbatim substring quotes from the user's answer).
   - Take a **Chapter Exam** after finishing a chapter: automatically assembles objective questions from every section in the chapter (prioritizing past mistakes) plus 1 cross-section integrative synthesis prompt.
   - **Per-question mistake analysis + 1-click textbook jump-back**: Every missed item explains *why* it was wrong and links straight back to the exact highlighted textbook subsection.
   - **Spaced repetition & reminder webhook**: Schedules mastered sections on a 1/3/7/14/30-day ladder and exposes `GET /api/reminders/due` for any cron job, bot, or personal assistant.
3. **Topic Pack Compiler Skill (`skills/socratic-topic-pack-compiler/SKILL.md`)**: Compile any textbook (Typst, Markdown, PDF, or GitHub repo) into a validated `1.0.0` Topic Pack JSON ready to drop into `packs/`.

---

## Mobile UI Preview

> The UI supports both English and Chinese (follows your browser's system language by default and can be switched anytime in **Settings**). Screenshots below show the Chinese UI with the bundled *AI-Xue* pilot pack.

<table>
  <tr>
    <td align="center"><img src="https://github.com/user-attachments/assets/4f5763c3-a9a4-41c1-8bfc-f98f6cb9ffd5" alt="Topic Library" width="220" /><br /><sub><b>Topic Library</b></sub></td>
    <td align="center"><img src="https://github.com/user-attachments/assets/7d299084-6105-4c23-b1d0-24f4e1d616f0" alt="Course Outline" width="220" /><br /><sub><b>Course Outline</b></sub></td>
    <td align="center"><img src="https://github.com/user-attachments/assets/e51f0c63-8a4f-4872-be19-983be8e0ca4a" alt="Textbook Reader" width="220" /><br /><sub><b>Textbook Reader</b></sub></td>
    <td align="center"><img src="https://github.com/user-attachments/assets/137682a1-cca5-4265-acc9-e5897dd0298f" alt="Section Quiz" width="220" /><br /><sub><b>Section Quiz</b></sub></td>
  </tr>
</table>

---

## Quick Deployment

### Option 1: Node.js (Recommended, Zero Native Addons)

Requires Node.js 18+:

```bash
git clone https://github.com/FourPhosPhor/Self-Learning-Anything.git Self-Learning-Anything
cd Self-Learning-Anything

cp .env.example .env
# Edit .env to add your OpenAI-compatible LLM_API_KEY
# (or leave blank and configure it later in the web Settings tab)

npm install
npm start
```

### Option 2: Docker Compose

```bash
cp .env.example .env
docker compose up -d --build
```

`./packs` and `./data` are bind-mounted so container rebuilds never lose your courses or progress.

### Security & Remote Access (Important)
This app is designed for personal self-hosting and **does not include built-in user authentication**. By default it binds strictly to **`127.0.0.1:3789`** so your LLM API quota and settings are never exposed to LAN or WAN.

For remote access from your phone or other devices:
- **Private mesh / VPN reverse proxy (Recommended)**: Keep `127.0.0.1:3789` and expose it only to your private devices (for example, `tailscale serve --bg 3789`), which also gives you automatic HTTPS for full-screen mobile PWA installation.
- **Authenticated reverse proxy**: Put Caddy or Nginx in front of `127.0.0.1:3789` with Basic Auth or Zero Trust access control.

---

## How to Use

1. **Calibrate Your Strict Grader**: Open **Settings**, configure your OpenAI-compatible Base URL, API Key (stored server-side only), and `Grader` model (strong reasoning models like `deepseek-reasoner`, `gemini-2.5-pro`, or `claude-sonnet` work best), then click **Run Anti-Sycophancy Calibration** to verify the model catches vague or flawed answers.
2. **Study Loop**: Pick a course in **Library** (ships with a pilot pack from *AI-Xue* Vol. 1 Ch. 1) -> read one section -> take the **Section Quiz** -> review per-question mistake explanations and jump straight back to highlighted textbook subsections -> complete the **Chapter Exam**.
3. **Daily Review Reminders**: Poll `GET http://127.0.0.1:3789/api/reminders/due` from cron or your personal assistant to fetch due sections and a ready-to-send summary.
4. **Compile Any New Subject**: Load `skills/socratic-topic-pack-compiler/SKILL.md` into your AI coding assistant, point it at any textbook/Markdown/PDF/repo, and drop the resulting `.json` file into `packs/`.

---

## Credits & License

This project builds on and pays tribute to two outstanding open-source works:

- **Pedagogy & Anti-Sycophancy Protocol**: Inspired by Jane Street's [**socratic-tutor**](https://github.com/janestreet/agent_skills/tree/master/socratic-tutor) skill (MIT License).
- **Pilot Textbook Content**: The bundled pilot pack (`packs/aixue_v1_ch01_topic_pack.json`) is adapted from [**AI-Xue (《AI学》)**](https://github.com/aporiafox/AI-Xue) Vol. 1 Ch. 1 by Jiankun Gao ([@aporiafox](https://github.com/aporiafox)).

### Dual License
- **Application Code & Compiler Skill** (`server/`, `public/`, `skills/`, `tests/`, etc.): **[MIT License](LICENSE)**.
- **Bundled Pilot Topic Pack** (`packs/aixue_v1_ch01_topic_pack.json`): **[CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/)** (attribution to **高健坤 / Jiankun Gao**, non-commercial, share-alike).
