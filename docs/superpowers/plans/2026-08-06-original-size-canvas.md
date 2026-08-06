# 原图尺寸画布实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**目标：** 以用户背景图的原始像素尺寸作为可编辑画布和 PNG 导出尺寸，并只在屏幕预览时自适应缩小。

**架构：** Zustand 在背景图替换时更新文档宽高并清空旧图层；Fabric 保持原始内部尺寸，通过独立缩放计算限制 CSS 预览宽高。图片尺寸解码由客户端上传入口完成，导出固定为原始画布尺寸的无损 PNG。

**技术栈：** Next.js 16、React 19、TypeScript、Zustand 5、Fabric.js 6、Vitest 3。

---

## 文件职责

- `src/lib/editor/canvas-size.ts`：计算预览缩放与最大显示尺寸。
- `src/lib/editor/__tests__/canvas-size.test.ts`：验证宽高和不同端的预览缩放。
- `src/lib/editor/image-layer.ts`：构建铺满原始画布的背景图图层。
- `src/lib/editor/__tests__/image-layer.test.ts`：验证背景图与贴图的不同初始变换。
- `src/store/editor-store.ts`：背景图替换时更新文档尺寸并清空旧图层。
- `src/store/__tests__/editor-store.test.ts`：验证替换后的尺寸、图层和选择状态。
- `src/components/editor/canvas-editor.tsx`：解码上传背景图尺寸，并将它传入状态。
- `src/lib/fabric/canvas-adapter.ts`：应用宽度、高度双约束的预览缩放。
- `src/components/editor/export-panel.tsx`：只保留原图大小导出按钮。
- `src/lib/export/png.ts`：导出 API 固定支持原始尺寸。
- `src/app/globals.css`：应用桌面与移动端预览高度变量。

### Task 1：预览缩放与图层初始尺寸

**文件：**

- 创建：`src/lib/editor/canvas-size.ts`
- 创建：`src/lib/editor/__tests__/canvas-size.test.ts`
- 修改：`src/lib/editor/image-layer.ts`
- 修改：`src/lib/editor/__tests__/image-layer.test.ts`

- [x] **步骤 1：编写失败测试**

```ts
expect(getCanvasPreviewZoom({ width: 1200, height: 400, availableWidth: 900, maxHeight: 640 })).toBe(0.75);
expect(getCanvasPreviewZoom({ width: 600, height: 500, availableWidth: 900, maxHeight: 640 })).toBe(1);
expect(createBaseImageLayer({ width: 3024, height: 4032, source, name })).toMatchObject({
  x: 1512, y: 2016, scaleX: 1, scaleY: 1
});
```

- [x] **步骤 2：运行测试并确认失败**

运行：`npm test -- src/lib/editor/__tests__/canvas-size.test.ts src/lib/editor/__tests__/image-layer.test.ts`

预期：失败，因为尺寸工具与背景图工厂尚未实现。

- [x] **步骤 3：实现最小工具函数**

实现 `getCanvasPreviewZoom`，使用宽度、高度和 `1` 三者的最小值。新增背景图工厂，以原始尺寸中心、1 倍缩放创建背景图；保留贴图工厂的中心 0.65 倍语义。

- [x] **步骤 4：运行目标测试并确认通过**

运行：`npm test -- src/lib/editor/__tests__/canvas-size.test.ts src/lib/editor/__tests__/image-layer.test.ts`

预期：通过。

### Task 2：原图尺寸背景图替换状态

**文件：**

- 修改：`src/store/editor-store.ts`
- 修改：`src/store/__tests__/editor-store.test.ts`

- [x] **步骤 1：编写失败测试**

```ts
useEditorStore.getState().addLayer(sticker);
useEditorStore.getState().setBaseImage(baseImage, { width: 3024, height: 4032 });
expect(useEditorStore.getState().document).toMatchObject({ width: 3024, height: 4032, layers: [baseImage] });
```

- [x] **步骤 2：运行测试并确认失败**

运行：`npm test -- src/store/__tests__/editor-store.test.ts`

预期：失败，因为当前替换保留贴图且不接受尺寸。

- [x] **步骤 3：实现状态不变量**

将 `setBaseImage` 扩展为接收尺寸，替换时把文档的 `width`、`height` 与 `layers` 一并更新；`layers` 只能为新背景图。保持撤销、重做及选中态协调。

- [x] **步骤 4：运行目标测试并确认通过**

运行：`npm test -- src/store/__tests__/editor-store.test.ts`

预期：通过。

### Task 3：上传解码、Fabric 预览和单一导出

**文件：**

- 修改：`src/components/editor/canvas-editor.tsx`
- 修改：`src/lib/fabric/canvas-adapter.ts`
- 修改：`src/components/editor/export-panel.tsx`
- 修改：`src/lib/export/png.ts`
- 修改：`src/app/globals.css`

- [x] **步骤 1：读取背景图自然尺寸**

在创建对象 URL 后使用浏览器 `Image` 解码它的 `naturalWidth` 与 `naturalHeight`；失败时释放新 URL、提示用户并不修改状态。成功时用背景图工厂和尺寸调用 `setBaseImage`。

- [x] **步骤 2：接入预览缩放**

在 `fitFabricCanvas` 读取 CSS 自定义属性中的桌面或移动端最大高度，计算宽高双限制缩放，并只更新 CSS 尺寸与 viewport transform。CSS 定义桌面 `640px`、移动 `360px`。

- [x] **步骤 3：收敛导出控件**

将导出函数改为原图大小导出，固定 `multiplier: 1`；导出面板只渲染一个带下载图标的“导出原图大小 PNG”按钮和当前文档像素尺寸。

- [x] **步骤 4：运行类型与所有单元测试**

运行：`npx tsc --noEmit; npm test`

预期：无 TypeScript 错误，所有测试通过。

### Task 4：浏览器与生产验证

**文件：** 无代码修改。

- [x] **步骤 1：运行静态与生产检查**

运行：`npm run lint; npm run build`

预期：无错误，记录已存在警告。

- [x] **步骤 2：浏览器验证**

验证横图、竖图和小图：图层只保留新背景图；画布显示比例正确且不超出端内最大高度；添加贴图后替换背景图会清空图层；导出面板仅显示原图大小导出按钮与匹配原图的尺寸。
