# 空编辑区提示插画 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 在没有上传背景图片时于编辑区显示用户提供的插画，并保证上传后不影响画布和导出。

**Architecture:** `CanvasEditor` 在现有 Client Component 内从编辑器文档派生“是否有上传图层”状态，并仅在空状态渲染一张绝对定位的静态图片。Fabric 保持透明背景，上传图片仍按现有图层同步逻辑绘制；空状态图片不写入 Fabric 或领域文档。

**Tech Stack:** Next.js 16 App Router、React 19、Fabric.js 6、TypeScript、CSS、Vitest 3。

---

### Task 1: 锁定空状态的回归测试

**Files:**
- Modify: `src/components/editor/__tests__/canvas-editor-background.test.ts`
- Create: `src/lib/editor/__tests__/has-uploaded-base-image.test.ts`

- [ ] **Step 1: 写入失败测试**

将原先要求 `backgroundColor: "#fff"` 的断言替换为：

```ts
const editorDocumentSource = readFileSync(resolve(process.cwd(), "src/store/editor-document.ts"), "utf8");
const pngExportSource = readFileSync(resolve(process.cwd(), "src/lib/export/png.ts"), "utf8");
const canvasAdapterSource = readFileSync(resolve(process.cwd(), "src/lib/fabric/canvas-adapter.ts"), "utf8");
const layerFactorySource = readFileSync(resolve(process.cwd(), "src/lib/fabric/layer-factory.ts"), "utf8");

expect(canvasEditor).toContain('backgroundColor: "transparent"');
expect(canvasEditor).toContain('const hasBaseImage = hasUploadedBaseImage(editorDocument.layers);');
expect(canvasEditor).toContain('src="/assets/empty-canvas-illustration.png"');
expect(canvasEditor).toContain("!hasBaseImage &&");
expect(globalStyles).toMatch(/\.canvas-empty-illustration\s*\{[^}]*pointer-events:\s*none;/);
expect(globalStyles).toMatch(/\.canvas-empty-illustration\s*\{[^}]*object-fit:\s*contain;/);
expect(globalStyles).toMatch(/\.canvas-empty-illustration\s*\{[^}]*left:\s*50%;[^}]*top:\s*50%;/);
expect(canvasEditor).not.toContain('fabric.Image.fromURL("/assets/empty-canvas-illustration.png"');
expect(editorDocumentSource).not.toContain("empty-canvas-illustration.png");
expect(pngExportSource).not.toContain("empty-canvas-illustration.png");
expect(canvasAdapterSource).not.toContain("empty-canvas-illustration.png");
expect(layerFactorySource).not.toContain("empty-canvas-illustration.png");
```

在 `has-uploaded-base-image.test.ts` 写入两个真实行为断言：空图层数组返回 `false`，包含 `assetKind: "upload"` 的图层数组返回 `true`。这使组件的 `!hasBaseImage` 条件在无上传图层时显示插画、有上传图层时隐藏插画。

- [ ] **Step 2: 运行测试，确认按预期失败**

运行：`npm test -- src/components/editor/__tests__/canvas-editor-background.test.ts src/lib/editor/__tests__/has-uploaded-base-image.test.ts`

预期：测试因仍使用白色 Fabric 背景、缺少 `hasUploadedBaseImage` 函数、尚未渲染提示图、缺少空状态 CSS 及图片资源而失败。

- [ ] **Step 3: 暂不实现其他功能**

只保留失败的断言，避免将提示图纳入 Fabric 文档或导出流程。

### Task 2: 增加静态资源与最小渲染实现

**Files:**
- Create: `public/assets/empty-canvas-illustration.png`
- Create: `src/lib/editor/has-uploaded-base-image.ts`
- Modify: `src/components/editor/canvas-editor.tsx`
- Modify: `src/app/globals.css`

- [ ] **Step 1: 复制用户提供的 PNG**

将 `C:/Users/mxs/AppData/Local/Temp/codex-clipboard-e73c248f-6e8c-49a3-834f-5b6ad2be37bf.png` 中用户提供的透明 PNG 复制为 `public/assets/empty-canvas-illustration.png`，以便 Next.js 静态导出时通过 `/assets/empty-canvas-illustration.png` 提供。

- [ ] **Step 2: 写入最小实现**

创建 `hasUploadedBaseImage` 纯函数，仅检查传入的图层是否有 `assetKind === "upload"`；在 `CanvasEditor` 中调用：

```tsx
const hasBaseImage = hasUploadedBaseImage(editorDocument.layers);
```

将 Fabric 配置中的 `backgroundColor` 改为 `"transparent"`，并在 `<canvas>` 之后、上传按钮之前条件渲染：

```tsx
{!hasBaseImage && (
  <img
    className="canvas-empty-illustration"
    src="/assets/empty-canvas-illustration.png"
    alt="暂无待处理图片，请先上传一张吧"
  />
)}
```

在 `globals.css` 增加 `.canvas-empty-illustration`：绝对定位为 `left: 50%`、`top: 50%` 且以 `transform: translate(-50%, -50%)` 居中；设置 `pointer-events: none`、`max-width: min(78%, 680px)`、`max-height: calc(var(--canvas-preview-max-height) - 40px)` 与 `object-fit: contain`，确保各尺寸下完整展示且不遮挡上传按钮。

- [ ] **Step 3: 运行相关测试，确认通过**

运行：`npm test -- src/components/editor/__tests__/canvas-editor-background.test.ts src/lib/editor/__tests__/has-uploaded-base-image.test.ts`

预期：目标测试证明纯函数在无上传图层时返回 `false`、有上传图层时返回 `true`，从而覆盖两种显示分支；插画路径不进入领域文档或 PNG 导出代码；CSS 居中、完整展示且不拦截指针。

### Task 3: 完整验证

**Files:**
- Verify: `src/components/editor/canvas-editor.tsx`
- Verify: `src/app/globals.css`
- Verify: `public/assets/empty-canvas-illustration.png`

- [ ] **Step 1: 运行完整测试与静态检查**

运行：`npm test`，随后 `npm run lint`。

预期：两条命令均以零退出码结束。

- [ ] **Step 2: 验证图片包含实际透明像素**

运行：

```powershell
@'
from PIL import Image
with Image.open("public/assets/empty-canvas-illustration.png") as image:
    alpha = image.getchannel("A")
    assert alpha.getextrema()[0] < 255
'@ | python -
```

预期：命令以零退出码结束，证明图片不只具备 Alpha 通道，还至少有一个透明像素。

- [ ] **Step 3: 运行生产构建**

运行：`npm run build`。

预期：Next.js 静态导出构建成功。

- [ ] **Step 4: 审核改动范围**

运行：`git diff --check` 与 `git status --short`，确认仅本任务的图片、实现、测试与计划文档被新增或修改，且没有暂存用户既有改动。

- [ ] **Step 5: 提交本任务改动**

```bash
git add public/assets/empty-canvas-illustration.png src/lib/editor/has-uploaded-base-image.ts src/lib/editor/__tests__/has-uploaded-base-image.test.ts src/components/editor/canvas-editor.tsx src/components/editor/__tests__/canvas-editor-background.test.ts src/app/globals.css docs/superpowers/plans/2026-08-07-empty-canvas-illustration.md
git commit -m "feat: show illustration on empty canvas"
```
