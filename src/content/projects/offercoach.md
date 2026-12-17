---
title: 'OfferCoach'
subtitle: 'AI 模拟面试与简历诊断平台'
summary: '简历与 JD 驱动的 AI 模拟面试：出题、五维点评与可复盘报告。'
flow: ['简历与目标岗位', '逐题模拟面试', '点评与复盘']
decision:
  title: '不是聊完就结束，而是留下可以复盘的依据。'
  description: '答题草稿、异步反馈和报告各自有明确状态与重试机制。评分按结构化规则计算，模型引用先校验再落库。'
order: 3
featured: false
repoKey: 'OfferCoach'
repoUrl: 'https://github.com/Y1X1n/OfferCoach'
stack:
  - 'Vue 3'
  - 'Spring Boot'
  - 'PostgreSQL'
  - 'Redis'
screenshot: '../../assets/projects/offercoach.png'
screenshotAlt: 'OfferCoach 官方展示页实拍（GitHub Pages 已下线，完整界面需本地启动）'
---

### 问题背景

求职准备时缺少贴合简历细节与目标 JD 的针对性追问，也很难系统化复盘每轮作答的短板。OfferCoach 把「简历解析 → JD 匹配 → 出题 → 逐题点评 → 报告」做成一条可追踪的链路，而不是一个聊天框。

### 架构与关键取舍

- **模块化单体 + 内网微服务**：`oc-app` 是唯一公网入口，所有业务判断（鉴权、额度、去重、降级）集中于此；OCR / ASR / TTS / 检索 / 支付拆成只监听回环的独立服务，用共享密钥鉴权——先跑通完整链路，再谈拆分。
- **会话与评分是状态机**：答题草稿、异步反馈、报告生成各自有抢占与重试；分数由结构化 assessment + rubric 公式计算，规则评分兜底，模型输出逐条校验引用后再落库。
- **题库先审计再上线**：22,409 条 MIT 来源题目先做去重与岗位族修复，top 20 核心命中率从 65% 提到 100%、非本域题从 50% 降到 0%；召回用生成列 + 部分索引把单岗 1.2 万行查询从 58ms 压到 0.22ms。

### 边界与验证

- Access Token 只存内存（15 分钟），Refresh Cookie 走家族轮换，重放即吊销。
- 支付回调与同步响应都验签后幂等发放，金额与套餐以服务端订单为准。
- ArchUnit 约束模块分层与无环；CI 除了编译与单测，还依次启动 8 个服务确认 Spring 上下文真能起来。

### 可验证锚点

- [仓库与 README](https://github.com/Y1X1n/OfferCoach)
- [架构文档](https://github.com/Y1X1n/OfferCoach/blob/main/docs/design/architecture.md)
- [题库审计报告](https://github.com/Y1X1n/OfferCoach/blob/main/data/question-bank/audit-report.md)
