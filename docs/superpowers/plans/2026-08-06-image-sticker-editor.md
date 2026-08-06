# 背景图与贴图编辑器实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**目标：** 将编辑器改为单张背景图加可重复叠加贴图的本地图片合成工具。

**架构：** 继续以 `ImageLayer.assetKind` 区分唯一背景图与普通贴图；Zustand 的 `setBaseImage` 负责替换并置底背景图，普通贴图继续经 `addLayer` 添加。画布、素材库和图层面板均从同一份文档状态派生，确保交互同步。

**技术栈：** Next.js 16 App Router、React 19、TypeScript、Zustand 5、Fabric.js 6、Vitest 3、Tailwind CSS 4、FFmpeg。

---

## 文件职责

- `src/store/editor-document.ts`：构造空白初始文档。
- `src/store/editor-store.ts`：实现唯一背景图替换与置底。
- `src/store/__tests__/editor-document.test.ts`：验证空画布初始状态。
- `src/store/__tests__/editor-store.test.ts`：验证背景图替换不影响贴图。
- `src/lib/assets/catalog.ts`：定义两个预设贴图分类。
- `src/lib/assets/__tests__/catalog.test.ts`：验证标题分类的 WebP 资源路径。
- `src/components/editor/canvas-editor.tsx`：在无背景图时显示背景图上传入口。
- `src/components/editor/asset-library.tsx`：提供自定义贴图上传入口与分类切换。
- `src/components/editor/layer-panel.tsx`：显示“背景图”或“贴图”图层语义。
- `src/components/editor/editor-shell.tsx`：停止渲染文字样式面板。
- `src/app/globals.css`：补充空画布入口与分类切换样式。
- `public/assets/title/title1.webp` 至 `title5.webp`：标题素材的 WebP 格式资源。

### Task 1：空白文档与唯一背景图状态

**文件：**

- 修改：`src/store/editor-document.ts`
- 修改：`src/store/editor-store.ts`
- 修改：`src/store/__tests__/editor-document.test.ts`
- 修改：`src/store/__tests__/editor-store.test.ts`

- [x] **步骤 1：编写失败测试**

```ts
it("starts with an empty document", () => {
  expect(createInitialDocument().layers).toEqual([]);
});

it("replaces only the old base image and keeps stickers above it", () => {
  useEditorStore.getState().addLayer(sticker);
  useEditorStore.getState().setBaseImage(firstBaseImage);
  useEditorStore.getState().setBaseImage(secondBaseImage);
  expect(useEditorStore.getState().document.layers).toEqual([secondBaseImage, sticker]);
  expect(useEditorStore.getState().selectedLayerId).toBe(secondBaseImage.id);
});

it("never allows a second base image through generic add or duplication", () => {
  useEditorStore.getState().addLayer(firstBaseImage);
  useEditorStore.getState().addLayer(secondBaseImage);
  expect(useEditorStore.getState().document.layers).toEqual([secondBaseImage]);
  useEditorStore.getState().duplicateSelectedLayer();
  expect(useEditorStore.getState().document.layers).toEqual([secondBaseImage]);
});
```

- [x] **步骤 2：运行测试并确认失败**

运行：`npm test -- src/store/__tests__/editor-document.test.ts src/store/__tests__/editor-store.test.ts`

预期：失败，初始图层仍存在且 `setBaseImage` 尚未定义。

- [x] **步骤 3：实现最小状态改动**

将 `createInitialDocument` 的图层改为空数组。把初始选中 ID 改为 `null`；在状态类型中声明 `setBaseImage`，实现时过滤旧 `assetKind: "upload"` 图层，再把新图层插入列表首位，记录历史并选中背景图。`addLayer` 收到背景图时必须转交 `setBaseImage`，普通贴图才追加；`duplicateLayer` 对背景图返回原文档。测试的 `beforeEach` 直接重置文档、选中 ID、撤销栈和重做栈，避免 Zustand 单例泄漏。

- [x] **步骤 4：运行目标测试并确认通过**

运行：`npm test -- src/store/__tests__/editor-document.test.ts src/store/__tests__/editor-store.test.ts`

预期：通过。

### Task 2：标题 WebP 与预设分类目录

**文件：**

- 创建：`src/lib/assets/__tests__/catalog.test.ts`
- 修改：`src/lib/assets/catalog.ts`
- 创建：`public/assets/title/title1.webp` 至 `title5.webp`

- [x] **步骤 1：转换标题资源为 WebP**

使用系统可用的 `E:\ffmpeg\ffmpeg-2025-05-15-git-12b853530a-full_build\bin\ffmpeg.exe` 将 5 个 PNG 分别转换为同目录同名的 `.webp`，保留原 PNG 文件。转换后用同目录的 `ffprobe.exe` 检查每个输出文件的 `codec_name` 为 `webp`，并确认文件大小大于零。

- [x] **步骤 2：编写失败测试**

```ts
it("provides Angelina and title sticker categories", () => {
  expect(stickerCategories.map((category) => category.name)).toEqual(["安洁莉娜", "标题"]);
  expect(stickerCategories[1].assets.map((asset) => asset.source)).toEqual([
    "/assets/title/title1.webp",
    "/assets/title/title2.webp",
    "/assets/title/title3.webp",
    "/assets/title/title4.webp",
    "/assets/title/title5.webp"
  ]);
});
```

- [x] **步骤 3：运行测试并确认失败**

运行：`npm test -- src/lib/assets/__tests__/catalog.test.ts`

预期：失败，`stickerCategories` 尚未导出。

- [x] **步骤 4：实现分类目录**

将当前平铺的 `stickerCatalog` 改为 `stickerCategories`。每个分类有稳定的 `id`、中文 `name` 和 `assets`；安洁莉娜沿用原资源，标题资源的 `source` 与 `thumbnail` 都使用转换后的 WebP。

- [x] **步骤 5：运行目标测试并确认通过**

运行：`npm test -- src/lib/assets/__tests__/catalog.test.ts`

预期：通过。

### Task 3：两种上传入口和图层标签

**文件：**

- 修改：`src/components/editor/canvas-editor.tsx`
- 修改：`src/components/editor/asset-library.tsx`
- 修改：`src/components/editor/layer-panel.tsx`
- 修改：`src/components/editor/editor-shell.tsx`
- 修改：`src/app/globals.css`

- [x] **步骤 1：实现画布背景图入口**

从状态读取 `setBaseImage`。在画布容器中始终渲染“上传/替换背景图”标签与隐藏文件输入框；验证格式和 25 MB 限制后创建 `assetKind: "upload"` 图层并调用 `setBaseImage`。入口采用不遮挡画布主操作区的浮层样式，因此已有背景图时仍可直接替换。

- [x] **步骤 2：实现素材库分类和贴图上传**

保留素材库上传控件，文案改为“上传自定义贴图”，只调用 `addLayer(..., assetKind: "sticker")`。用组件本地状态选择“安洁莉娜”或“标题”，点击预设也只添加贴图。

- [x] **步骤 3：更新图层与外壳**

图片层副标题按 `assetKind` 显示“背景图”或“贴图”，背景图的复制操作禁用。移除 `TextStylePanel` 的导入和 JSX，更新画布标题。补充类别按钮、背景图上传入口的样式；不改动既有导出和 Fabric 控件样式。

- [x] **步骤 4：运行类型与单元测试**

运行：`npx tsc --noEmit; npm test`

预期：无 TypeScript 错误，所有 Vitest 测试通过。

### Task 4：全流程验证

**文件：** 无代码修改。

- [x] **步骤 1：运行静态检查**

运行：`npm run lint; npm run build`

预期：构建成功；如有既有警告，记录但不新增错误。

- [x] **步骤 2：浏览器冒烟测试**

启动开发服务器并验证：空画布显示上传/替换背景图入口；上传背景图后入口仍可见且可直接替换；素材库两分类都可添加贴图；自定义贴图上传可重复；删除贴图和背景图后左侧图层列表及画布同步；图层副标题分别为“背景图”和“贴图”；背景图复制按钮禁用。

- [x] **步骤 3：记录验证结果**

在最终交付中列出实际运行的命令和结果，并说明对象 URL 只在当前浏览器会话有效。
