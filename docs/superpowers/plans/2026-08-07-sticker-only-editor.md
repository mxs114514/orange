# 仅贴图编辑器实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 将画布编辑器收敛为只支持上传图片和内置贴图的图片图层编辑器。

**Architecture:** 领域模型只保留 `ImageLayer`，状态仓库、Fabric 适配器和图层面板随之移除艺术字、自动点缀分支。图片图层仍由素材库和背景上传入口创建，并继续复用既有的变换、图层管理和 PNG 导出能力。

**Tech Stack:** Next.js 16、React 19、TypeScript、Zustand 5、Fabric.js 6、Vitest 3、ESLint 9。

---

## 文件结构

- 修改：`src/types/editor.ts`——仅定义图片图层与共享变换类型。
- 修改：`src/store/editor-document.ts`、`src/store/editor-store.ts`——保留图片文档与撤销逻辑，删除点缀/艺术字专用状态。
- 修改：`src/lib/fabric/layer-factory.ts`、`src/lib/fabric/canvas-adapter.ts`——仅从图片 URL 构建 Fabric 图层，不再计算文字保护区。
- 修改：`src/components/editor/layer-panel.tsx`——统一展示图片图层。
- 删除：`src/components/editor/text-style-panel.tsx`、`src/lib/lettering/`、`src/lib/decorations/`——删除文字与自动点缀实现及测试。
- 修改：`src/store/__tests__/editor-document.test.ts`、`src/store/__tests__/editor-store.test.ts`、`src/lib/fabric/__tests__/layer-factory.test.ts`——改为验证纯图片图层、变换更新契约。
- 保留并执行：`src/lib/export/__tests__/png.test.ts`——验证 PNG 导出仍以原图尺寸输出。
- 修改：`package.json`、`package-lock.json`——移除 `opentype.js` 与图集构建命令。
- 删除：`scripts/build-glyph-atlas.mjs`、`public/assets/font-atlas/`、`public/fonts/`——删除仅供艺术字使用的资源；当前工作目录已有对应待提交删除，保留并纳入本次提交。

### Task 1: 建立不依赖艺术字和点缀渲染器的回归测试

**Files:**
- Modify: `src/lib/fabric/__tests__/layer-factory.test.ts`
- Modify: `src/store/__tests__/editor-document.test.ts`
- Modify: `src/store/__tests__/editor-store.test.ts`

- [ ] **Step 1: 编写失败测试，要求 Fabric 图层工厂无需加载旧渲染器即可被导入**

在 `layer-factory.test.ts` 使用 `vi.doMock` 使 `@/lib/lettering/renderer` 与 `@/lib/decorations/decoration-renderer` 抛出错误，再动态导入 `../layer-factory`；断言导入成功并且图片图层属性仍可生成。

- [ ] **Step 2: 运行测试确认失败**

Run: `npm test -- src/lib/fabric/__tests__/layer-factory.test.ts`

Expected: FAIL，错误来自 `layer-factory.ts` 仍静态导入艺术字或自动点缀模块。

- [ ] **Step 3: 将文档复制测试改写为贴图复制测试**

使用 `ImageLayer` 的 `sticker` 图层替代 `ArtTextLayer`；断言副本拥有新 ID、同一图片来源并偏移坐标。

- [ ] **Step 4: 运行文档测试确认基线通过**

Run: `npm test -- src/store/__tests__/editor-document.test.ts`

Expected: PASS。

- [ ] **Step 5: 编写失败测试，验证图片图层的变换补丁会写回状态**

在 `editor-store.test.ts` 新增贴图图层，调用 `updateLayer` 写入 `x`、`y`、`scaleX`、`scaleY` 和 `rotation`，断言文档中的同一图层保留更新值。

- [ ] **Step 6: 运行新测试确认它在现有艺术字耦合状态下不能作为纯图片契约通过**

Run: `npm test -- src/store/__tests__/editor-store.test.ts`

Expected: 新断言通过，但 Task 1 的工厂导入测试仍失败；这共同固定图片编辑保留行为与待删除耦合。

### Task 2: 缩减领域模型、状态与 Fabric 渲染分支

**Files:**
- Modify: `src/types/editor.ts`
- Modify: `src/store/editor-document.ts`
- Modify: `src/store/editor-store.ts`
- Modify: `src/lib/fabric/layer-factory.ts`
- Modify: `src/lib/fabric/canvas-adapter.ts`
- Modify: `src/lib/fabric/__tests__/layer-factory.test.ts`
- Modify: `src/lib/fabric/__tests__/canvas-adapter.test.ts`
- Modify: `src/store/__tests__/editor-store.test.ts`

- [ ] **Step 1: 实现最小的图片专用类型与状态模型**

删除 `ArtTextLayer`、`AutoDecorationLayer` 与 `Rect`；令 `EditorLayer` 等同于 `ImageLayer`。删除 `shuffleDecorations`、艺术字配色同步、自动点缀的种子/密度/三色字段及其所有更新入口、自动点缀的复制例外；背景图仍不可复制。

- [ ] **Step 2: 简化 Fabric 构建与同步**

删除 `renderArtText`、`renderDecorations` 和 `textBounds` 参数。`buildFabricLayer` 直接执行 `FabricImage.fromURL(layer.source)`；`syncFabricCanvas` 直接把每个图片图层传给工厂。

- [ ] **Step 3: 运行 Task 1 的失败测试确认转绿**

Run: `npm test -- src/lib/fabric/__tests__/layer-factory.test.ts`

Expected: PASS。

- [ ] **Step 4: 运行受影响的领域测试**

Run: `npm test -- src/store/__tests__/editor-document.test.ts src/store/__tests__/editor-store.test.ts src/lib/fabric/__tests__/canvas-adapter.test.ts src/lib/fabric/__tests__/layer-factory.test.ts src/lib/export/__tests__/png.test.ts`

Expected: PASS。

- [ ] **Step 5: 提交模型与渲染改造**

```bash
git add src/types/editor.ts src/store/editor-document.ts src/store/editor-store.ts src/lib/fabric src/store/__tests__
git commit -m "refactor: 编辑器仅保留图片图层"
```

### Task 3: 清理界面与旧实现、资源和依赖

**Files:**
- Modify: `src/components/editor/layer-panel.tsx`
- Delete: `src/components/editor/text-style-panel.tsx`
- Delete: `src/lib/lettering/`
- Delete: `src/lib/decorations/`
- Delete: `scripts/build-glyph-atlas.mjs`
- Modify: `package.json`
- Modify: `package-lock.json`
- Delete: `public/assets/font-atlas/`
- Delete: `public/fonts/`

- [ ] **Step 1: 清理图层面板的旧图层展示**

删除 `Sparkles` 导入和按 `artText`、`autoDecoration` 分支显示的逻辑；每个图层使用“图”图标并通过 `getImageLayerKindLabel` 显示来源。

- [ ] **Step 2: 删除已无消费者的 UI、渲染器与测试**

删除文字样式面板、艺术字模块与测试、自动点缀模块与测试、图集构建脚本。当前 `rg` 已确认 `text-style-panel.tsx` 没有组件消费者，因此不需要修改编辑器主界面；删除后再次执行 `rg -n -i "artText|autoDecoration|lettering|glyph|opentype|text-style-panel" src scripts package.json`，结果不得包含生产代码或构建脚本引用。

- [ ] **Step 3: 删除字体和字形图集依赖**

从 `package.json` 移除 `atlas:build`、`atlas:check` 和 `opentype.js`，运行 `npm install --package-lock-only` 同步锁文件。将当前工作区中已删除的 `public/assets/font-atlas/` 与 `public/fonts/` 文件纳入提交；不恢复或重新生成任何字体资源。

- [ ] **Step 4: 运行静态检查确认没有遗漏引用**

Run: `npx tsc --noEmit && npm run lint`

Expected: 两条命令均以 0 退出；不存在旧类型、模块或 UI 的引用。

- [ ] **Step 5: 提交功能和资源清理**

```bash
git add package.json package-lock.json src/components/editor/layer-panel.tsx src/components/editor/text-style-panel.tsx src/lib/lettering src/lib/decorations scripts/build-glyph-atlas.mjs public/assets/font-atlas public/fonts
git commit -m "refactor: 移除艺术字和自动点缀"
```

### Task 4: 完整验证静态站点与贴图编辑器回归

**Files:**
- Verify only: 全项目

- [ ] **Step 1: 执行全部测试**

Run: `npm test`

Expected: 所有 Vitest 测试通过，且贴图复制、图片变换更新与原图尺寸 PNG 导出测试均通过，测试收集阶段不再加载已删除模块。

- [ ] **Step 2: 执行 lint、类型检查与生产构建**

Run: `npm run lint && npx tsc --noEmit && npm run build`

Expected: 三条命令均以 0 退出；Next 静态导出重新生成 `out/`。

- [ ] **Step 3: 检查构建产物和最终引用**

Run: `rg -n -i "font-atlas|LongCang|Kalam|opentype|artText|autoDecoration" out src package.json`

Expected: 没有匹配项。

- [ ] **Step 4: 查看最终差异并提交验证后的修正（如有）**

Run: `git diff --check && git status --short`

Expected: 不存在空白错误；仅包含本计划中的已提交变更。
