# 0803.xin Astro + Vite 工程化重构方案

> **适用前提**：已确定迁移至 **Astro（内置 Vite）** 静态工程化构建；三个自研旗舰项目均具备真实截图素材；邮箱升级为域名转发 `hi@0803.xin`。  
> **设计语言**：延续 [0803-xin-redesign-plan.md](file:///home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/195c0415-2002-4a67-bb2b-a55a4a5bf71c/0803-xin-redesign-plan.md) 的 **Precision Instrument（精密工具美学）**，采用 **Vanilla CSS `@layer`** 精确控制排印与间距，不引入 Tailwind 与重型前端框架运行时。

---

## 一、为什么选择 Astro + Vite？

| 痛点（旧版手工 HTML） | Astro + Vite 解法 |
| :--- | :--- |
| 项目数据、版本号、邮箱散落在 543 行 HTML 中，静动态数据打架 | `src/data/site.ts` + `src/data/stats.json` + **Content Collections（Zod 强类型校验）** 作为单一真源 |
| 项目截图手写 `<img>` 易体积过大或引发 CLS 抖动 | Astro 内置 `astro:assets`（Vite + Sharp），构建期自动输出 WebP/AVIF、响应式 `srcset` 与精确宽高 |
| 纯静态手写难以复用布局与组件，CSS 膨胀到 1432 行难维护 | `.astro` 零运行时组件拆分 + Vite 原生 CSS 打包压缩与 `@layer` 作用域隔离 |
| 需继续托管在国内已有 ICP 备案的 Nginx 服务器 | Astro 默认 `output: 'static'`，直接生成纯静态 `dist/`，零 Node 常驻进程、Nginx 一键无缝替换 |

---

## 二、系统架构与数据流

```mermaid
flowchart LR
    GH["GitHub REST / GraphQL API"] -->|"每日 Cron / 手动触发"| Sync["scripts/sync-stats.mjs"]
    Sync --> Stats["src/data/stats.json"]

    MD["src/content/projects/*.md\n(3 篇工程复盘 + Zod Schema)"] --> Build["Astro + Vite Static Build"]
    Upstream["src/data/upstream.ts\n(vLLM & DSH 开源 PR 账本)"] --> Build
    Site["src/data/site.ts\n(hi@0803.xin / 社交 / 能力栈)"] --> Build
    Imgs["src/assets/projects/*\n(3 个项目真实截图)"] -->|"Sharp 自动转 WebP/AVIF"| Build
    Stats --> Build

    Build --> Dist["dist/ 静态产物"]
    Dist --> Nginx["Nginx 静态托管 (0803.xin)"]
```

**核心工程原则**：
1. **默认零 JS，按需渐进增强**：首屏 HTML/CSS 全静态直出；仅在客户端挂接极轻量原生 TypeScript 模块（顶栏 Scroll-Spy、主题切换、一键复制 `hi@0803.xin`、`<dialog>` 工程复盘抽屉、`⌘K` 命令面板、可选首屏 WebGL2/SSE 演示台），总客户端 JS 控制在 **≤ 10KB gzip**。
2. **避免模板套路**：首屏不做“脉冲小圆点胶囊标题饰品”，实习状态以干净的元数据行呈现；全站最小字号硬锁 `12px`，`Inter` 通过 `unicode-range` 排除 `U+2014` 确保中文破折号不断裂。

---

## 三、工程目录蓝图

```text
0803-xin/
├── astro.config.mjs                # 站点域名 https://0803.xin、静态输出、Vite 构建配置
├── package.json
├── tsconfig.json                   # Astro strict TS 配置与路径别名 (@/*)
├── .github/
│   └── workflows/
│       └── sync-stats.yml          # 定时同步 GitHub 数据并刷新 src/data/stats.json
├── scripts/
│   └── sync-stats.mjs              # 拉取仓库 Star / 最新 Release / 合并 PR 统计
├── public/
│   ├── favicon.svg                 # 精密极简站标
│   └── fonts/                      # 自托管 Inter / JetBrains Mono 子集 woff2
└── src/
    ├── assets/
    │   └── projects/               # 放 3 个自研项目真实截图（16:10 源图，由 astro:assets 优化）
    ├── content.config.ts           # Content Collections + Zod Schema 定义
    ├── content/
    │   └── projects/               # 3 篇自研旗舰项目复盘（Markdown + Frontmatter）
    │       ├── dsh-prompt-optimizer.md
    │       ├── we-for-vscode.md
    │       └── offercoach.md
    ├── data/
    │   ├── site.ts                 # 站点信息、hi@0803.xin、导航、3 列工程能力矩阵
    │   ├── upstream.ts             # 上游开源贡献 PR 账本（vllm-project / elysia395）
    │   └── stats.json              # 构建期消费的单一统计真源
    ├── styles/
    │   ├── tokens.css              # Daylight + Dark 模式色板、7 级排印阶梯（下限 12px）
    │   ├── base.css                # Reset、容器网格、排版基础与焦点无障碍
    │   └── components.css          # 顶栏、Hero、项目卡、PR 账本、抽屉、⌘K 面板样式
    ├── layouts/
    │   └── BaseLayout.astro        # SEO Meta、防 FOUC 内联主题脚本、顶栏/页脚插槽
    ├── components/
    │   ├── Header.astro            # 单行 56px 吸顶顶栏 + 1px 阅读进度线 + ⌘K/深浅切换
    │   ├── Hero.astro              # 3 秒定位 + 一键复制 hi@0803.xin + 工艺演示台插槽
    │   ├── SelectedWork.astro      # 3 个自研项目画框卡片（首卡横排 + 次卡双列）
    │   ├── PrLedger.astro          # 上游开源贡献可点击 PR 账本
    │   ├── Capabilities.astro      # 3 列聚焦工程能力矩阵
    │   ├── Footer.astro            # 原生同步数据条 + 实习联系 + 冀ICP备2026047208号-1
    │   ├── CaseDrawer.astro        # 原生 <dialog> 工程复盘抽屉容器
    │   └── CommandPalette.astro    # 原生 <dialog> ⌘K 命令面板
    ├── scripts/
    │   └── app.ts                  # 客户端轻交互入口（Scroll-Spy / Copy / Theme / Dialog）
    └── pages/
        └── index.astro             # 主页装配入口
```

---

## 四、关键工程设计约定

### 4.1 Content Collections（Zod 强类型项目复盘）
每个自研项目在 `src/content/projects/*.md` 维护独立文档，Frontmatter 受 `src/content.config.ts` 强校验：
- `slug` / `title` / `summary`（一句话痛点，严控 ≤ 45 字）
- `role` / `order` / `featured`（标记是否占首行横排位）
- `repoUrl` / `repoKey`（关联 `stats.json` 中自动同步的版本号与 Star，绝不手写死版本）
- `stack`（最多 3–4 个核心技术标签）
- `screenshot`（指向 `src/assets/projects/*`，交给 Astro Image 管线自动压缩裁切）
- 正文 Markdown 严格按三节组织：**问题背景 → 架构与关键取舍 → 边界与验证**，渲染进 `<dialog>` 工程复盘抽屉（并支持 `#case/<slug>` 深链）。

### 4.2 上游开源 PR 账本（`src/data/upstream.ts`）
用类型化数组管理 `vllm-project/semantic-router` 与 `elysia395/dsh-wallpaper-engine` 的每一条真实 PR（含 `prNumber`、`title`、`status: 'merged' | 'review'`、`url`），直接渲染为高密度可点击账本行。

### 4.3 生产构建与 Nginx 部署约定
- **本地开发**：`npm run dev`（Vite HMR 秒级热更新）。
- **静态构建**：`npm run build` 输出至 `dist/`，配合 `astro check` 做全量 TypeScript / Schema 校验。
- **Nginx 缓存策略**：
  - `/_astro/*` 与 `/fonts/*`（带内容哈希）：`Cache-Control: public, max-age=31536000, immutable`；
  - `/index.html`：`Cache-Control: no-cache`（确保每次发版立即生效）。

---

## 五、分阶段推进节奏

1. **Phase 1（当前已完成：工程骨架搭建）**：初始化 Astro + Vite + TypeScript 项目，落地目录结构、Design Tokens、基础布局与全部核心组件骨架，确保 `npm run build` 与类型检查零报错。
2. **Phase 2（素材与真实内容填充）**：放入 3 张 `16:10` 项目真实截图到 `src/assets/projects/`，补齐 3 篇复盘 Markdown 正文与上游 PR 精确链接，确认 `hi@0803.xin` 转发可用。
3. **Phase 3（交互打磨）**：接入首屏双标签微演示台（WebGL2 轻量着色器 + SSE 提示词模拟）、完善抽屉 `#case/*` 深链与 `⌘K` 全键盘导航。
4. **Phase 4（自动化与验收）**：启用 `.github/workflows/sync-stats.yml`、跑完 10 项 QA 验收（0 处 `< 12px`、双端 0 溢出、深浅模式 AA 对比度、Lighthouse ≥ 98）后部署上线。
