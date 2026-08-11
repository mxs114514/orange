# 编辑器标题、空状态与裁剪体验 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 调整编辑器的文案与空状态，并让裁剪框支持高可见度、自由比例和画布内约束。

**Architecture:** 页面外壳只负责标题、说明和页脚视觉；画布组件负责 Fabric 裁剪框与事件桥接；裁剪尺寸钳制规则放在领域模块中，以便 UI 事件和最终裁剪复用同一边界约束。

**Tech Stack:** Next.js 16、React 19、TypeScript、Fabric.js 6、Vitest 3。

---

### Task 1: 更新编辑器文案、页脚和空画布状态

**Files:**
- Modify: `src/components/editor/editor-shell.tsx`
- Modify: `src/components/editor/canvas-editor.tsx`
- Modify: `src/app/globals.css`
- Test: `src/components/editor/__tests__/editor-shell-header.test.ts`
- Test: `src/components/editor/__tests__/canvas-editor-background.test.ts`

- [ ] 写出标题、说明移除、页脚尺寸和空状态的失败断言。
- [ ] 运行相关 Vitest 文件，确认断言因旧结构失败。
- [ ] 最小化修改 JSX 与 CSS：删除三段说明、更新标题与渐变、增加空状态类并隐藏空白 Fabric 容器。
- [ ] 重跑相关测试确认通过。

### Task 2: 为裁剪框增加可测试的边界钳制

**Files:**
- Modify: `src/lib/editor/crop.ts`
- Test: `src/lib/editor/__tests__/crop.test.ts`

- [ ] 写出对移动和自由缩放裁剪框的边界钳制失败测试。
- [ ] 运行裁剪领域测试，确认新断言失败。
- [ ] 实现 `constrainCropFrame`，在保持最小边长的前提下钳制位置和尺寸。
- [ ] 重跑裁剪领域测试确认通过。

### Task 3: 接入 Fabric 裁剪框交互与视觉

**Files:**
- Modify: `src/components/editor/canvas-editor.tsx`
- Modify: `src/app/globals.css`
- Test: `src/components/editor/__tests__/canvas-editor-background.test.ts`

- [ ] 写出高对比裁剪框、自由比例控制点与事件约束的失败断言。
- [ ] 运行相关测试，确认断言失败。
- [ ] 在 Fabric 的移动、缩放事件中调用领域钳制函数；启用八个控制点、禁止旋转，增强边框可见度。
- [ ] 运行相关测试确认通过。

### Task 4: 验收与提交

**Files:**
- Verify: `src/app/globals.css`
- Verify: `src/components/editor/editor-shell.tsx`
- Verify: `src/components/editor/canvas-editor.tsx`
- Verify: `src/lib/editor/crop.ts`

- [ ] 在桌面与窄屏检查页脚、空状态和裁剪框。
- [ ] 运行 `npm test -- --run`、`npm run build` 和 `git diff --check`。
- [ ] 提交已验证的改动。
