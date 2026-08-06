# Fabric 单次预览缩放实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax for tracking.

**目标：** 修复高分辨率背景图被双重缩小并显示在左上角的问题，同时保持原图大小 PNG 导出。

**架构：** Fabric 使用单一 viewport zoom 映射文档坐标到预览尺寸；导出根据当前 zoom 使用倒数倍率恢复原始尺寸。

**技术栈：** TypeScript、Fabric.js 6、Vitest 3。

---

### Task 1：单次缩放与原尺寸导出

**文件：**

- 修改：`src/lib/fabric/canvas-adapter.ts`
- 修改：`src/lib/fabric/__tests__/canvas-adapter.test.ts`
- 修改：`src/lib/export/png.ts`
- 修改：`src/lib/export/__tests__/png.test.ts`

- [x] **步骤 1：编写失败测试**

验证预览尺寸以 `width * zoom`、`height * zoom` 同时设置 Canvas 尺寸，并验证 `downloadOriginalSizePng` 在 `zoom: 0.25` 时以 `multiplier: 4` 导出。

- [x] **步骤 2：运行测试并确认失败**

运行：`npm test -- src/lib/fabric/__tests__/canvas-adapter.test.ts src/lib/export/__tests__/png.test.ts`

预期：失败，因为当前 Canvas 使用 `cssOnly`，导出固定为 1 倍。

- [x] **步骤 3：实现最小修复**

移除 `cssOnly`，按 zoom 设置 Canvas 尺寸与 viewport transform；导出函数读取 `getZoom()` 并使用其倒数作为倍率。

- [x] **步骤 4：运行目标测试与浏览器验证**

运行：`npm test -- src/lib/fabric/__tests__/canvas-adapter.test.ts src/lib/export/__tests__/png.test.ts`，并在浏览器上传大图，确认背景图居中显示且导出尺寸仍为原图尺寸。
