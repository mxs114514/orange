import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const exportPanel = readFileSync(resolve(process.cwd(), "src/components/editor/export-panel.tsx"), "utf8");

describe("PNG 导出提示", () => {
  it("在生成 Blob 时展示提示，并在生成完成后自动关闭", () => {
    const showDialog = exportPanel.indexOf("setIsExporting(true);");
    const createBlob = exportPanel.indexOf("await createOriginalSizePngBlob(canvas);");
    const dismissDialog = exportPanel.indexOf("setIsExporting(false);", createBlob);

    expect(exportPanel).not.toContain("requestAnimationFrame");
    expect(showDialog).toBeGreaterThan(-1);
    expect(createBlob).toBeGreaterThan(showDialog);
    expect(dismissDialog).toBeGreaterThan(createBlob);
  });

  it("使用可复用图片弹窗，并允许点击任意区域关闭", () => {
    const dialog = readFileSync(resolve(process.cwd(), "src/components/ui/image-dialog.tsx"), "utf8");

    expect(dialog).toContain('role="dialog"');
    expect(dialog).toContain("onClick={onClose}");
    expect(dialog).toContain('src="/assets/export-progress.webp"');
    expect(existsSync(resolve(process.cwd(), "public/assets/export-progress.webp"))).toBe(true);
  });
});
