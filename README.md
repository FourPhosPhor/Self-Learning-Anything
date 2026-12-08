# Self-Learning-Anything

<p align="center">
  <strong>简体中文</strong> · <a href="README_EN.md">English</a>
</p>

一套**一次部署、可装入任意学科**的自托管个人学习平台（移动端优先 PWA + 防谄媚 AI 严苛阅卷引擎 + 专题包编译 Skill）。

它把传统刷题软件和 AI 导师的优点拆成三层：
1. **通用自托管学习壳（Web / PWA）**：零原生编译依赖、免建域名、默认仅绑定 `127.0.0.1`、跨设备进度同步、中英文界面（默认跟随系统语言，可在设置中切换）、内置 KaTeX 数学公式渲染，把 `.json` 专题包放进 `packs/` 目录刷新就多一门新课。
2. **「教材精读 + 节考 + 本章综合考试」防谄媚引擎**：
   - 按 **章 → 节** 逐节阅读教材卡片（含核心要点、对比表、易错提醒）。
   - 每节学完接受**节考**：根据本节提炼的要点数量动态出题，支持**单选题、多选题、普通填空题、匹配式拼图填空**（多空段落 + 打乱词块池，支持精准防误吸拖拽、空格内词块拖回或互换、以及点选填入），客观题本地 0 token 秒批；压轴仅保留 **1 道综合性陈述题**交由 AI 严苛阅卷官（强制**原文举证** + 本地代码层 `enforceStrictVerdict()` 硬校验，杜绝谄媚放水）。
   - 每章学完可参加**本章综合考试**：自动从本章各节节考中抽题（优先抽历史错题）+ 1 道跨节综合题。
   - **逐题错因解析 + 一键回看教材**：交卷后每一道错题都会指出“错在哪了”，并附带直达对应教材小节并高亮显示的回看按钮。
   - **间隔复习调度**：通过节考后自动按 1/3/7/14/30 天阶梯排入复习队列，并暴露 `GET /api/reminders/due` 本地接口，方便对接任意定时任务、Bot 或个人助手推送每日复习提醒。
3. **专题包编译 Skill（`skills/socratic-topic-pack-compiler/SKILL.md`）**：把任意教材（Typst / Markdown / PDF / GitHub 仓库）编译成符合 `1.0.0` Schema 的专题包 JSON，直接投喂给本平台即可开课。

---

## 移动端界面预览

<table>
  <tr>
    <td align="center"><img src="https://github.com/user-attachments/assets/4f5763c3-a9a4-41c1-8bfc-f98f6cb9ffd5" alt="我的专题库" width="220" /><br /><sub><b>专题库</b></sub></td>
    <td align="center"><img src="https://github.com/user-attachments/assets/7d299084-6105-4c23-b1d0-24f4e1d616f0" alt="教材目录" width="220" /><br /><sub><b>教材目录</b></sub></td>
    <td align="center"><img src="https://github.com/user-attachments/assets/e51f0c63-8a4f-4872-be19-983be8e0ca4a" alt="教材精读" width="220" /><br /><sub><b>教材精读</b></sub></td>
    <td align="center"><img src="https://github.com/user-attachments/assets/137682a1-cca5-4265-acc9-e5897dd0298f" alt="节考界面" width="220" /><br /><sub><b>节考界面</b></sub></td>
  </tr>
</table>

---

## 快速部署

### 方式一：Node.js 直接运行（推荐，零原生编译依赖）

需要 Node.js 18+：

```bash
git clone https://github.com/FourPhosPhor/Self-Learning-Anything.git Self-Learning-Anything
cd Self-Learning-Anything

cp .env.example .env
# 编辑 .env，填入你的 OpenAI 兼容接口密钥（LLM_API_KEY）
# 也可以先不填，启动后在网页「设置」页配置

npm install
npm start
```

### 方式二：Docker Compose

```bash
cp .env.example .env
docker compose up -d --build
```

`./packs`（专题包目录）与 `./data`（学习进度与日志）已通过 Volume 挂载到宿主机，更新镜像不会丢失进度。

### 安全与远程访问说明（重要）
本服务面向个人自托管、**默认不带登录鉴权**，因此默认仅绑定 **`127.0.0.1:3789`**（仅本机回环可访问），避免 LLM 接口额度或设置页暴露在局域网或公网上。

如需用手机或其他设备远程访问，推荐以下任意一种安全方式：
- **私有组网转发**（推荐）：保持 `127.0.0.1:3789`，用私有 VPN / 组网工具的本地反代功能（如 `tailscale serve --bg 3789`）仅向自己的私有设备暴露，同时自动获得 HTTPS，手机浏览器「添加到主屏幕」即可全屏运行。
- **带鉴权的反向代理**：用 Caddy / Nginx 反向代理 `127.0.0.1:3789` 并开启 Basic Auth / Zero Trust 鉴权。

---

## 使用指南

### 1. 首次使用：校准考官严苛度
1. 打开网页底部 **「设置」**，确认 Base URL、API Key 和 `Grader` 模型（推荐强推理、低谄媚模型，如 `deepseek-reasoner`、`gemini-2.5-pro`、`claude-sonnet`）。密钥仅保存在服务端，不会下发到浏览器。
2. 点击 **「运行防谄媚校准测试」**：系统会用内置的 3 条陷阱样本（自信敷衍、蒙对结论但归因错误、真懂）实测你的 Grader 模型是否会谄媚放水。

### 2. 日常学习闭环
1. 在 **「专题库」** 选择课程（仓库已内置试点专题包：《AI学》上册第 1 章）。
2. 进入 **「教材目录」**，一次选一节阅读教材卡片。
3. 读完点击 **「本节教材已读完，接受本节考试」**，完成客观题与 1 道综合陈述题（手机端推荐直接用系统键盘语音听写口述）。
4. 交卷查看逐题打分与错因解析；有错题时直接点 **「回看教材：第 X 章 第 Y 节」** 跳回对应小节高亮重读。
5. 学完本章各节后，点击 **「开始本章综合考试」** 检验全章掌握度。

### 3. 接入每日到期复习提醒
在服务器上用 cron、Bot 或个人助手定时请求本地接口：

```bash
curl -s http://127.0.0.1:3789/api/reminders/due
```

接口会返回结构化 JSON，包含 `has_due_items`、`total_due_sections`、各科到期小节列表以及可直接推送的中文文案 `summary_text`。

### 4. 用 Skill 编译任意新科目专题包
仓库 `skills/socratic-topic-pack-compiler/SKILL.md` 完整定义了 `1.0.0` 专题包的要点提炼、动态出题（含多选题与匹配式拼图填空）、防谄媚评分锚点规范与 Python 校验脚本：
1. 将该 `SKILL.md` 加载到你的 AI 助手（Gemini Skills / Claude Code / Codex / OpenCode 等）。
2. 提供任意教材章节源码、Markdown、PDF 或 GitHub 仓库链接，让 AI 按 Skill 规范生成 `.json` 专题包。
3. 把生成的 `.json` 文件扔进服务器的 `packs/` 目录（或在网页右上角点击「+ 上传专题包」），刷新即可开课。

---

## 目录结构

```text
Self-Learning-Anything/
├── server/                     # Node HTTP 服务端 + 防谄媚严苛阅卷引擎
│   ├── index.ts                # REST API 与静态 PWA 托管
│   ├── store.ts                # packs/ 热加载、原子持久化与到期提醒汇总
│   ├── types/topicPack.ts      # TopicPack 1.0.0 完整类型定义
│   └── engine/
│       ├── quizGrader.ts       # 单选/多选/填空/匹配拼图秒批、章考抽题与进度调度
│       ├── strictGrader.ts     # enforceStrictVerdict() 原文举证硬校验
│       ├── prompts.ts          # 零客套 Grader 提示词模板
│       └── llmClient.ts        # OpenAI 兼容客户端与严苛度校准器
├── public/                     # 移动端优先 PWA 前端（内置 KaTeX 与拼图拖拽）
├── packs/                      # 专题包热加载目录（内置《AI学》上册第1章试点包）
├── skills/
│   └── socratic-topic-pack-compiler/
│       └── SKILL.md            # 可复用的专题包编译 Skill
├── tests/server.test.ts        # 端到端集成测试（npm test）
├── Dockerfile
└── docker-compose.yml
```

---

## 致谢与开源协议（Credits & License）

本项目的设计灵感与试点内容致敬以下优秀开源项目：

- **教学协议致敬**：核心掌握度分级、严苛防谄媚判分原则、独立回忆晋升与间隔复测理念，致敬 Jane Street 开源的 [**socratic-tutor**](https://github.com/janestreet/agent_skills/tree/master/socratic-tutor)（MIT License）。
- **试点教材致敬**：内置试点专题包 `packs/aixue_v1_ch01_topic_pack.json` 改编自高健坤（[@aporiafox](https://github.com/aporiafox)）开源的高中人工智能通识教材 [**《AI学》**](https://github.com/aporiafox/AI-Xue)（必修第一册第 1 章）。

### 双重许可说明
- **程序代码与 Skill 规范**（`server/`、`public/`、`skills/`、`tests/` 等）：采用 **[MIT License](LICENSE)** 开源。
- **内置试点教材专题包**（`packs/aixue_v1_ch01_topic_pack.json`）：遵循原教材的 **[CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/)** 协议（署名原作者**高健坤**，非商业性使用，相同方式共享）。
