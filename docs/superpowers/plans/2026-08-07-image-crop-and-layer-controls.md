# 图片裁剪与贴图控件实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 提供非破坏式画布裁剪、背景预览操作及贴图旋转/左右镜像控件，同时保持原图无损和撤销可恢复。

**Architecture:** 作品文档保存背景裁剪区域与贴图变换；纯函数负责将裁剪框应用到文档。Fabric 仅将文档映射为背景裁剪对象、贴图对象和临时裁剪叠层。预览倍率与滚动平移是不可导出的界面状态，背景手势只操作该状态。

**Tech Stack:** Next.js 16 App Router、React 19、TypeScript、Zustand 5、Fabric.js 6、Vitest 3、Tailwind CSS 4。

---

> 工作区已有未提交的画布增量同步改动。实施时必须在其基础上增量修改，不得重置、覆盖或将其作为本功能提交的一部分。

### Task 1: 建立可裁剪的图层领域模型

**Files:**
- Modify: `src/types/editor.ts`
- Modify: `src/lib/editor/image-layer.ts`
- Create: `src/lib/editor/crop.ts`
- Test: `src/lib/editor/__tests__/image-layer.test.ts`
- Create: `src/lib/editor/__tests__/crop.test.ts`

- [ ] **Step 1: 写出背景裁剪与贴图镜像的失败测试**

  覆盖：新背景图初始化 `cropX: 0`、`cropY: 0`、`cropWidth/Height` 为原始尺寸；新贴图初始化 `flipX: false`；对 `1600×1000` 文档应用 `{ left: 200, top: 100, width: 1000, height: 700 }` 后背景裁剪区域为 `(200,100,1000,700)`、贴图 `(600,400)` 变为 `(400,300)`，框外贴图仍在数组中。

- [ ] **Step 2: 运行测试，确认失败**

  Run: `npm test -- src/lib/editor/__tests__/image-layer.test.ts src/lib/editor/__tests__/crop.test.ts`

  Expected: FAIL，缺少裁剪字段、镜像字段或 `applyCanvasCrop`。

- [ ] **Step 3: 实现联合类型与纯裁剪函数**

  将 `EditorLayer` 改为 `BaseImageLayer | StickerImageLayer`：背景图具有必填 `cropX`、`cropY`、`cropWidth`、`cropHeight`，贴图具有必填 `flipX`。在 `crop.ts` 导出 `applyCanvasCrop(document, frame)`：校验框在文档内且最小边长 64，按规格累加背景裁剪原点、更新文档尺寸、仅平移贴图坐标，保留全部图层与原始 `source`。

- [ ] **Step 4: 运行测试，确认通过**

  Run: `npm test -- src/lib/editor/__tests__/image-layer.test.ts src/lib/editor/__tests__/crop.test.ts`

  Expected: PASS。

- [ ] **Step 5: 提交领域模型变更**

  Run: `git add src/types/editor.ts src/lib/editor/image-layer.ts src/lib/editor/crop.ts src/lib/editor/__tests__/image-layer.test.ts src/lib/editor/__tests__/crop.test.ts && git commit -m "feat: add non-destructive image crop model"`

### Task 2: 接入状态仓库与撤销语义

**Files:**
- Modify: `src/store/editor-store.ts`
- Test: `src/store/__tests__/editor-store.test.ts`

- [ ] **Step 1: 写出状态仓库失败测试**

  测试 `cropCanvas(frame)` 只新增一条文档历史、裁剪后框外贴图仍保留、`undo()` 恢复旧尺寸/裁剪区域/坐标；测试 `setPreviewZoom()` 不再写入撤销栈；测试 `setCropping(true/false)` 只改变界面状态、不产生历史记录。

- [ ] **Step 2: 运行测试，确认失败**

  Run: `npm test -- src/store/__tests__/editor-store.test.ts`

  Expected: FAIL，仓库尚未提供裁剪动作，或预览缩放仍进入历史。

- [ ] **Step 3: 最小化实现仓库动作**

  通过 `applyCanvasCrop` 实现 `cropCanvas`，只在确认时调用 `setDocument`；令 `setPreviewZoom` 仅更新界面状态。新增同样不进入历史的 `isCropping` 与 `setCropping`，供画布、素材库和导出面板共享。新背景替换时保留现有的 `previewZoom: 1` 重置行为；不把滚动平移写入 Zustand。

- [ ] **Step 4: 运行测试，确认通过**

  Run: `npm test -- src/store/__tests__/editor-store.test.ts`

  Expected: PASS。

- [ ] **Step 5: 提交仓库变更**

  Run: `git add src/store/editor-store.ts src/store/__tests__/editor-store.test.ts && git commit -m "feat: make canvas crop undoable"`

### Task 3: 映射背景裁剪与贴图控件到 Fabric

**Files:**
- Modify: `src/lib/fabric/layer-factory.ts`
- Modify: `src/lib/fabric/layer-controls.ts`
- Test: `src/lib/fabric/__tests__/layer-factory.test.ts`
- Test: `src/lib/fabric/__tests__/layer-controls.test.ts`

- [ ] **Step 1: 写出 Fabric 映射失败测试**

  断言背景对象获得 `cropX`、`cropY`、`width`、`height` 并固定在裁剪尺寸中心，保持 `selectable: true` 与 `evented: true` 以接收预览手势，只提供一个右下角的预览缩放控件；断言贴图对象应用 `flipX`；断言控件返回 `rotate`（左上）、`delete`（右上）、`flip`（左下）、`scale`（右下），并分别检查位置与触发的镜像回调。

- [ ] **Step 2: 运行测试，确认失败**

  Run: `npm test -- src/lib/fabric/__tests__/layer-factory.test.ts src/lib/fabric/__tests__/layer-controls.test.ts`

  Expected: FAIL，缺少裁剪属性或新增控件。

- [ ] **Step 3: 实现 Fabric 映射与直观图标**

  在工厂按联合类型分支设置背景裁剪属性与固定选择行为：背景保持可选中、可接收事件，但只提供一个复用缩放图标的右下角预览缩放控件，其处理器只回调预览倍率而不改变背景对象；将贴图 `flipX` 写入对象。扩展 `createLayerControls` 以接受镜像回调，使用 Fabric 的中心旋转处理器实现左上拖拽旋转，使用白底深蓝描边圆形按钮绘制清晰的圆弧箭头和左右镜像轴线图标，左下点击切换 `flipX`；保留右侧删除与等比缩放。

- [ ] **Step 4: 运行测试，确认通过**

  Run: `npm test -- src/lib/fabric/__tests__/layer-factory.test.ts src/lib/fabric/__tests__/layer-controls.test.ts`

  Expected: PASS。

- [ ] **Step 5: 提交 Fabric 图层变更**

  Run: `git add src/lib/fabric/layer-factory.ts src/lib/fabric/layer-controls.ts src/lib/fabric/__tests__/layer-factory.test.ts src/lib/fabric/__tests__/layer-controls.test.ts && git commit -m "feat: add sticker rotation and flip controls"`

### Task 4: 创建临时裁剪叠层

**Files:**
- Create: `src/lib/fabric/crop-overlay.ts`
- Create: `src/lib/fabric/__tests__/crop-overlay.test.ts`
- Modify: `src/lib/fabric/canvas-adapter.ts`
- Test: `src/lib/fabric/__tests__/canvas-adapter.test.ts`

- [ ] **Step 1: 写出临时叠层失败测试**

  断言叠层初始覆盖文档边界、最小尺寸为 64、不可旋转、能读取并向下取整边界；断言叠层对象没有 `layerId`，且同步文档时不会被当作业务图层删除或导出。

- [ ] **Step 2: 运行测试，确认失败**

  Run: `npm test -- src/lib/fabric/__tests__/crop-overlay.test.ts src/lib/fabric/__tests__/canvas-adapter.test.ts`

  Expected: FAIL，缺少叠层创建与清理接口。

- [ ] **Step 3: 实现叠层与适配器保护**

  用临时 Fabric `Rect` 及四块半透明遮罩创建可移动、可四边/四角缩放的裁剪框；约束范围在文档内、最小尺寸 64，禁用旋转。通过框的 `moving`、`scaling`、`modified` 事件实时重算四块遮罩的位置和尺寸。导出 `createCropOverlay`、`readCropFrame`、`removeCropOverlay`。在适配器中仅按有 `layerId` 的对象进行图层排序与同步，且提供裁剪模式清理入口，避免临时对象进入领域同步。

- [ ] **Step 4: 运行测试，确认通过**

  Run: `npm test -- src/lib/fabric/__tests__/crop-overlay.test.ts src/lib/fabric/__tests__/canvas-adapter.test.ts`

  Expected: PASS。

- [ ] **Step 5: 提交裁剪叠层变更**

  Run: `git add src/lib/fabric/crop-overlay.ts src/lib/fabric/__tests__/crop-overlay.test.ts src/lib/fabric/canvas-adapter.ts src/lib/fabric/__tests__/canvas-adapter.test.ts && git commit -m "feat: add canvas crop overlay"`

### Task 5: 接入画布交互、倍率格与预览平移

**Files:**
- Modify: `src/components/editor/canvas-editor.tsx`
- Modify: `src/components/editor/__tests__/canvas-editor-background.test.ts`
- Modify: `src/app/globals.css`

- [ ] **Step 1: 写出组件源代码失败测试**

  添加断言：画布标题含在无背景时禁用的“裁剪”入口；预览控件的 DOM 顺序为 `ZoomOut`、带 `aria-live="polite"` 的只读百分比格、`ZoomIn`；裁剪模式显示确认和取消；背景的 `object:moving`/缩放分支不会调用 `updateLayer`；替换背景后会把 `.canvas-stage.scrollLeft`、`scrollTop` 归零。

- [ ] **Step 2: 运行测试，确认失败**

  Run: `npm test -- src/components/editor/__tests__/canvas-editor-background.test.ts`

  Expected: FAIL，当前组件没有裁剪模式、倍率格或背景预览分支。

- [ ] **Step 3: 实现画布交互与样式**

  读取共享的 `isCropping` 并保存叠层引用：进入模式时设置 `setCropping(true)`、清除普通选中、将所有业务图层设为 `selectable: false` 与 `evented: false` 后创建叠层；取消、确认或卸载时移除叠层、设置 `setCropping(false)` 并按文档重新应用普通图层交互。确认时读取框并调用 `cropCanvas` 后清理叠层。每次替换背景完成后，将 `.canvas-stage.scrollLeft`、`scrollTop` 重置为 `0`。将背景对象的拖动转化为 `.canvas-stage.scrollLeft/scrollTop` 的反向变化；将背景缩放动作转化为预览倍率；每次背景手势后立即将对象的 `left`、`top`、`scaleX`、`scaleY`、`angle` 重置为文档值并调用 `setCoords()`。普通贴图的 `object:modified` 同步位置、缩放、旋转和 `flipX`。在缩小镜与放大镜之间插入只读倍率格，显示整数百分比。新增裁剪标题操作、裁剪框样式和倍率格样式，保持小屏布局可用。

- [ ] **Step 4: 运行组件测试，确认通过**

  Run: `npm test -- src/components/editor/__tests__/canvas-editor-background.test.ts`

  Expected: PASS。

- [ ] **Step 5: 提交画布界面变更**

  Run: `git add src/components/editor/canvas-editor.tsx src/components/editor/__tests__/canvas-editor-background.test.ts src/app/globals.css && git commit -m "feat: add crop mode and preview zoom display"`

### Task 6: 限制裁剪模式中的旁路编辑并验证导出

**Files:**
- Modify: `src/components/editor/asset-library.tsx`
- Modify: `src/components/editor/export-panel.tsx`
- Create: `src/components/editor/__tests__/crop-mode-actions.test.ts`
- Test: `src/lib/export/__tests__/png.test.ts`

- [ ] **Step 1: 写出裁剪模式下的失败测试**

  渲染或源码级断言裁剪模式中素材添加与 PNG 导出按钮禁用；断言退出裁剪模式后恢复。确认导出仍以 Fabric 当前缩放的倒数还原到文档裁剪后的原始像素尺寸。

- [ ] **Step 2: 运行测试，确认失败**

  Run: `npm test -- src/components/editor/__tests__/crop-mode-actions.test.ts src/lib/export/__tests__/png.test.ts`

  Expected: FAIL，未暴露裁剪模式状态或导出仍可发生。

- [ ] **Step 3: 最小化实现裁剪模式界面状态**

  素材库和导出面板读取 Task 2 建立的 `isCropping` 并禁用会改变或渲染作品的入口。由画布组件在确认、取消和卸载时复位该标志。

- [ ] **Step 4: 运行相关测试，确认通过**

  Run: `npm test -- src/components/editor/__tests__/crop-mode-actions.test.ts src/lib/export/__tests__/png.test.ts`

  Expected: PASS。

- [ ] **Step 5: 提交裁剪模式保护**

  Run: `git add src/components/editor/asset-library.tsx src/components/editor/export-panel.tsx src/components/editor/__tests__/crop-mode-actions.test.ts src/lib/export/__tests__/png.test.ts && git commit -m "feat: lock edits while cropping"`

### Task 7: 完整验证与手动检查

**Files:**
- Modify: 仅修复验证暴露的本功能缺陷。

- [ ] **Step 1: 执行自动检查**

  Run: `npm test && npm run lint && npm run build`

  Expected: 全部通过。

- [ ] **Step 2: 手动检查主要流程**

  Run: `npm run dev`

  Expected: 上传背景后，确认 `100%` 位于两枚放大镜之间；背景拖动/缩放只改变预览；贴图四角操作可用；裁剪确认后视觉贴图位置不变、框外图层保留、撤销恢复；导出尺寸等于裁剪后的画布。

- [ ] **Step 3: 最终提交**

  Run: `git status --short`，仅当本功能变更尚未提交时执行 `git add <本功能文件> && git commit -m "feat: complete image crop workflow"`。
