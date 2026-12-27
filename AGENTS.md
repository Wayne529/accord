# 顺意 · Accord (`accord`) — AI Agent 项目指南

本项目是移动端玄学、决策与趣测 PWA（React 19 + TypeScript + Vite 6 + Tailwind CSS v4 + Three.js + `iztro` + `lunar-typescript` + `vite-plugin-pwa`）。

## 必读约束（Project Rules）

1. **视觉美学红线**：全站统一深黑曜石暗调（`#0E0D0C`）+ 复古鎏金（`#C8A96E` / `#DFC186`）+ 宋/衬线古典排版；禁止使用廉价扁平白底卡片，禁止在星盘/海报/UI 中直接渲染系统彩色 Emoji（如 `♈–♓`），必须使用纯矢量 SVG 或 `lucide-react` 图标。
2. **本地优先 & 手动发布门禁**：
   - 改动代码后始终通过本地 Vite HMR（`http://127.0.0.1:5173/accord/`）验证并跑 `npx tsc -b`；
   - **严禁未经用户明确指令擅自 `git push`、推送 GitHub 或部署腾讯云服务器**。
3. **子路径与离线兼容**：
   - 本项目部署在 `/accord/` 子路径（`vite.config.ts` `base: '/accord/'`）；
   - 引用 `public/` 下所有静态素材必须使用 `${import.meta.env.BASE_URL}...`，严禁写死根路径 `/`；
   - 音效使用 `src/shared/audio.ts` 的 Web Audio 物理滤波噪声建模（零外部音频），分享图使用原生 Canvas 2D 绘制 `1080×1920` PNG（零 `html2canvas`）。
4. **移动端单屏与 iOS PWA 适配**：
   - 交互舞台类模块（`divine`、`ziwei`、`tarot`、`muyu`、`answers`）外层 `<main>` 锁定 `overflow-hidden`，底部主操作栏绝对固定不滚动；
   - iOS 桌面独立模式高度由 `src/index.css` 中 `.app-shell` + `100lvh` 保障，切勿在 `html, body` 上重新添加 `position: fixed; inset: 0;`。

## 项目文档与内置 Skills

- **技术实现文档**：[docs/TECHNICAL_ARCHITECTURE.md](./docs/TECHNICAL_ARCHITECTURE.md)
- **项目 Skills 总览**：[docs/PROJECT_SKILLS.md](./docs/PROJECT_SKILLS.md)
- **自动发现的项目级 Skills（`.agents/skills/`）**：
  - `accord-dev-workflow`：本地热更新开发流、视觉与 PWA 适配检查清单、手动发布门禁。
  - `accord-module-authoring`：向「顺意 · Accord」新增功能模块、音效与 1080×1920 分享图的标准脚手架规范。
  - `accord-dual-deploy`：双端发布标准手册（腾讯云 `81.68.249.211` + GitHub `Wayne529/accord` `main` & `gh-pages`）。
