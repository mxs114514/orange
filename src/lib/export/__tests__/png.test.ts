import { describe, expect, it, vi } from "vitest";
import * as png from "../png";

const { createOriginalSizePngBlob, downloadPngBlob, isMobileSaveBrowser } = png;

describe("PNG export", () => {
  it("使用 Fabric 的 Blob 导出，并以预览缩放的倒数恢复原图尺寸", async () => {
    const blob = new Blob(["output"], { type: "image/png" });
    const toBlob = vi.fn(async () => blob);

    await expect(createOriginalSizePngBlob({ toBlob, getZoom: () => 0.25 })).resolves.toBe(blob);

    expect(toBlob).toHaveBeenCalledWith({ format: "png", multiplier: 4 });
  });

  it("移动端进入保存引导，桌面端仍使用自动下载", () => {
    expect(isMobileSaveBrowser("Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36")).toBe(true);
    expect(isMobileSaveBrowser("Mozilla/5.0 (Windows NT 10.0; Win64; x64)")).toBe(false);
  });

  it("将 PNG Blob 转为可供移动端长按保存的 data URL", async () => {
    const blob = new Blob(["output"], { type: "image/png" });
    const reader = {
      result: "data:image/png;base64,b3V0cHV0",
      error: null,
      onload: null as (() => void) | null,
      onerror: null as (() => void) | null,
      readAsDataURL: vi.fn(function (this: { onload: (() => void) | null }) {
        this.onload?.();
      })
    };
    vi.stubGlobal("FileReader", vi.fn(() => reader));
    const createPngDataUrl = (png as typeof png & { createPngDataUrl: (image: Blob) => Promise<string> }).createPngDataUrl;

    await expect(createPngDataUrl(blob)).resolves.toBe("data:image/png;base64,b3V0cHV0");

    expect(reader.readAsDataURL).toHaveBeenCalledWith(blob);
    vi.unstubAllGlobals();
  });

  it("桌面端通过临时 Blob URL 下载", () => {
    vi.useFakeTimers();
    const click = vi.fn();
    const link = { href: "", download: "", click };
    const createElement = vi.fn(() => link);
    const appendChild = vi.fn();
    const removeChild = vi.fn();
    vi.stubGlobal("document", { createElement, body: { appendChild, removeChild } });
    vi.stubGlobal("URL", { createObjectURL: vi.fn(() => "blob:output"), revokeObjectURL: vi.fn() });

    downloadPngBlob(new Blob(["output"], { type: "image/png" }), "图片贴图作品.png");

    expect(createElement).toHaveBeenCalledWith("a");
    expect(link.href).toBe("blob:output");
    expect(appendChild).toHaveBeenCalledWith(link);
    expect(click).toHaveBeenCalledOnce();
    expect(removeChild).toHaveBeenCalledWith(link);
    expect(URL.revokeObjectURL).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1000);
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:output");
    expect(appendChild.mock.invocationCallOrder[0]).toBeLessThan(click.mock.invocationCallOrder[0]);
    expect(click.mock.invocationCallOrder[0]).toBeLessThan(removeChild.mock.invocationCallOrder[0]);
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });
});
