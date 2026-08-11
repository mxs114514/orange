import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const exportPanel = readFileSync(resolve(process.cwd(), "src/components/editor/export-panel.tsx"), "utf8");

describe("移动端图片保存引导", () => {
  it("移动端生成 Blob 后显示保存助手，桌面端维持下载", () => {
    expect(exportPanel).toContain("createOriginalSizePngBlob(canvas)");
    expect(exportPanel).toContain("createPngDataUrl(blob)");
    expect(exportPanel).toContain("isMobileSaveBrowser()");
    expect(exportPanel).toContain("downloadPngBlob(blob, exportFilename)");
    expect(exportPanel).toContain("<SaveImageDialog");
  });

  it("保存助手提供系统保存和长按原图两条路径", () => {
    const dialog = readFileSync(resolve(process.cwd(), "src/components/ui/save-image-dialog.tsx"), "utf8");

    expect(dialog).toContain("navigator.canShare");
    expect(dialog).toContain("navigator.share");
    expect(dialog).not.toContain("URL.createObjectURL");
    expect(dialog).toContain('src={image.dataUrl}');
    expect(dialog).toContain("downloadPngBlob(image.blob, filename)");
    expect(dialog).toContain("请依次尝试长按图片保存,分享,下载,如都不行只能用电脑操作喵。");
  });
});
