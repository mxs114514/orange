import { describe, expect, it } from "vitest";
import { getNextLayerScale, getNextPreviewZoom } from "../zoom";

describe("缩放计算", () => {
  it("每次将预览比例增加或减少 5%", () => {
    expect(getNextPreviewZoom(1, 1)).toBe(1.05);
    expect(getNextPreviewZoom(1, -1)).toBe(0.95);
  });

  it("滚轮仅计算图层的等比缩放值，并限制最小尺寸", () => {
    expect(getNextLayerScale(1, -100)).toBeGreaterThan(1);
    expect(getNextLayerScale(1, 100)).toBeLessThan(1);
    expect(getNextLayerScale(0.15, 1000)).toBe(0.15);
  });
});
