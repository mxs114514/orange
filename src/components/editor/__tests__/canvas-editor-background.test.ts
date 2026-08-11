import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const canvasEditor = readFileSync(resolve(process.cwd(), "src/components/editor/canvas-editor.tsx"), "utf8");
const globalStyles = readFileSync(resolve(process.cwd(), "src/app/globals.css"), "utf8");

describe("编辑画布背景", () => {
  it("在没有上传背景图时显示完整的提示插画", () => {
    expect(canvasEditor).toContain('import Image from "next/image";');
    expect(canvasEditor).toContain('backgroundColor: "transparent"');
    expect(canvasEditor).toContain(
      'const hasBaseImage = editorDocument.layers.some((layer) => layer.assetKind === "upload");',
    );
    expect(canvasEditor).toContain("!hasBaseImage && (");
    expect(canvasEditor).toContain('src="/assets/empty-canvas-illustration.webp"');
    expect(canvasEditor).toContain("width={1024}");
    expect(canvasEditor).toContain("height={1024}");
    expect(globalStyles).toMatch(/\.canvas-empty-illustration\s*\{[^}]*pointer-events:\s*none;/);
    expect(globalStyles).toMatch(/\.canvas-empty-illustration\s*\{[^}]*object-fit:\s*contain;/);
    expect(globalStyles).toMatch(/\.canvas-container\s*\{[^}]*position:\s*relative;[^}]*z-index:\s*1;/);
  });

  it("为透明画布保留中性的暖白表面，而非棋盘格", () => {
    expect(globalStyles).toMatch(/\.canvas-transparent\s*\{\s*background:\s*#fffdf9;/);
    expect(globalStyles).not.toContain("linear-gradient(45deg, #c6d9e4 25%, transparent 25%)");
  });

  it("不会在每次保存文档时移除并重绑 Fabric 事件", () => {
    expect(canvasEditor).not.toContain("fabricCanvas.current.off();");
    expect(canvasEditor).toContain("syncVersion.current");
  });

  it("将裁剪操作放在放大画布预览按钮右侧", () => {
    const zoomControlsStart = canvasEditor.indexOf('aria-label="画布预览缩放"');
    const zoomInButton = canvasEditor.indexOf('aria-label="放大画布预览"', zoomControlsStart);
    const cropActions = canvasEditor.indexOf('className="canvas-crop-actions"', zoomControlsStart);

    expect(zoomControlsStart).toBeGreaterThan(-1);
    expect(zoomInButton).toBeGreaterThan(zoomControlsStart);
    expect(cropActions).toBeGreaterThan(zoomInButton);
  });

  it("不让缩放栏的固定宽度压缩裁剪按钮图标", () => {
    expect(globalStyles).toMatch(/\.canvas-crop-actions button\s*\{[^}]*\n\s*width:\s*auto;/);
  });

  it("放大上传或替换背景图入口及其文字", () => {
    expect(globalStyles).toMatch(/\.canvas-upload-button\s*\{[\s\S]*?min-height:\s*44px/);
    expect(globalStyles).toMatch(/\.canvas-upload-button\s*\{[\s\S]*?padding:\s*9px 14px/);
    expect(globalStyles).toMatch(/\.canvas-upload-button\s*\{[\s\S]*?font-size:\s*14px/);
  });
});
