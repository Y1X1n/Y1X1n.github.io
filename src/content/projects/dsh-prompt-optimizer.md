---
title: 'dsh-prompt-optimizer'
subtitle: 'DeepSeek Harness 提示词优化插件'
summary: '发送栏一键诊断提示词草稿：五维诊断与 SSE 流式改写，可替换或撤回。'
flow: ['写下草稿', '五维诊断', '流式改写']
decision:
  title: '不离开输入框，也不丢掉原来的草稿。'
  description: '诊断和改写就在发送栏完成，模型跟随当前会话。改写结果可以替换、复制或撤回，不必在多个窗口间来回切换。'
order: 1
featured: true
repoKey: 'dsh-prompt-optimizer'
repoUrl: 'https://github.com/Y1X1n/dsh-prompt-optimizer'
stack:
  - 'TypeScript'
  - 'DeepSeek Harness'
  - 'Cordis'
  - 'SSE'
screenshot: '../../assets/projects/dsh-prompt-optimizer.png'
screenshotAlt: 'dsh-prompt-optimizer 在 DeepSeek Harness 发送栏中的优化面板实拍'
---

### 问题背景

在 DeepSeek Harness 里写提示词时，草稿往往缺约束、缺上下文、缺输出格式；切到别的窗口让模型改写再贴回来，会打断正在进行的会话流。插件把「诊断 + 改写」放回发送栏原地完成，模型路由默认跟随当前会话，不需要二次配置。

### 架构与关键取舍

- **五维诊断 + SSE 流式上屏**：诊断结果按 目标 / 约束 / 上下文 / 输出格式 / 边界 五个维度展开，改写稿以流式逐 Token 渲染，结束态提供「替换输入框 / 复制 / 重新优化」，随时可以撤回。
- **与宿主共进化的兼容层**：插件声明 `dsh 0.1.0-rc.7 → 0.2.1` 的兼容区间并在启动期校验；上游移除设置槽位后，把两处设置重构为独立 `inject`，不再依赖宿主内部私有结构。
- **启动期失败优于带病运行**：兼容校验不通过时直接报错并给出迁移提示，而不是加载一半再崩在会话中。

### 边界与验证

- 用上游真实的 `SlotCore` 固定边界测试，覆盖设置注入与面板渲染两条主链路。
- `docs/screenshots/` 保留了 rc1 → rc5 每一轮的 E2E 截图（优化成功 / 设置页 / 面板报错），回归时逐版本对比，不靠肉眼回忆。
- 解析失败、模型超时、面板报错都有独立状态，UI 不会停在「加载中」。

### 可验证锚点

- [仓库与 README](https://github.com/Y1X1n/dsh-prompt-optimizer)
- [各轮 E2E 截图](https://github.com/Y1X1n/dsh-prompt-optimizer/tree/main/docs/screenshots)
- [Releases](https://github.com/Y1X1n/dsh-prompt-optimizer/releases)
