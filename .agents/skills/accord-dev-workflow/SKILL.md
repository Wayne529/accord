---
name: accord-dev-workflow
description: >-
  Local-first development workflow, UI/PWA quality guardrails, and manual deploy gate
  for the 顺意 · Accord PWA project. Use whenever editing code, styling, audio, or assets in this repository.
---

# Accord 本地热更新开发与质量规范

## 1. 本地热更新（Local-First HMR）
- 启动或复用后台开发服务：
  ```bash
  npm run dev -- --port 5173 --host 127.0.0.1
  ```
- 本地预览地址：`http://127.0.0.1:5173/accord/`
- 每次改动后必须执行类型检查：`npx tsc -b`（要求 0 错误）。

## 2. 手动发布门禁（Manual Deploy Gate）
- 完成改动或修 Bug 后，**绝不自动执行** `git push`、GitHub API 推送或腾讯云 `rsync`。
- 只有当用户明确指示「提交」「部署」「发布」「上线」时，才调用 `accord-dual-deploy` 技能发布。

## 3. UI、音效与 PWA 硬性检查清单
- **子路径安全**：静态文件均放 `public/`，代码中一律用 `${import.meta.env.BASE_URL}path/to/asset` 加载。
- **底部按钮固定**：交互类工具（`divine` / `ziwei` / `tarot` / `muyu` / `answers`）必须纳入 `src/App.tsx` 的 `<main>` `overflow-hidden` 锁定分支，保证主操作栏紧贴底栏上方永不随页面滚动。
- **iOS Standalone PWA**：禁止对 `html, body` 设置 `position: fixed; inset: 0;`；独立模式高度由 `src/index.css` 的 `@media all and (display-mode: standalone)` 与 `html.ios-standalone` 的 `height: 100lvh !important;` 保证。
- **物理音效**：新增音效统一写入 `src/shared/audio.ts`，优先使用 Web Audio 滤波噪声与自然共振包络，避免刺耳电子蜂鸣。
- **纯矢量图标**：禁止直接渲染系统彩色 Emoji 充当核心图标（特别是星座 `♈–♓`），使用 `lucide-react` 或自定义纯矢量 SVG。
