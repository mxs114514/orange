import { describe, expect, it, vi } from "vitest";
import type { FabricLayer } from "../layer-factory";
import { fitFabricCanvas, restoreFabricSelection } from "../canvas-adapter";

describe("画布选中状态", () => {
  it("rebuilds the canvas with the previously selected layer active", () => {
    const textLayer = { layerId: "text-1" } as FabricLayer;
    const canvas = { setActiveObject: vi.fn() } as unknown as import("fabric").Canvas;

    restoreFabricSelection(canvas, [
      { layerId: "decorations-1" } as FabricLayer,
      textLayer
    ], "text-1");

    expect(canvas.setActiveObject).toHaveBeenCalledWith(textLayer);
  });
});

describe("画布预览缩放", () => {
  it("uses one Fabric zoom instead of CSS-only scaling", () => {
    const stage = { clientWidth: 1000 } as HTMLElement;
    const canvas = {
      getElement: () => ({ closest: () => stage }),
      setDimensions: vi.fn(),
      setViewportTransform: vi.fn(),
      requestRenderAll: vi.fn()
    } as unknown as import("fabric").Canvas;
    vi.stubGlobal("window", { getComputedStyle: () => ({ getPropertyValue: () => "640px" }) });

    fitFabricCanvas(canvas, { width: 4000, height: 2000, previewBackground: "transparent", layers: [] });

    expect(canvas.setDimensions).toHaveBeenCalledWith({ width: 952, height: 476 });
    expect(canvas.setViewportTransform).toHaveBeenCalledWith([0.238, 0, 0, 0.238, 0, 0]);
    vi.unstubAllGlobals();
  });

  it("multiplies the preview-only button zoom with automatic fit", () => {
    const stage = { clientWidth: 1000 } as HTMLElement;
    const canvas = {
      getElement: () => ({ closest: () => stage }),
      setDimensions: vi.fn(),
      setViewportTransform: vi.fn(),
      requestRenderAll: vi.fn()
    } as unknown as import("fabric").Canvas;
    vi.stubGlobal("window", { getComputedStyle: () => ({ getPropertyValue: () => "640px" }) });

    fitFabricCanvas(canvas, { width: 4000, height: 2000, previewBackground: "transparent", layers: [] }, 1.05);

    expect(canvas.setDimensions).toHaveBeenCalledWith({ width: 999.6, height: 499.8 });
    expect(canvas.setViewportTransform).toHaveBeenCalledWith([0.2499, 0, 0, 0.2499, 0, 0]);
    vi.unstubAllGlobals();
  });
});
