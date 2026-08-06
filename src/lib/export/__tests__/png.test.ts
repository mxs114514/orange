import { describe, expect, it, vi } from "vitest";
import { downloadOriginalSizePng } from "../png";

// 原图大小导出会抵消预览缩放，恢复背景图的原始像素尺寸。
describe("PNG export", () => {
  it("uses the inverse preview zoom to export at original size", () => {
    const toDataURL = vi.fn(() => "data:image/png;base64,output");
    const click = vi.fn();
    const createElement = vi.fn(() => ({ href: "", download: "", click }));
    vi.stubGlobal("document", { createElement });

    downloadOriginalSizePng({ toDataURL, getZoom: () => 0.25 }, "图片贴图作品.png");

    expect(toDataURL).toHaveBeenCalledWith({ format: "png", multiplier: 4 });
    expect(createElement).toHaveBeenCalledWith("a");
    expect(click).toHaveBeenCalledOnce();
    vi.unstubAllGlobals();
  });
});
