import { describe, expect, it } from "vitest";
import { estimateArtTextBounds } from "../reference-template";

// 长标题的尺寸估算不能突破参考模板所规定的画布宽度。
describe("reference lettering layout", () => {
  it("keeps a long title within the requested canvas width", () => {
    const bounds = estimateArtTextBounds("直到大地变成一颗酸橙", 1600, 743);
    expect(bounds.width).toBeLessThanOrEqual(1600 * 0.82);
    expect(bounds.height).toBeGreaterThan(0);
  });
});
