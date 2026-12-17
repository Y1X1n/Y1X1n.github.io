# 0803.xin 重构启动包（交接说明）

本压缩包包含完整的 **设计总纲 + Astro/Vite 工程方案 + 可直接编译的初始项目骨架 + 单文件交互预览**，已剔除 `node_modules/` 与构建产物。

## 1. 本地启动

需要 Node.js `>= 22.23.4`：

```bash
npm install
npm run dev      # 本地预览（Vite HMR）
npm run build    # 生成静态 dist/，可直接部署到 Nginx
```

## 2. 包内文档索引

- `docs/0803-xin-critique.md` — 旧版站点问题拆解（供对齐“要避开哪些坑”）
- `docs/0803-xin-redesign-plan.md` — Precision Instrument 视觉系统、排印规范、微交互与文案改写标准
- `docs/0803-xin-astro-plan.md` — Astro + Vite 目录职责、Content Collections 与分阶段实施路线
- `docs/0803-xin-preview.html` — 双击浏览器即可打开的初始骨架交互预览

## 3. 交给低成本编码模型的施工建议（防跑偏）

建议按以下 3 个独立步骤发给编码模型，每步完成后执行 `npm run build` 验证：

1. **硬性约束（每次对话开头附上）**：
   - 严禁修改 `src/styles/tokens.css` 的色板与字号阶梯；
   - 严禁引入 Tailwind CSS 或额外前端框架；
   - 全站禁止出现任何小于 `12px` 的字号，禁止添加噪点背景、倾斜标签或霓虹发光效果。
2. **分步推进**：
   - **Step 1**：把 3 张 `16:10` 真实项目截图放入 `src/assets/projects/`，完善 `src/content/projects/*.md` 复盘正文与 `src/data/upstream.ts` 精确 PR 链接。
   - **Step 2**：参照 `docs/0803-xin-redesign-plan.md` 第 3.1 与 5.2 节，在 `src/components/Hero.astro` 接入双标签工艺演示台（WebGL2 轻量着色器 + SSE 流式提示词模拟）。
   - **Step 3**：补全 `<dialog>` 抽屉与 `⌘K` 面板进出场动效、键盘 `↑/↓/Enter` 导航、字体子集自托管（`public/fonts/`）以及 `.github/workflows/sync-stats.yml`。
3. **上线前验收**：直接对照 `docs/0803-xin-redesign-plan.md` 第六节的 **10 条 QA 验收清单**逐项自检。
