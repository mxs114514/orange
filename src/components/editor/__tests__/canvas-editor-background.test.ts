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
    expect(canvasEditor).toContain('className={`canvas-stage ${hasBaseImage ? `canvas-${editorDocument.previewBackground}` : "canvas-empty-state"}`}');
    expect(globalStyles).toMatch(/\.canvas-empty-illustration\s*\{[^}]*pointer-events:\s*none;/);
    expect(globalStyles).toMatch(/\.canvas-empty-illustration\s*\{[^}]*object-fit:\s*contain;/);
    expect(globalStyles).toMatch(/\.canvas-empty-state\s*\{[\s\S]*?background:\s*transparent/);
    expect(globalStyles).toMatch(/\.canvas-empty-state \.canvas-container\s*\{[\s\S]*?visibility:\s*hidden/);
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

  it("将上传入口置于滚动画布之外并固定在右上角", () => {
    expect(canvasEditor).toMatch(/<div className="canvas-stage-shell">[\s\S]*?<div\s+ref=\{stageElement\}[\s\S]*?<\/div>\s*<label className="canvas-upload-button">/);
    expect(globalStyles).toMatch(/\.canvas-stage-shell\s*\{[\s\S]*?position:\s*relative/);
    expect(globalStyles).toMatch(/\.canvas-stage\s*\{[\s\S]*?overflow:\s*auto/);
    expect(globalStyles).toMatch(/\.canvas-upload-button\s*\{[\s\S]*?top:\s*32px[\s\S]*?right:\s*32px/);
  });

  it("为画布上传入口提供触摸按压反馈", () => {
    expect(globalStyles).toMatch(/\.canvas-upload-button\s*\{[\s\S]*?transition:\s*[\s\S]*?transform 120ms ease,[\s\S]*?box-shadow 120ms ease/);
    expect(globalStyles).toMatch(/\.canvas-upload-button:active\s*\{[\s\S]*?transform:\s*translateY\(2px\)/);
    expect(globalStyles).toMatch(/\.canvas-upload-button\s*\{[\s\S]*?touch-action:\s*manipulation/);
  });

  it("使用高可见度的自由比例裁剪框，并在移动缩放时限制到图片内", () => {
    expect(canvasEditor).toContain('import { constrainCropFrame } from "@/lib/editor/crop";');
    expect(canvasEditor).toContain('canvas.on("object:moving", constrainCropFrameToCanvas);');
    expect(canvasEditor).toContain('canvas.on("object:scaling", constrainCropFrameToCanvas);');
    expect(canvasEditor).toContain('stroke: "#ff8a3d"');
    expect(canvasEditor).toContain("strokeWidth: 4");
    expect(canvasEditor).toContain("cornerSize: 14");
    expect(canvasEditor).toContain("transparentCorners: false");
    expect(canvasEditor).toContain("frame.setControlsVisibility({");
    expect(canvasEditor).toContain("ml: true");
    expect(canvasEditor).toContain("mr: true");
    expect(canvasEditor).toContain("mt: true");
    expect(canvasEditor).toContain("mb: true");
    expect(canvasEditor).toContain("canvas.uniformScaling = false");
    expect(canvasEditor).toContain("canvas.uniformScaling = cropUniformScaling.current");
  });

  it("替换背景时退出裁剪，并拒绝无法满足最小裁剪尺寸的图片", () => {
    expect(canvasEditor).toMatch(/const onBaseImageUpload[\s\S]*?if \(cropFrame\.current\) removeCropFrame\(\);/);
    expect(canvasEditor).toContain("size.width < 64 || size.height < 64");
    expect(canvasEditor).toContain("请选择宽高不小于 64 像素的图片。");
    expect(canvasEditor).toMatch(/const confirmCrop[\s\S]*?const constrained = constrainCropFrame\(editorDocument,/);
  });

  it("将标题中的酸橙味改为橙黄渐变，并提升独立页脚的可读性", () => {
    expect(globalStyles).toMatch(/\.editor-intro h1 span\s*\{[\s\S]*?linear-gradient\(180deg, #ffe071, #ffb52e\)/);
    expect(globalStyles).not.toMatch(/\.editor-intro h1 span\s*\{[^}]*var\(--purple\)/);
    expect(globalStyles).toMatch(/\.site-disclaimer\s*\{[\s\S]*?padding:\s*24px 148px 24px 16px/);
    expect(globalStyles).toMatch(/\.site-disclaimer\s*\{[\s\S]*?font-size:\s*12px/);
  });
});
