export interface NavItem {
  label: string;
  href: string;
}

export interface CapabilityGroup {
  title: string;
  items: string[];
}

export const SITE = {
  name: 'Y1X1n',
  alias: 'M4j0rzzz',
  domain: '0803.xin',
  email: '1781688201@qq.com',
  githubUrl: 'https://github.com/Y1X1n',
  githubUser: 'Y1X1n',
  icp: '冀ICP备2026047208号-1',
  title: 'Y1X1n — 保持好奇，把想法做出来',
  description:
    'Y1X1n 的个人作品集。探索网页、桌面应用、后端服务与 AI，在学习与实践中，把一个个想法做成真正能用的东西。开放软件开发方向实习。',
  status: {
    available: true,
    summary: '开放软件开发方向实习 · 北京 / 接受全远程',
  },
} as const;

export const NAV_ITEMS: NavItem[] = [
  { label: '作品', href: '#work' },
  { label: '开源贡献', href: '#oss' },
  { label: '技术栈', href: '#capabilities' },
  { label: '联系', href: '#contact' },
];

export const CAPABILITIES: CapabilityGroup[] = [
  {
    title: 'AI Agent 与工具链',
    items: [
      'DeepSeek Harness 插件生态',
      '@deepseek-ai/cordis & schemastery',
      'vLLM Semantic Router',
      'SSE 流式交互与 MCP 集成',
    ],
  },
  {
    title: '前端与桌面图形',
    items: [
      'TypeScript（strict）',
      'WebGL2 / GLSL 渲染管线',
      'VS Code Extension API',
      'Vue 3 / Astro / Vite',
    ],
  },
  {
    title: '后端与工程化',
    items: [
      'Java / Spring Boot',
      'Go（上游路由与工具贡献）',
      'PostgreSQL / Redis / SQLite',
      '边界测试与 GitHub Actions CI',
    ],
  },
];
