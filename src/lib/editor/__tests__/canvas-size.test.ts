import { describe, expect, it } from "vitest";
import { getCanvasPreviewZoom } from "../canvas-size";

// 预览缩放只影响屏幕显示，必须同时遵守宽度、高度和不放大小图三个条件。
describe("canvas size", () => {
  it("keeps a small canvas at its original display size", () => {
    expect(getCanvasPreviewZoom({ width: 600, height: 500, availableWidth: 900, maxHeight: 640 })).toBe(1);
  });

  it("limits a wide canvas by available width", () => {
    expect(getCanvasPreviewZoom({ width: 1200, height: 400, availableWidth: 900, maxHeight: 640 })).toBe(0.75);
  });

  it("limits a tall canvas by maximum height", () => {
    expect(getCanvasPreviewZoom({ width: 900, height: 1800, availableWidth: 1200, maxHeight: 640 })).toBeCloseTo(640 / 1800);
  });
});
