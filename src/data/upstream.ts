export type PrStatus = 'merged' | 'review';

export interface UpstreamPr {
  number: number;
  label: string;
  title: string;
  status: PrStatus;
  url: string;
}

export interface UpstreamRepo {
  repo: string;
  summary: string;
  language: string;
  repoUrl: string;
  starsKey: string;
  prs: UpstreamPr[];
}

export const UPSTREAM_REPOS: UpstreamRepo[] = [
  {
    repo: 'vllm-project/semantic-router',
    summary: 'vLLM 模型与算力可编程路由决策层',
    language: 'Go',
    repoUrl: 'https://github.com/vllm-project/semantic-router',
    starsKey: 'vllm-project/semantic-router',
    prs: [
      {
        number: 6603,
        label: '#6603',
        title: '修复无空格（中日韩）文本下的字面关键词匹配失效',
        status: 'merged',
        url: 'https://github.com/vllm-project/semantic-router/pull/6603',
      },
      {
        number: 7149,
        label: '#7149',
        title: '修复延迟读取（late read）场景下活跃运行会话被意外中断的问题',
        status: 'merged',
        url: 'https://github.com/vllm-project/semantic-router/pull/7149',
      },
      {
        number: 6834,
        label: '#6834',
        title: '在 MCP 面板中安全展示经脱敏处理的工具库异常原因',
        status: 'merged',
        url: 'https://github.com/vllm-project/semantic-router/pull/6834',
      },
      {
        number: 6040,
        label: '#6040',
        title: '补全搜索面板简体中文本地化',
        status: 'merged',
        url: 'https://github.com/vllm-project/semantic-router/pull/6040',
      },
      {
        number: 6907,
        label: '#6907',
        title: '/assign 与 /unassign 后自动同步 Issue 的交付标签',
        status: 'merged',
        url: 'https://github.com/vllm-project/semantic-router/pull/6907',
      },
    ],
  },
  {
    repo: 'elysia395/dsh-wallpaper-engine',
    summary: '将本机 Wallpaper Engine 壁纸接入 DSH 网页界面（三平台原生）',
    language: 'JavaScript / WebGL',
    repoUrl: 'https://github.com/elysia395/dsh-wallpaper-engine',
    starsKey: 'elysia395/dsh-wallpaper-engine',
    prs: [
      {
        number: 306,
        label: '#306',
        title: '焦点管理重构收尾：SVG 围栏、定时器句柄与自派手势 + ADR-0018 落地',
        status: 'merged',
        url: 'https://github.com/elysia395/dsh-wallpaper-engine/pull/306',
      },
      {
        number: 414,
        label: '#414',
        title: '玻璃 UI 增加「镜面高光」强度，可去掉玻璃表面的油亮反光',
        status: 'merged',
        url: 'https://github.com/elysia395/dsh-wallpaper-engine/pull/414',
      },
      {
        number: 375,
        label: '#375',
        title: '壁纸模式下滚动条槽底清透、滑块改中性半透明，不再压着壁纸',
        status: 'merged',
        url: 'https://github.com/elysia395/dsh-wallpaper-engine/pull/375',
      },
      {
        number: 364,
        label: '#364',
        title: '设置新增「启动时暂停」，重启后壁纸先停住',
        status: 'merged',
        url: 'https://github.com/elysia395/dsh-wallpaper-engine/pull/364',
      },
      {
        number: 356,
        label: '#356',
        title: '壁纸侧栏按横屏 / 竖屏筛选',
        status: 'merged',
        url: 'https://github.com/elysia395/dsh-wallpaper-engine/pull/356',
      },
      {
        number: 353,
        label: '#353',
        title: '自定义壁纸支持图片 URL 与 Bing 每日一图',
        status: 'merged',
        url: 'https://github.com/elysia395/dsh-wallpaper-engine/pull/353',
      },
      {
        number: 346,
        label: '#346',
        title: '旧会话壁纸库列表随窗口大小自动补全',
        status: 'merged',
        url: 'https://github.com/elysia395/dsh-wallpaper-engine/pull/346',
      },
      {
        number: 28,
        label: '#28',
        title: '新增小白向使用指南 README.beginner.md',
        status: 'merged',
        url: 'https://github.com/elysia395/dsh-wallpaper-engine/pull/28',
      },
    ],
  },
];
