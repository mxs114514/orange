# 图层选中控件 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 为画布上选中的任意图层提供右上角删除控件与右下角等比缩放控件，同时让画布、Zustand 文档和左侧图层列表保持同步。

**Architecture:** 图层仍以 `EditorLayer` 作为唯一业务数据源；Fabric 自定义控件仅发出删除与缩放交互，状态变更统一回流到 Zustand。画布重建后按 `selectedLayerId` 恢复活动对象，因此连续拖动、缩放和删除不会丢失选中上下文。

**Tech Stack:** Next.js 16、React 19、TypeScript、Fabric.js 6、Zustand 5、Vitest 3。

---

### Task 1: 先锁定删除、最小缩放与选中恢复的状态语义

**Files:**
- Modify: `src/store/editor-store.ts`
- Modify: `src/store/__tests__/editor-store.test.ts`
- Modify: `src/lib/fabric/canvas-adapter.ts`
- Test: `src/lib/fabric/__tests__/canvas-adapter.test.ts`

- [ ] **Step 1: 写入失败测试，验证自动点缀也可删除**

  重置测试状态后调用 `removeLayer("decorations-1")`，断言文档不再包含该图层，且选择状态变为仍存在的图层 ID 或 `null`。

- [ ] **Step 2: 写入失败测试，验证重建会恢复选择**

  使用最小 Fabric 画布替身执行同步，传入 `selectedLayerId`，断言同步后调用了 `setActiveObject` 且目标对象的 `layerId` 匹配。

- [ ] **Step 3: 运行定向测试，确认其因现有保护逻辑和缺少恢复逻辑失败**

  Run: `npm test -- src/store/__tests__/editor-store.test.ts src/lib/fabric/__tests__/canvas-adapter.test.ts`

  Expected: FAIL，自动点缀仍被拒绝删除，且画布同步不接收选择 ID。

- [ ] **Step 4: 最小实现状态删除与恢复选择**

  移除 `removeLayer` 对 `autoDecoration` 的特殊拒绝；删除后选择相邻仍存在的图层。扩展 `syncFabricCanvas` 参数以接收选中 ID，在新对象加入后调用 `canvas.setActiveObject` 恢复活动对象；`CanvasEditor` 将 store 中的选中 ID 和 `removeLayer` 回调传入同步层。

- [ ] **Step 5: 运行定向测试，确认通过**

  Run: `npm test -- src/store/__tests__/editor-store.test.ts src/lib/fabric/__tests__/canvas-adapter.test.ts`

  Expected: PASS。

### Task 2: 为选中图层添加自定义 Fabric 控件

**Files:**
- Create: `src/lib/fabric/layer-controls.ts`
- Modify: `src/lib/fabric/layer-factory.ts`
- Modify: `src/lib/fabric/__tests__/layer-factory.test.ts`
- Create: `src/lib/fabric/__tests__/layer-controls.test.ts`

- [ ] **Step 1: 写入失败测试，定义图层控件配置**

  验证未锁定图层使用仅含 `delete` 与 `scale` 的控件集；删除控件位于 `(0.5, -0.5)`，缩放控件位于 `(0.5, 0.5)`，并设置最小缩放阈值。

- [ ] **Step 2: 运行定向测试，确认缺少控件工厂导致失败**

  Run: `npm test -- src/lib/fabric/__tests__/layer-controls.test.ts src/lib/fabric/__tests__/layer-factory.test.ts`

  Expected: FAIL，`layer-controls` 模块或自定义控件配置不存在。

- [ ] **Step 3: 实现 Fabric 6 控件工厂**

  在 `layer-controls.ts` 使用 `fabric.Control` 构造两个控件：

  ```ts
  delete: new fabric.Control({ x: 0.5, y: -0.5, mouseUpHandler: removeLayer })
  scale: new fabric.Control({ x: 0.5, y: 0.5, actionHandler: wrapWithFixedAnchor(scalingEqually) })
  ```

  删除控件绘制红色圆形与白色叉号，并通过回调按 `layerId` 删除状态图层；缩放控件绘制逆时针倾斜 45° 的双箭头，使用 `nwse-resize` 光标、等比缩放处理器和足够大的触控热区。两者只在 Fabric 将对象设为 active 时显示；普通拖动不依赖或不改变控件。

- [ ] **Step 4: 将控件接入图层工厂**

  为未锁定的 `FabricLayer` 设置专用控件集、`uniformScaling: true` 和 `minScaleLimit`（建议 `0.15`）。删除回调由画布适配层传入，避免渲染工厂直接依赖 Zustand。

- [ ] **Step 5: 运行定向测试，确认通过**

  Run: `npm test -- src/lib/fabric/__tests__/layer-controls.test.ts src/lib/fabric/__tests__/layer-factory.test.ts`

  Expected: PASS。

### Task 3: 让面板和画布操作统一，并完成回归验证

**Files:**
- Modify: `src/components/editor/canvas-editor.tsx`
- Modify: `src/components/editor/layer-panel.tsx`
- Modify: `src/store/__tests__/editor-store.test.ts`

- [ ] **Step 1: 写入失败测试，验证删除后的列表数据源**

  删除任意选中图层后，断言 `document.layers` 长度减少且不包含目标 ID；这正是 `LayerPanel` 的渲染数据源。

- [ ] **Step 2: 让画布删除回调调用已有 store 操作**

  `CanvasEditor` 订阅 `selectedLayerId` 与 `removeLayer`，并将它们传给 `syncFabricCanvas`。`LayerPanel` 保留当前的 store 订阅，不维护第二份列表状态；必要时修正删除按钮在自动点缀被选中时的禁用条件。

- [ ] **Step 3: 手动验证交互**

  启动 `npm run dev`，验证：未选中图层可直接拖动；选中后仅显示右上角红叉和右下角双箭头；拖拽双箭头等比缩放且不会小于最小尺寸；红叉删除后画布与左侧列表同步更新；撤销可恢复被删图层。

- [ ] **Step 4: 运行完整验证**

  Run: `npx tsc --noEmit`

  Expected: PASS。

  Run: `npm test`

  Expected: PASS。

  Run: `npm run lint`

  Expected: 0 errors；记录已有 warnings，不新增 errors。
