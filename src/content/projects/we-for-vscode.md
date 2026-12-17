---
title: 'we-for-vscode'
subtitle: 'Wallpaper Engine × VS Code'
summary: '把本机 Wallpaper Engine 壁纸实时渲染进 VS Code，含整窗背景层。'
flow: ['读取本机壁纸', '实时渲染', '融入编辑器']
decision:
  title: '让背景动起来，但不牺牲代码的可读性。'
  description: '先测量壁纸亮度，再调整代码区底衬；背景层独立控制渲染开销。整窗补丁逐字节可逆，不想用时可以完整还原。'
order: 2
featured: false
repoKey: 'we-for-vscode'
repoUrl: 'https://github.com/Y1X1n/we-for-vscode'
stack:
  - 'VS Code API'
  - 'WebGL'
  - 'TypeScript'
screenshot: '../../assets/projects/we-for-vscode.jpg'
screenshotAlt: 'we-for-vscode 整窗背景层实拍：壁纸铺满 VS Code 窗口'
---

### 问题背景

编辑器美化插件大多只支持静态背景图。这个扩展直接读取本机 Wallpaper Engine 壁纸库，Video / Scene / Web 三类通吃；Scene 与 Web 走 WebGL 实时渲染，不导出、不上传，液态玻璃面板贯穿侧栏、标题栏与终端。

### 架构与关键取舍

- **整窗背景层走文件级补丁，但必须逐字节可逆**：VS Code 没有把窗口背景交给扩展的 API，只能改写安装目录的 `workbench.html`。注入块永不变化、只引用无版本号的加载器，扩展更新不再改写 HTML；`stripPatch(injectPatch(x)) === x` 用测试钉死，一键即可还原安装目录。
- **不放宽 CSP，Scene / Web 各走各的道**：Scene 经 blob URL 导入；网页壁纸待在 sandbox iframe 里，由同源中转页装配，作者代码碰不到 VS Code 的 DOM。
- **按「背景层」降配**：整窗层固定 1 画布像素 / CSS 像素、24 fps，同一张壁纸只渲染一遍；实测单个实时实例约 +4% 单核占用，窗口最小化后回落到 3%，不后台空烧。

### 边界与验证

- 可读性自动求解：实测壁纸亮度后把代码区底衬解到 WCAG 4.5:1（亮壁纸 1.49:1 → 4.52:1），代码区默认不模糊。
- 媒体服务只监听 `127.0.0.1`，用不可猜 token 指路；补丁可逆性、校验和编码与 CSP 行为都有对应的复刻环境测试。
- 已知限制直接写进 README：Application 类壁纸永不执行、双面实时渲染需手动开启——不做「理论上支持」。

### 可验证锚点

- [仓库与 README](https://github.com/Y1X1n/we-for-vscode)
- [工程踩坑笔记](https://github.com/Y1X1n/we-for-vscode/blob/main/docs/ENGINEERING-NOTES.zh.md)
- [Releases](https://github.com/Y1X1n/we-for-vscode/releases)
