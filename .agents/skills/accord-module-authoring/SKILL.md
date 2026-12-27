---
name: accord-module-authoring
description: >-
  Standard blueprint for adding a new divination, metaphysics, or quiz module to 顺意 · Accord,
  including registry registration, 4+1 navigation placement, history logging, true solar time / region picker reuse, and 1080x1920 Canvas poster export.
---

# Accord 新功能模块接入指南

## 1. 目录组织
在 `src/tools/<slug>/` 下按职责拆分文件：
- `<Slug>Tool.tsx`：主交互组件，实现 `React.FC<ToolProps>`（见 `src/tools/types.ts`）。
- `<slug>Data.ts` 或 `<slug>Engine.ts`：纯数据字典或计算引擎（无 UI 耦合）。
- `<slug>Poster.ts`（可选）：原生 Canvas 2D 离屏合成 `1080×1920` 朋友圈高清 PNG 分享图。

## 2. 注册到导航体系
1. 在 `src/tools/registry.ts` 的 `TOOL_REGISTRY` 中追加模块定义（`id`, `name`, `shortName`, `subtitle`, `accent`, `Component`）。
2. 在 `src/App.tsx` 中：
   - 在 `TAB_ICONS` 中绑定对应 `lucide-react` 图标；
   - 默认将新模块加入 `MORE_TOOL_IDS`（底部第 5 栏「更多」聚合菜单，主栏严格保持 4 项克制结构，除非用户明确要求替换主栏）；
   - 若为全屏锁定交互舞台，将其 `id` 加入 `<main>` 的 `overflow-hidden` 判断条件。

## 3. 复用项目共享能力
- **历史记录**：出结果时调用 `onRecord({ toolId, toolName, resultLabel, resultBadge?, tone, question?, detail? })` 自动归档至顶部历史抽屉。
- **触觉与摇一摇**：调用 `src/shared/haptics.ts` 与 `src/shared/useShake.ts`（遵循顶部 `shakeEnabled` 开关）。
- **省市区出生地与真太阳时**：命理类模块直接复用 `src/components/BirthPlacePicker.tsx`、`src/shared/chinaRegions.ts` 与 `src/tools/ziwei/trueSolarTime.ts`（`computeTrueSolarTime`）。
- **朋友圈高清海报**：统一导出 `1080×1920` DataURL，弹窗支持手机长按存相册，并优先调用 `navigator.canShare({ files })` → `navigator.share`，降级 `<a download>`。
