# 暖纸张双栏编辑器实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 将图片贴图编辑器改造为保持现有功能的暖纸张双栏工作台。

**Architecture:** 由 `EditorShell` 提供页面叙事和步骤语义，`AssetLibrary` 与 `ExportPanel` 保持交互职责不变。`globals.css` 定义全部暖纸视觉令牌、双栏对齐和右栏连续面板外观；窄屏回退为单列。

**Tech Stack:** Next.js 16 App Router、React 19、TypeScript、Tailwind CSS 4、Vitest 3。

---

## 文件结构

- 修改：`src/components/editor/editor-shell.tsx` — 顶栏信任提示、引言和步骤标题。
- 修改：`src/components/editor/canvas-editor.tsx` — 画布卡标题、步骤标识和上传说明的语义承载点。
- 修改：`src/components/editor/asset-library.tsx` — 素材区的步骤语义与辅助说明。
- 修改：`src/components/editor/export-panel.tsx` — 作品操作分区标题。
- 修改：`src/app/globals.css` — 视觉令牌、双栏工作区、连续右栏和响应式规则。
- 修改：`src/components/editor/__tests__/editor-shell-header.test.ts` — 断言新页面语义。
- 修改：`src/app/__tests__/export-panel-styles.test.ts` — 断言暖纸令牌和连续右栏。

### Task 1：页面语义与视觉契约

**Files:**

- Modify: `src/components/editor/__tests__/editor-shell-header.test.ts`
- Modify: `src/app/__tests__/export-panel-styles.test.ts`

- [ ] **Step 1：先写失败的静态测试**

断言 `EditorShell` 包含本地处理提示、品牌引言和 `01` 背景图步骤；断言样式包含暖纸背景方格、312px 右栏和连续右栏分割线。

- [ ] **Step 2：运行目标测试，确认测试因新语义与选择器缺失而失败**

Run: `npm test -- src/components/editor/__tests__/editor-shell-header.test.ts src/app/__tests__/export-panel-styles.test.ts`

- [ ] **Step 3：提交测试红灯状态**

```bash
git add src/components/editor/__tests__/editor-shell-header.test.ts src/app/__tests__/export-panel-styles.test.ts
git commit -m "test: define warm paper editor layout"
```

### Task 2：实现暖纸双栏工作台

**Files:**

- Modify: `src/components/editor/editor-shell.tsx`
- Modify: `src/components/editor/canvas-editor.tsx`
- Modify: `src/components/editor/asset-library.tsx`
- Modify: `src/components/editor/export-panel.tsx`
- Modify: `src/app/globals.css`

- [ ] **Step 1：补充最小页面语义**

在外壳中加入品牌副标题和浏览器本地处理提示；在 `CanvasEditor` 中加入 `01` 上传背景图标题及上传说明，在素材区加入 `02` 文案；不改变事件处理、状态读取或组件层级的功能归属。

- [ ] **Step 2：替换全局视觉令牌与桌面布局**

将蓝色背景替换为暖白细方格，设定深墨、淡紫、暖黄和暖灰边框令牌；将工作区固定为主内容 `minmax(0, 1fr)` 加 312px 右栏，统一 16–18px 圆角与低饱和投影。

- [ ] **Step 3：实现连续右栏与画布工具层级**

右栏作为唯一外层卡片，素材区和导出区移除重复卡片边框，以一条内部边框分割；保留素材滚动、撤销/重做、导出和画布上传/裁剪交互。

- [ ] **Step 4：实现窄屏单列规则**

在 820px 以下改为单列、降低引言字号、保持画布优先且不产生横向滚动。

- [ ] **Step 5：运行目标测试，确认变绿**

Run: `npm test -- src/components/editor/__tests__/editor-shell-header.test.ts src/app/__tests__/export-panel-styles.test.ts`

- [ ] **Step 6：提交实现**

```bash
git add src/app/globals.css src/components/editor/editor-shell.tsx src/components/editor/canvas-editor.tsx src/components/editor/asset-library.tsx src/components/editor/export-panel.tsx
git commit -m "feat: add warm paper editor workspace"
```

### Task 3：验证与视觉检查

**Files:**

- Verify: `src/app/globals.css`
- Verify: `src/components/editor/editor-shell.tsx`

- [ ] **Step 1：运行完整测试集**

Run: `npm test -- --run`
Expected: 仅保留已知的移动端保存提示文案失败，其他用例通过。

- [ ] **Step 2：构建静态导出**

Run: `npm run build`
Expected: 构建成功。

- [ ] **Step 3：在 1440px 与 390px 视口检查页面**

运行 `npm run dev`，在浏览器分别设置 1440×900 与 390×844 视口；确认桌面端左右卡顶线、右栏连续外观、黄色导出主操作，以及窄屏单列和无横向溢出。

- [ ] **Step 4：提交验证后的微调（如有）**

```bash
git add <changed-files>
git commit -m "style: refine editor workspace layout"
```
