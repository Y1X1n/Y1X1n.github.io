# 0803.xin 彻底重构方案：Precision Instrument（精密工具美学）

> **目标定位**：彻底剥离当前站点的“第二代 AI 文艺印刷换皮（Paper + Fraunces + 假印章）”模板感，将其重构为一座**真正像“开发者工具 × 桌面图形工程师”亲手打造的交互式作品集**——克制、锐利、有真画面、可交互、零废话。

---

## 0. 核心转向：为什么彻底放弃“伪杂志风”？

一个个人网站的高级感，来自**视觉语言与作者真实身份的一致性**。

你的真实标签是：**AI Agent 开发者工具（DeepSeek Harness 插件 / vLLM 贡献者）× 桌面图形渲染（VS Code WebGL 壁纸扩展）**。给这样一位工程师套上“暖黄纸张 + 衬线花体 + 歪斜印章 + `FIELD NOTES`”，本质上是错位的 Cosplay。

### 新方向：**Precision Instrument（瑞士工业仪器 × 现代原生桌面工具）**
参考谱系：**Dieter Rams（Braun）× Paco Coursey × Linear / Raycast / Zed**。
- **气质关键词**：冷白/石墨中性底色、1px 建筑级细线（Hairline）、精准的中文无衬线排印、等宽数据对齐（`tabular-nums`）、克制的单一信号色、**可真实把玩的微交互作品展示**。
- **反 AI Slop 铁律**：零噪点滤镜、零歪斜角度装饰、零假档案号、零空洞三字口号卡、零 `< 12px` 微字号、零第三方 Emoji 徽章。

### 重构前后核心对比

| 维度 | 旧版（AI 纸墨换皮） | 新版（Precision Instrument） |
| :--- | :--- | :--- |
| **审美基调** | 暖黄纸底 + 噪点 + 歪斜硬阴影 + 假杂志页脚 | 建筑级冷灰白（支持原生深色模式）+ 1px 细线 + 物理级微阴影 |
| **字号与排印** | 西文衬线体硬套中文，139 处 `< 11px`，破折号裂开 | 中文优先无衬线 + 等宽数据体，**全站字号硬下限 `12px`**，标点零断裂 |
| **首屏价值** | 巨大空洞标题 + 重复状态盒 + 4 个静态数字 | 3 秒看清身份 + **内置可交互微演示台（WebGL 着色器 + Prompt 流式模拟）** |
| **项目展示** | 5 张纯文字卡片 + 复读机式手风琴（展开还会撑坏邻卡） | **3 个自研视觉卡片（带截图 + `<dialog>` 侧边抽屉复盘）+ 2 个开源 PR 账本** |
| **实时数据** | `shields.io` 丑徽章，静态文案写 `v0.6.6` 与实时 `v0.6.7` 打架 | GitHub Actions 定时同步 `data/stats.json` + **100% 站内原生 UI 渲染** |
| **联系转化** | 纯 `mailto:` + 纯数字 QQ 邮箱 | **一键复制域名邮箱（`hi@0803.xin`）+ `⌘K` 命令面板 + 可选简历入口** |

---

## 一、视觉与设计系统（Design System）

### 1.1 色彩系统（Daylight-First + Native Dark Mode）

抛弃高饱和装饰色与发黄底色。使用高纯度中性灰建立空间层级，全站只保留 **1 个工业信号色（Braun Signal Orange）** 用于核心焦点与主交互，以及 **1 个语义状态色（Live Emerald）** 仅用于“开放实习 / PR Merged”。

| Token | 浅色模式（默认） | 深色模式（`[data-theme="dark"]`） | 用途与对比度约束 |
| :--- | :--- | :--- | :--- |
| `--bg-canvas` | `#F6F6F4` | `#0B0C0E` | 页面主画布（极轻微暖灰，比纯白耐看） |
| `--bg-surface` | `#FFFFFF` | `#121418` | 卡片、交互演示窗、抽屉主底面 |
| `--bg-subtle` | `#EFEFEC` | `#1A1D23` | 代码片、标签底、次级按钮悬停态 |
| `--border-hairline` | `rgba(20, 21, 23, 0.09)` | `rgba(255, 255, 255, 0.09)` | 结构分割线、卡片默认描边 |
| `--border-strong` | `rgba(20, 21, 23, 0.20)` | `rgba(255, 255, 255, 0.20)` | 悬停态描边、输入与按钮边框 |
| `--ink-primary` | `#141517` | `#F2F3F5` | 标题、核心正文（对比度 > 15:1） |
| `--ink-secondary` | `#52555C` | `#9EA3AE` | 次级说明、项目摘要（对比度 > 6.5:1） |
| `--ink-tertiary` | `#747882` | `#6E7480` | 辅助元数据、时间戳（对比度 ≥ 4.5:1） |
| `--accent` | `#D9421E` | `#F25C38` | 主 CTA 强调、链接交互、选中指示器 |
| `--accent-soft` | `rgba(217, 66, 30, 0.09)` | `rgba(242, 92, 56, 0.14)` | 强调标签淡底 |
| `--status-live` | `#15803D` | `#34D399` | 仅用于“开放实习”呼吸点与 `Merged` 状态 |
| `--status-review` | `#B45309` | `#FBBF24` | 仅用于 `In Review` PR 状态 |

### 1.2 排印系统（专为中西文混排设计）

1. **彻底放弃拉丁文艺衬线体**：中文屏幕阅读以无衬线黑体为主体，西文数字由 `Inter` 接管，等宽代码与版本号由 `JetBrains Mono`（或 `IBM Plex Mono`）接管。
2. **解决中文破折号断裂**：通过自托管 `Inter` 子集时**显式排除 `U+2014`（—）与全角标点**（`unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-2013, U+2015-206F`），确保中文破折号 `——` 由中文字体连续渲染，永不断裂。
3. **杜绝 Windows 宋体灾难**：中文字体栈按 `PingFang SC → Hiragino Sans GB → Noto Sans SC → Microsoft YaHei UI → system-ui` 逐级回退，全平台保持一致的现代黑体几何质感。
4. **严格的 7 级字号阶梯（硬底线 `12px`）**：

| 层级 | CSS 变量 | 字号 | 行高 | 字重 | 字距 | 用途 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Display | `--text-display` | `clamp(2rem, 4vw, 2.85rem)` | `1.12` | `650` | `-0.03em` | 首屏主标（克制精悍，不做 100px 巨字海报） |
| H2 | `--text-h2` | `clamp(1.375rem, 2.2vw, 1.625rem)` | `1.25` | `600` | `-0.02em` | 章节主标题 |
| H3 | `--text-h3` | `1.0625rem` (`17px`) | `1.35` | `600` | `-0.015em` | 项目名、抽屉小标题 |
| Lead | `--text-lead` | `1.0625rem` (`17px`) | `1.65` | `400` | `0` | 首屏简介、导语 |
| Body | `--text-body` | `0.9375rem` (`15px`) | `1.70` | `400` | `0` | 正文、项目描述、抽屉复盘 |
| UI / Meta | `--text-sm` | `0.8125rem` (`13px`) | `1.50` | `450` | `0` | 导航、按钮、PR 列表、技术栈 |
| Mono Tag | `--text-xs` | `0.75rem` (`12px`) | `1.40` | `500` | `0.02em` | **全站最小字号**：版本号、徽章、快捷键、注脚 |

### 1.3 圆角、阴影与网格规则

- **容器宽**：`--maxw: 1040px`（收窄至精密阅读宽度，避免 1180px 下单行文字过长），侧边留白 `--gutter: clamp(16px, 4vw, 40px)`。
- **圆角阶梯**：小标签 `4px`、按钮与输入框 `8px`、卡片与演示窗 `12px`、抽屉 `14px`（外圆角 = 内圆角 + 内边距，保持光学同心）。
- **克制阴影**：放弃 `6px 6px 0 #000` 漫画硬阴影，改用两层极轻物理投影：
  `--shadow-card: 0 1px 2px rgba(0, 0, 0, 0.04), 0 0 0 1px var(--border-hairline);`
  `--shadow-lift: 0 10px 28px -10px rgba(0, 0, 0, 0.10), 0 0 0 1px var(--border-strong);`

### 1.4 生产级 `styles/tokens.css`

```css
@layer tokens {
  @font-face {
    font-family: 'Inter';
    font-style: normal;
    font-weight: 400 700;
    font-display: swap;
    src: url('/fonts/inter-var-latin.woff2') format('woff2');
    /* 刻意排除 U+2014 (—)，避免西文字体抢占中文破折号导致断裂 */
    unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+2000-2013, U+2015-206F, U+2190-21FF;
  }

  @font-face {
    font-family: 'JetBrains Mono';
    font-style: normal;
    font-weight: 400 500;
    font-display: swap;
    src: url('/fonts/jetbrains-mono-latin.woff2') format('woff2');
    unicode-range: U+0000-00FF, U+2190-21FF;
  }

  :root {
    color-scheme: light dark;

    /* Surface & Ink */
    --bg-canvas: #F6F6F4;
    --bg-surface: #FFFFFF;
    --bg-subtle: #EFEFEC;
    --bg-glass: rgba(246, 246, 244, 0.82);

    --border-hairline: rgba(20, 21, 23, 0.09);
    --border-strong: rgba(20, 21, 23, 0.20);

    --ink-primary: #141517;
    --ink-secondary: #52555C;
    --ink-tertiary: #70757F;

    --accent: #D9421E;
    --accent-hover: #BF3615;
    --accent-soft: rgba(217, 66, 30, 0.09);
    --status-live: #15803D;
    --status-live-soft: rgba(21, 128, 61, 0.10);
    --status-review: #B45309;
    --status-review-soft: rgba(180, 83, 9, 0.10);

    /* Typography */
    --font-sans: 'Inter', 'PingFang SC', 'Hiragino Sans GB', 'Noto Sans SC', 'Microsoft YaHei UI', system-ui, -apple-system, sans-serif;
    --font-mono: 'JetBrains Mono', ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace;

    --text-display: clamp(2rem, 3.8vw, 2.75rem);
    --text-h2: clamp(1.375rem, 2.2vw, 1.625rem);
    --text-h3: 1.0625rem;
    --text-lead: 1.0625rem;
    --text-body: 0.9375rem;
    --text-sm: 0.8125rem;
    --text-xs: 0.75rem; /* 绝对下限 12px */

    /* Layout & Elevation */
    --maxw: 1040px;
    --gutter: clamp(16px, 4vw, 40px);
    --header-h: 56px;

    --r-sm: 4px;
    --r-md: 8px;
    --r-lg: 12px;
    --r-xl: 16px;

    --shadow-card: 0 1px 2px rgba(0, 0, 0, 0.04), 0 0 0 1px var(--border-hairline);
    --shadow-lift: 0 12px 28px -12px rgba(20, 21, 23, 0.12), 0 0 0 1px var(--border-strong);
    --shadow-dialog: 0 24px 64px -16px rgba(0, 0, 0, 0.24), 0 0 0 1px var(--border-strong);

    /* Motion */
    --ease-out: cubic-bezier(0.22, 1, 0.36, 1);
    --ease-spring: cubic-bezier(0.34, 1.56, 0.64, 1);
  }

  [data-theme="dark"] {
    --bg-canvas: #0B0C0E;
    --bg-surface: #121418;
    --bg-subtle: #1A1D23;
    --bg-glass: rgba(11, 12, 14, 0.80);

    --border-hairline: rgba(255, 255, 255, 0.09);
    --border-strong: rgba(255, 255, 255, 0.20);

    --ink-primary: #F2F3F5;
    --ink-secondary: #9EA3AE;
    --ink-tertiary: #737986;

    --accent: #F25C38;
    --accent-hover: #FF714E;
    --accent-soft: rgba(242, 92, 56, 0.14);
    --status-live: #34D399;
    --status-live-soft: rgba(52, 211, 153, 0.12);
    --status-review: #FBBF24;
    --status-review-soft: rgba(251, 191, 36, 0.12);

    --shadow-card: 0 1px 2px rgba(0, 0, 0, 0.35), 0 0 0 1px var(--border-hairline);
    --shadow-lift: 0 16px 36px -12px rgba(0, 0, 0, 0.55), 0 0 0 1px var(--border-strong);
  }
}
```

---

## 二、信息架构与页面蓝图（IA & Layout）

### 2.1 坚决砍掉的冗余模块（减法清单）

以下元素在新版中**全部删除**，不留遗迹：
1. ❌ `[01] 关于我` 整块三张 `稳 / 专 / 深` 口号印章卡（用真实项目与 PR 证明自己，不要自夸）。
2. ❌ 右侧悬浮 `01–05` 章节刻度盒（顶栏已具备吸顶导航与进度线）。
3. ❌ `FILE / 01`、`FILE / 02` 假档案袋小标、`FIELD NOTES / PAPER EDITION` 假刊物声明。
4. ❌ 所有中英双语缝合小副标（`状态 / STATUS`、`DETAIL / 项目详情`、逐字机翻英文句）。
5. ❌ `streak-stats.demolab.com` 外链图片与 3 个 `img.shields.io` Emoji 徽章。
6. ❌ `[04]` 把 `HTML5 / CSS3 / LaTeX / PowerShell` 拉成 13 行排行榜的脚本垃圾桶。
7. ❌ 复读简介内容的卡片内手风琴展开（改为**侧边深度复盘抽屉**）。

### 2.2 全新 4 段式信息流

```mermaid
flowchart TD
    Top["固定顶栏 56px：品牌 · 4个锚点(实时高亮) · ⌘K 按钮 · 深浅切换"] --> Hero
    Hero["01 首屏 + 工艺演示台：3秒定位 · 开放实习胶囊 · 一键复制邮箱 · 可互动 WebGL/SSE 演示窗"] --> Work
    Work["02 精选作品（双形态）：上半 3 张自研视觉卡(点击拉出 Case Study 抽屉) · 下半 2 个上游开源 PR 账本(直链 GitHub PR)"] --> Stack
    Stack["03 工程能力矩阵：3 列聚焦能力(AI Agent / 桌面图形 / 全栈工程化)，无凑数语言"] --> Footer
    Footer["04 开源活跃度与联系：原生构建期同步统计条 · 实习诉求 · 复制邮箱/GitHub · 备案号"]
```

### 2.3 桌面端核心线框（1440px → 内容居中 `1040px`）

```text
┌────────────────────────────────────────────────────────────────────────────┐
│ [≡] Y1X1n              作品   开源贡献   技术栈   联系        [⌘K] [☾]     │  ← 56px 玻璃吸顶 + 1px 顶部阅读进度线
└────────────────────────────────────────────────────────────────────────────┘

  ● 开放实习 · 北京 / 全远程                     ┌──────────────────────────────────┐
                                                 │ ● ● ●  [WebGL 壁纸] [DSH 提示词] │
  Y1X1n — 构建 AI Agent 工具链                   │──────────────────────────────────│
  与桌面图形扩展。                               │                                  │
                                                 │   <实时可交互 WebGL2 流体光影>   │
  DeepSeek Harness 插件作者，vLLM 社区贡献者。   │   鼠标移动产生实时折射反馈       │
  把 Wallpaper Engine 实时渲染搬进 VS Code，     │                                  │
  也维护面向开发者的提示词优化工具。             │  60 FPS · WebGL2 · 零依赖 [暂停] │
                                                 └──────────────────────────────────┘
  [复制 hi@0803.xin]  [GitHub ↗]  [查看简历 ↗]

──────────────────────────────────────────────────────────────────────────────
  精选自研项目                                         点击卡片查看工程复盘 →

  ┌────────────────────────────────────────────────────────────────────────┐
  │ ┌───────────────────────────────┐  dsh-prompt-optimizer     v0.6.7    │
  │ │                               │  DeepSeek Harness 提示词优化插件     │
  │ │   [真实界面截图 / 5秒 WebP]   │  一句话讲清解决的痛点 + 核心技术亮点 │
  │ │   (16:10 精密裁切装裱)        │  TypeScript · Cordis · SSE 流式      │
  │ └───────────────────────────────┘  [工程复盘 →]         [GitHub ↗]    │
  └────────────────────────────────────────────────────────────────────────┘
  ┌───────────────────────────────────┐ ┌───────────────────────────────────┐
  │ [16:10 真实液态玻璃渲染截图]      │ │ [16:10 面试报告/对话界面截图]     │
  │ we-for-vscode            v0.1.16  │ │ OfferCoach               全栈     │
  │ 简明 2 行价值陈述                 │ │ 简明 2 行价值陈述                 │
  │ [工程复盘 →]          [GitHub ↗]  │ │ [工程复盘 →]          [GitHub ↗]  │
  └───────────────────────────────────┘ └───────────────────────────────────┘

──────────────────────────────────────────────────────────────────────────────
  上游开源贡献（Open Source Ledger）                     18 个 PR 已合并上游

  vllm-project/semantic-router   Go · vLLM 模型路由层               ★ 6.5K ↗
  ├─ [Merged]    #6293  修复无空格（中日韩）文本字面关键词匹配            ↗
  ├─ [Merged]    #xxxx  延迟读取场景下保持活跃 Run 会话不中断             ↗
  ├─ [Merged]    #xxxx  MCP 面板展示脱敏后的工具库报错原因                ↗
  ├─ [Merged]    #xxxx  简体中文搜索面板本地化                            ↗
  └─ [In Review] #xxxx  /assign 与 /unassign 后自动同步 Issue 交付标签    ↗

  elysia395/dsh-wallpaper-engine   WebGL · DSH 壁纸扩展             ★ 7.8K ↗
  ├─ [Merged]    #169   焦点管理重构与 ADR-0018 落地                      ↗
  ├─ [Merged]    +6 PR  滚动条清透、启动暂停、横竖屏筛选、Bing 每日一图   ↗

──────────────────────────────────────────────────────────────────────────────
  工程能力栈
  ┌─────────────────────┐ ┌─────────────────────┐ ┌─────────────────────┐
  │ AI Agent & 工具链   │ │ 前端与桌面图形      │ │ 后端与工程化        │
  │ DeepSeek Harness    │ │ TypeScript / Vue 3  │ │ Java / Spring Boot  │
  │ Cordis / Schemastery│ │ WebGL2 / GLSL       │ │ Go (vLLM 生态)      │
  │ SSE / MCP / 路由    │ │ VS Code Extension   │ │ PostgreSQL / Redis  │
  └─────────────────────┘ └─────────────────────┘ └─────────────────────┘

──────────────────────────────────────────────────────────────────────────────
  [原生同步数据条：18 PRs Merged · 4 维护中 · 同步于 2026-11-29]
  正在寻找 AI Agent / 开发者工具方向实习 · 北京或全远程   [复制 hi@0803.xin]
  © 2026 Y1X1n (M4j0rzzz) · github.com/Y1X1n · 冀ICP备2026047208号-1
```

### 2.4 响应式断点策略（杜绝移动端翻车）

- `≥ 1024px`：Hero 左右 `1.15fr : 1fr` 并排；自研项目首卡横向 1+2 布局（主推横向双栏，次推两列并排）。
- `768px – 1023px`：Hero 上下堆叠（文字在上，演示台缩至 `280px` 高度在下）；自研项目首卡转为纵向图上文下，其余维持双列。
- `≤ 767px`（含 390px 手机）：
  - **顶栏永不折行！** 保持严格单行 `56px`：左侧 `Y1X1n`，右侧仅保留 `[⌘K / 菜单]` 触发按钮 + `[☾]` 深浅切换，点击打开干净的导航/命令面板，彻底解决旧版两行导航导致按钮黑影撞线的问题。
  - 所有触控目标（按钮、PR 行、抽屉关闭键）最小热区 `≥ 44px × 44px`。
  - Case Study 抽屉在移动端自动切换为**底部拉起 Bottom Sheet**（`max-height: 88dvh`，顶部带拖拽圆条）。

---

## 三、UI / UX 核心细节与“杀手级”交互设计

### 3.1 首屏「工艺演示台（Live Craft Stage）」

这是彻底甩开 99% 静态 AI 个人站的关键——**不要用文字吹嘘你会写 WebGL 和 SSE 流式插件，直接把它们浓缩成首屏一个可触摸的迷你工作台**：

1. **Tab 1 — `we-for-vscode`（轻量实时 WebGL2 着色器画布）**：
   - 使用 `<canvas>` 运行一段 ~50 行的原生 GLSL Fragment Shader，模拟液态玻璃折射光波，平滑跟随指针位移；
   - 窗口底栏实时显示 `WebGL2 · Zero-Dep` 与一个真实的 **`暂停 / 运行`** 开关；
   - **性能与无障碍护栏**：`IntersectionObserver` 滚出视口自动停止 `requestAnimationFrame`（零后台耗电）；检测到 `prefers-reduced-motion: reduce` 或 WebGL 上下文不可用时自动降级为静态 CSS 渐变玻璃网格。
2. **Tab 2 — `dsh-prompt-optimizer`（1 键可触发的 SSE 流式模拟）**：
   - 预置一段真实粗糙的用户提示词（例如 `"帮我写个爬虫抓这个网站数据"`），点击右下角 **`一键优化 ↵`**；
   - 真实模拟 `dsh-prompt-optimizer` 的核心交互：5 维诊断条（目标 / 约束 / 上下文 / 输出格式 / 边界）平滑打分填充，下方以 SSE Token 流式打出结构化改写稿，并支持真实点击 **`替换 / 撤回`**！
   - 面试官点两下就能瞬间理解你产品的交互完成度。

### 3.2 原生 `<dialog>` 工程复盘抽屉（取代崩版手风琴）

- **彻底消灭旧版双列拉伸空洞**：点击任意自研项目卡片，从右侧滑出 `560px` 宽的原生 `<dialog>` 抽屉（附带 `::backdrop` 轻高斯模糊），背景页面纹丝不动。
- **支持深链接（Deep Link）**：打开时同步更新 URL 为 `#case/dsh-prompt-optimizer`，刷新页面或直接分享链接给面试官都能自动定位到该项目的深度复盘。
- **拒绝复读简介，抽屉只装 4 块真正有含金量的内容**：
  1. **问题背景（Why）**：现有工作流哪里痛，为什么非要做这个工具？
  2. **架构与关键取舍（Architecture & Trade-offs）**：例如 `dsh-prompt-optimizer` 上游删除设置槽位后为何改用独立 `inject` 并用真实 `SlotCore` 做边界测试；`we-for-vscode` 为何要把 WebGL 引擎零依赖打包进扩展以及 Scene/Web 双管线的沙箱隔离。
  3. **真实视觉/演示**：多图横向轮播或 MP4/WebM 自动循环静音微视频（`< 500KB`）。
  4. **可验证锚点**：直达 GitHub 仓库、核心 Architecture Doc、关键 PR / Issue 链接。

### 3.3 上游开源贡献「PR Ledger（可点击账本）」

把 `semantic-router` 和 `dsh-wallpaper-engine` 从“普通项目卡片”里剥离出来，做成**工程师最熟悉的极简账本列表**：
- 每条合并 PR 独立成行，整行可点击直达 `https://github.com/.../pull/xxxx`；
- 左侧固定宽度的等宽状态徽章（`Merged` 绿色 / `In Review` 琥珀色）+ PR 编号（`#6293`），右侧悬停时平滑出现 `↗`；
- 在有限的垂直高度内，比卡片模式多传达 3 倍的可验证硬核证据。

### 3.4 零摩擦联系 + `⌘K` 命令面板

- **邮箱升级与一键复制**：用 Cloudflare Email Routing 给 `0803.xin` 配免费转发邮箱 `hi@0803.xin`（后台仍收件到你的 QQ 邮箱，对外瞬间专业十倍）。主按钮点击直接 `navigator.clipboard.writeText('hi@0803.xin')`，按钮图标用弹性动画从 Copy 切换为绿色 Checkmark 并提示 `已复制 hi@0803.xin`（附带小图标供习惯 `mailto:` 的用户使用）。
- **轻量 `⌘K` 命令面板**：仅 ~90 行原生 JS + `<dialog>`，支持键盘 `↑ / ↓ / Enter / Esc` 快速执行：
  - 跳转任意项目工程复盘（`dsh-prompt-optimizer` / `we-for-vscode` / `OfferCoach`）
  - 一键复制邮箱 `hi@0803.xin`
  - 切换浅色 / 深色主题
  - 直达 GitHub 主页 / `vllm-project/semantic-router` PR 列表

### 3.5 数据同步机制（彻底消灭 `v0.6.6` vs `v0.6.7` 穿帮）

建立一个每天自动跑一次的 GitHub Action（或构建前脚本），拉取真实 GitHub API 并生成轻量静态文件 `/data/stats.json`：

```json
{
  "syncedAt": "2026-11-29",
  "mergedPrs": 18,
  "projects": {
    "dsh-prompt-optimizer": { "stars": 34, "version": "v0.6.7", "releases": 30 },
    "we-for-vscode": { "stars": 6, "version": "v0.1.16", "releases": 11 }
  },
  "upstream": {
    "vllm-project/semantic-router": { "stars": "6.5K", "merged": 4, "open": 1 },
    "elysia395/dsh-wallpaper-engine": { "stars": "7.8K", "merged": 7, "open": 0 }
  }
}
```
HTML 中保留最新一份静态值作为零闪烁首屏内容，页面加载后用 15 行 JS 读取 `/data/stats.json` 无感水合 `[data-stat="..."]` 节点。**再也不会出现静动态数据互相打脸，也不再依赖任何经常超时的第三方徽章服务。**

---

## 四、文案彻底重写规范（去 AI 味对照表）

### 4.1 必须严格遵守的文案红线
- ❌ 禁止反复炫耀“58 份文档 / 52 份文档 / 29 个 release / 配了 CI / 双语 README”（改用具体架构难点和实际用户场景说话）。
- ❌ 禁止使用“稳 / 专 / 深”这类三字箴言及“相信小工具解决真问题——……”破折号宣讲句式。
- ❌ 禁止英文直译腔（如“迟到读取保持活跃 run”）。
- ❌ 禁止跨模块复读同一句话（“不用先发 PR，也不用客气”全站最多出现一次，甚至直接去掉）。

### 4.2 逐段 Before → After 改写示范

#### 首屏定位
- **Before**：`你好，我是 Y1X1n` + `9.5px` 英文 `building tools for AI agents and desktops.`
- **After**：
  > **Y1X1n — 构建 AI Agent 工具链与桌面图形扩展。**
  > 在校生，坐标北京（接受全远程）。写 DeepSeek Harness 插件、把 Wallpaper Engine 的 WebGL 实时渲染搬进 VS Code，也持续给 vLLM `semantic-router` 提交修复。正在寻找 AI Agent / 开发者工具方向实习。

#### 项目描述（以 `dsh-prompt-optimizer` 为例）
- **Before**：`遵循 DSH 插件规范（含 cordis.patch.yml），docs 目录共 58 份 Markdown 文档与素材；MIT 许可，GitHub Actions 构建。29 个 release 一路迭代到 v0.6.6：五维诊断 + 改写稿 SSE 流式上屏……`
- **After**：
  > **在发送栏一键诊断并改写提示词草稿。** 通过五维诊断 + SSE 流式改写直接原地替换或撤回，默认跟随当前会话模型路由；针对上游 `SlotCore` 破坏性变更实现了启动期兼容校验与独立注入降级。

#### 上游 PR 描述（以 `semantic-router` 为例）
- **Before**：`迟到读取保持活跃 run、MCP 面板展示脱敏后的工具库原因、无空格文本字面关键词匹配（#6293）、简体中文搜索面板本地化。`
- **After**：
  - `修复无空格（中日韩）文本下的字面关键词匹配失效（#6293）`
  - `修复延迟读取（late read）场景下活跃运行会话被意外中断的问题`
  - `在 MCP 面板中安全展示经脱敏处理的工具库异常原因`
  - `补全搜索面板简体中文本地化`

---

## 五、工程目录与核心落地代码

保持零重型框架依赖（原生 ES Modules + CSS `@layer` + 原生 `<dialog>`），既可纯静态直推 Nginx 毫秒级首屏，也方便随时接入 Vite 压缩构建：

```text
0803.xin/
├── index.html
├── data/
│   └── stats.json              # GitHub Actions 每日自动同步
├── assets/
│   ├── dsh-optimizer.webp      # 真实界面截图（16:10，<120KB）
│   ├── we-vscode-demo.webp     # 液态玻璃壁纸实录动图/静帧
│   └── offercoach.webp         # 面试报告界面截图
├── fonts/
│   ├── inter-var-latin.woff2
│   └── jetbrains-mono-latin.woff2
├── styles/
│   ├── tokens.css              # 设计变量与字体
│   ├── base.css                # 排印、布局骨架、顶栏与进度线
│   └── components.css          # 演示台、项目卡、PR 账本、抽屉、⌘K 面板
├── scripts/
│   ├── main.js                 # Scroll-Spy、主题切换、数据水合、一键复制
│   ├── craft-stage.js          # 首屏双标签交互演示（WebGL2 + SSE 模拟）
│   ├── case-drawer.js          # 原生 <dialog> 工程复盘抽屉 + Hash 路由
│   └── cmd-palette.js          # ⌘K 快捷命令面板
└── .github/workflows/
    └── sync-stats.yml          # 定时拉取 GitHub 数据写入 stats.json
```

### 5.1 核心排版与交互组件 CSS（`styles/components.css` 精选）

```css
@layer components {
  /* ── 吸顶顶栏 + 1px 阅读进度条 ── */
  .site-header {
    position: sticky;
    top: 0;
    z-index: 40;
    height: var(--header-h);
    background: var(--bg-glass);
    backdrop-filter: blur(12px) saturate(1.2);
    border-bottom: 1px solid var(--border-hairline);
  }

  .read-progress {
    position: absolute;
    left: 0;
    bottom: -1px;
    height: 1.5px;
    width: 100%;
    background: var(--accent);
    transform-origin: left center;
    transform: scaleX(var(--scroll-progress, 0));
    pointer-events: none;
  }

  .nav-link {
    position: relative;
    padding: 6px 10px;
    font-size: var(--text-sm);
    color: var(--ink-secondary);
    text-decoration: none;
    border-radius: var(--r-sm);
    transition: color 160ms ease, background 160ms ease;
  }

  .nav-link:hover,
  .nav-link[aria-current="true"] {
    color: var(--ink-primary);
    background: var(--bg-subtle);
  }

  /* ── 自研项目网格：强制顶部对齐，杜绝高度联动拉伸 ── */
  .project-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    align-items: start;
    gap: 20px;
  }

  .project-card {
    display: flex;
    flex-direction: column;
    background: var(--bg-surface);
    border-radius: var(--r-lg);
    box-shadow: var(--shadow-card);
    overflow: hidden;
    transition: transform 240ms var(--ease-out), box-shadow 240ms var(--ease-out);
  }

  .project-card:hover {
    transform: translateY(-2px);
    box-shadow: var(--shadow-lift);
  }

  .project-card--lead {
    grid-column: 1 / -1;
    display: grid;
    grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
  }

  .project-media {
    position: relative;
    aspect-ratio: 16 / 10;
    background: var(--bg-subtle);
    border-bottom: 1px solid var(--border-hairline);
    overflow: hidden;
  }

  .project-card--lead .project-media {
    aspect-ratio: auto;
    min-height: 280px;
    border-bottom: 0;
    border-right: 1px solid var(--border-hairline);
  }

  .project-media img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform 420ms var(--ease-out);
  }

  .project-card:hover .project-media img {
    transform: scale(1.02);
  }

  /* ── 开源 PR 账本（极简精密行） ── */
  .pr-ledger {
    background: var(--bg-surface);
    border-radius: var(--r-lg);
    box-shadow: var(--shadow-card);
    overflow: hidden;
  }

  .pr-row {
    display: grid;
    grid-template-columns: 88px 64px minmax(0, 1fr) 20px;
    align-items: center;
    gap: 12px;
    min-height: 46px;
    padding: 10px 16px;
    font-size: var(--text-sm);
    text-decoration: none;
    color: var(--ink-primary);
    border-top: 1px solid var(--border-hairline);
    transition: background 140ms ease;
  }

  .pr-row:hover {
    background: var(--bg-subtle);
  }

  .pr-pill {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 2px 8px;
    border-radius: 999px;
    font-family: var(--font-mono);
    font-size: var(--text-xs);
    font-variant-numeric: tabular-nums;
  }

  .pr-pill--merged {
    color: var(--status-live);
    background: var(--status-live-soft);
  }

  .pr-pill--review {
    color: var(--status-review);
    background: var(--status-review-soft);
  }

  /* ── 原生 <dialog> 右侧工程复盘抽屉 ── */
  dialog.case-drawer {
    margin: 0 0 0 auto;
    width: min(580px, 100vw);
    max-width: none;
    height: 100dvh;
    max-height: none;
    padding: 0;
    border: 0;
    border-left: 1px solid var(--border-hairline);
    background: var(--bg-surface);
    color: var(--ink-primary);
    box-shadow: var(--shadow-dialog);
    transform: translateX(24px);
    opacity: 0;
    transition: transform 260ms var(--ease-out), opacity 200ms ease, overlay 260ms allow-discrete, display 260ms allow-discrete;
  }

  dialog.case-drawer[open] {
    transform: translateX(0);
    opacity: 1;
  }

  dialog.case-drawer::backdrop {
    background: rgba(11, 12, 14, 0.45);
    backdrop-filter: blur(4px);
  }

  @media (max-width: 767px) {
    .project-grid,
    .project-card--lead {
      grid-template-columns: 1fr;
    }

    .project-card--lead .project-media {
      border-right: 0;
      border-bottom: 1px solid var(--border-hairline);
      min-height: 200px;
    }

    .pr-row {
      grid-template-columns: 80px minmax(0, 1fr) 16px;
    }

    .pr-num {
      display: none;
    }

    dialog.case-drawer {
      margin: auto 0 0 0;
      width: 100vw;
      height: 88dvh;
      border-left: 0;
      border-top: 1px solid var(--border-strong);
      border-radius: var(--r-xl) var(--r-xl) 0 0;
      transform: translateY(24px);
    }
  }
}
```

### 5.2 首屏轻量 WebGL2 工艺演示台（`scripts/craft-stage.js` 核心）

```js
export function initShaderStage(canvas, toggleBtn) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const gl = canvas.getContext('webgl2', { antialias: false, powerPreference: 'low-power' });
  if (!gl) {
    canvas.dataset.fallback = 'true';
    return;
  }

  const vs = `#version 300 es
    const vec2 pos[3] = vec2[](vec2(-1,-1), vec2(3,-1), vec2(-1,3));
    void main() { gl_Position = vec4(pos[gl_VertexID], 0.0, 1.0); }`;

  const fs = `#version 300 es
    precision mediump float;
    uniform vec2 u_res;
    uniform vec2 u_mouse;
    uniform float u_time;
    uniform float u_dark;
    out vec4 fragColor;
    void main() {
      vec2 uv = gl_FragCoord.xy / u_res;
      vec2 p = (gl_FragCoord.xy - 0.5 * u_res) / min(u_res.x, u_res.y);
      vec2 m = (u_mouse - 0.5) * 0.6;
      float d = length(p - m);
      float wave = sin(p.x * 4.5 + u_time * 0.8 + sin(p.y * 3.5 - u_time * 0.6)) * 0.5 + 0.5;
      float glass = smoothstep(0.55, 0.0, d) * 0.35;
      vec3 lightBase = mix(vec3(0.95, 0.95, 0.94), vec3(0.87, 0.89, 0.93), wave);
      vec3 darkBase  = mix(vec3(0.07, 0.08, 0.10), vec3(0.13, 0.16, 0.21), wave);
      vec3 accent    = vec3(0.85, 0.26, 0.12);
      vec3 col = mix(lightBase, darkBase, u_dark);
      col = mix(col, accent, glass * 0.42);
      // 极细精密坐标网格
      vec2 grid = abs(fract(uv * 16.0 - 0.5) - 0.5) / fwidth(uv * 16.0);
      float line = 1.0 - min(min(grid.x, grid.y), 1.0);
      col = mix(col, mix(vec3(0.08), vec3(0.95), u_dark), line * 0.055);
      fragColor = vec4(col, 1.0);
    }`;

  const compile = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  };
  const prog = gl.createProgram();
  gl.attachShader(prog, compile(gl.VERTEX_SHADER, vs));
  gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(prog);
  gl.useProgram(prog);

  const uRes = gl.getUniformLocation(prog, 'u_res');
  const uMouse = gl.getUniformLocation(prog, 'u_mouse');
  const uTime = gl.getUniformLocation(prog, 'u_time');
  const uDark = gl.getUniformLocation(prog, 'u_dark');

  let running = !reduced;
  let visible = true;
  let rafId = 0;
  let start = performance.now();
  const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };

  const resize = () => {
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    const rect = canvas.getBoundingClientRect();
    canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    gl.viewport(0, 0, canvas.width, canvas.height);
  };

  const render = (now) => {
    mouse.x += (mouse.tx - mouse.x) * 0.08;
    mouse.y += (mouse.ty - mouse.y) * 0.08;
    const isDark = document.documentElement.dataset.theme === 'dark' ? 1 : 0;
    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform2f(uMouse, mouse.x, 1.0 - mouse.y);
    gl.uniform1f(uTime, (now - start) * 0.001);
    gl.uniform1f(uDark, isDark);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (running && visible) rafId = requestAnimationFrame(render);
  };

  canvas.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.tx = (e.clientX - r.left) / r.width;
    mouse.ty = (e.clientY - r.top) / r.height;
  });

  new ResizeObserver(() => { resize(); if (!running) render(performance.now()); }).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && running) rafId = requestAnimationFrame(render);
    else cancelAnimationFrame(rafId);
  }).observe(canvas);

  toggleBtn?.addEventListener('click', () => {
    running = !running;
    toggleBtn.setAttribute('aria-pressed', String(!running));
    toggleBtn.textContent = running ? '暂停渲染' : '继续渲染';
    if (running && visible) rafId = requestAnimationFrame(render);
  });

  resize();
  render(performance.now());
}
```

### 5.3 完整 Scroll-Spy + 一键复制邮箱 + `⌘K` 命令面板（`scripts/main.js` 核心）

```js
// 1. 顶栏 Scroll-Spy + 1px 阅读进度条（不再丢顶栏高亮）
export function initNavigation() {
  const navLinks = [...document.querySelectorAll('.nav-link[href^="#"]')];
  const sections = navLinks
    .map((a) => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);

  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const id = `#${entry.target.id}`;
        navLinks.forEach((a) =>
          a.setAttribute('aria-current', a.getAttribute('href') === id ? 'true' : 'false')
        );
      }
    },
    { rootMargin: '-28% 0px -62% 0px', threshold: 0 }
  );
  sections.forEach((sec) => io.observe(sec));

  const updateProgress = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    document.documentElement.style.setProperty('--scroll-progress', ratio.toFixed(4));
  };
  window.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();
}

// 2. 一键复制邮箱（带无障碍播报与视觉确认）
export function initCopyButtons() {
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    const value = btn.dataset.copy;
    const label = btn.querySelector('[data-copy-label]');
    const original = label?.textContent || btn.textContent;
    let timer;

    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(value);
        btn.dataset.copied = 'true';
        if (label) label.textContent = `已复制 ${value}`;
        clearTimeout(timer);
        timer = setTimeout(() => {
          delete btn.dataset.copied;
          if (label) label.textContent = original;
        }, 2000);
      } catch {
        window.location.href = `mailto:${value}`;
      }
    });
  });
}

// 3. 原生 <dialog> ⌘K 命令面板
export function initCommandPalette(dialog) {
  const input = dialog.querySelector('input');
  const items = [...dialog.querySelectorAll('[data-cmd]')];

  const open = () => {
    dialog.showModal();
    input.value = '';
    filter('');
    input.focus();
  };

  const filter = (q) => {
    const kw = q.trim().toLowerCase();
    items.forEach((el) => {
      const text = (el.dataset.keywords || el.textContent).toLowerCase();
      el.hidden = kw.length > 0 && !text.includes(kw);
    });
  };

  window.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      dialog.open ? dialog.close() : open();
    }
  });

  document.querySelectorAll('[data-open-cmd]').forEach((b) => b.addEventListener('click', open));
  input.addEventListener('input', () => filter(input.value));
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close();
  });
}
```

### 5.4 GitHub 数据自动同步工作流（`.github/workflows/sync-stats.yml`）

```yaml
name: Sync GitHub Stats
on:
  schedule:
    - cron: '0 2 * * *' # 每日北京时间 10:00 自动刷新
  workflow_dispatch:

jobs:
  sync:
    runs-on: ubuntu-latest
    permissions:
      contents: write
    steps:
      - uses: actions/checkout@v4
      - name: Fetch live repo stats
        env:
          GH_TOKEN: ${{ secrets.GITHUB_TOKEN }}
        run: |
          node scripts/sync-stats.mjs > data/stats.json
      - name: Commit updated stats.json
        run: |
          git config user.name "github-actions[bot]"
          git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
          git diff --quiet data/stats.json || (git add data/stats.json && git commit -m "chore: sync GitHub stats" && git push)
```

---

## 六、上线前硬性验收清单（QA Gate）

重构完成后，**以下 10 条必须全部用真实浏览器（桌面 + 390px 手机 + Windows/macOS）逐项过检**，缺一不可：

1. **字号红线检查**：在 DevTools Console 运行检查脚本，确保页面中 `fontSize < 12px` 的可见文本节点数量严格等于 **`0`**。
2. **标点与中文字体检查**：放大检查所有 `——`、`，`、`「」` 与中英混排，确保无破折号断开、无西文逗号异常裂隙、Windows 环境下绝不回退 `SimSun`。
3. **真实画面覆盖率**：3 个自研旗舰项目全部具备真实界面截图或演示动图（`< 150KB` WebP，且设置明确 `width` / `height` 保证 `CLS = 0`）。
4. **交互闭环测试**：顶栏 Scroll-Spy 在桌面滚动全程准确高亮；点击每个自研卡片能正常拉出 `<dialog>` 抽屉且支持 `ESC` 与 URL Hash 深链；`⌘K` 面板全键盘可用；复制邮箱有明确反馈。
5. **零崩版与零溢出**：在 `1440px`、`1024px`、`768px`、`390px` 四个宽度下 `scrollWidth === innerWidth`，移动端顶栏保持单行 `56px` 不换行不撞线。
6. **深浅模式双检**：浅色与深色模式下所有文字、标签、PR 状态胶囊对比度均满足 WCAG AA（≥ 4.5:1），且无刺眼白边闪烁（在 `<head>` 内联 5 行脚本预读 `localStorage` 主题防 FOUC）。
7. **WebGL 降级与节能测试**：在 DevTools 启用 `prefers-reduced-motion: reduce` 或禁用 WebGL 后，首屏演示台优雅展示静态玻璃画面；滚出首屏后确认 `requestAnimationFrame` 暂停。
8. **数据一致性核对**：全站版本号、Star 数、PR 数全部由单一来源 `data/stats.json` 驱动，彻底消除静动态打架。
9. **文案人工通读**：全站不再出现“58 份文档”“稳/专/深”和机翻 PR 描述，每个上游 PR 行均真实可点击打开对应的 GitHub 页面。
10. **性能基准**：Lighthouse Performance ≥ 98、Accessibility ≥ 98、首屏总传输体积（不含延迟加载的项目截图）≤ `180KB`。
