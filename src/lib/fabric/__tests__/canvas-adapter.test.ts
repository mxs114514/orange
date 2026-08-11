import { describe, expect, it, vi } from "vitest";
import type { FabricLayer } from "../layer-factory";
import { fitFabricCanvas, restoreFabricSelection, syncFabricCanvas } from "../canvas-adapter";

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

function createImageLayer(id: string, source: string, patch: Partial<import("@/types/editor").EditorLayer> = {}) {
  return {
    id,
    name: id,
    type: "image" as const,
    source,
    assetKind: "sticker" as const,
    x: 200,
    y: 100,
    scaleX: 1,
    scaleY: 1,
    rotation: 0,
    opacity: 1,
    visible: true,
    locked: true,
    ...patch,
  };
}

function createFabricModule(object: FabricLayer) {
  return {
    FabricImage: { fromURL: vi.fn().mockResolvedValue(object) },
  } as unknown as import("../layer-factory").FabricModule;
}

describe("增量画布同步", () => {
  it("更新已有图层时复用当前对象而不清空画布", async () => {
    const existing = {
      layerId: "sticker-1",
      layerSource: "/assets/old.png",
      set: vi.fn(),
      setCoords: vi.fn(),
      controls: {},
    } as unknown as FabricLayer;
    const canvas = {
      getObjects: () => [existing],
      clear: vi.fn(),
      add: vi.fn(),
      remove: vi.fn(),
      moveObjectTo: vi.fn(),
      setActiveObject: vi.fn(),
      setDimensions: vi.fn(),
      setViewportTransform: vi.fn(),
      getElement: () => ({ closest: () => ({ clientWidth: 1000 }) }),
      requestRenderAll: vi.fn(),
      on: vi.fn(),
    } as unknown as import("fabric").Canvas;
    vi.stubGlobal("window", { getComputedStyle: () => ({ getPropertyValue: () => "640px" }) });

    await syncFabricCanvas(
      canvas,
      createFabricModule(existing),
      { width: 400, height: 200, previewBackground: "transparent", layers: [createImageLayer("sticker-1", "/assets/old.png", { x: 320 })] },
    );

    expect(canvas.clear).not.toHaveBeenCalled();
    expect(canvas.add).not.toHaveBeenCalled();
    expect(existing.set).toHaveBeenCalledWith(expect.objectContaining({ left: 320 }));
    vi.unstubAllGlobals();
  });

  it("等待替换背景图加载完成后才移除旧画面", async () => {
    let resolveImage: ((object: FabricLayer) => void) | undefined;
    const oldBackground = { layerId: "background-old", layerSource: "blob:old", controls: {} } as FabricLayer;
    const newBackground = { controls: {}, set: vi.fn(), setCoords: vi.fn() } as unknown as FabricLayer;
    const canvas = {
      getObjects: () => [oldBackground],
      clear: vi.fn(),
      add: vi.fn(),
      remove: vi.fn(),
      moveObjectTo: vi.fn(),
      setActiveObject: vi.fn(),
      setDimensions: vi.fn(),
      setViewportTransform: vi.fn(),
      getElement: () => ({ closest: () => ({ clientWidth: 1000 }) }),
      requestRenderAll: vi.fn(),
      on: vi.fn(),
    } as unknown as import("fabric").Canvas;
    vi.stubGlobal("window", { getComputedStyle: () => ({ getPropertyValue: () => "640px" }) });
    const fabric = {
      FabricImage: {
        fromURL: vi.fn().mockImplementation(
          () => new Promise<FabricLayer>((resolve) => { resolveImage = resolve; }),
        ),
      },
    } as unknown as import("../layer-factory").FabricModule;

    const syncing = syncFabricCanvas(
      canvas,
      fabric,
      { width: 400, height: 200, previewBackground: "transparent", layers: [createImageLayer("background-new", "blob:new", { assetKind: "upload" })] },
    );

    expect(canvas.clear).not.toHaveBeenCalled();
    expect(canvas.remove).not.toHaveBeenCalled();
    resolveImage?.(newBackground);
    await syncing;
    expect(canvas.remove).toHaveBeenCalledWith(oldBackground);
    expect(canvas.add).toHaveBeenCalledWith(newBackground);
    vi.unstubAllGlobals();
  });

  it("丢弃已过期的异步同步结果", async () => {
    const newBackground = { controls: {}, set: vi.fn(), setCoords: vi.fn() } as unknown as FabricLayer;
    const canvas = {
      getObjects: () => [],
      clear: vi.fn(),
      add: vi.fn(),
      remove: vi.fn(),
      moveObjectTo: vi.fn(),
      setActiveObject: vi.fn(),
      setDimensions: vi.fn(),
      setViewportTransform: vi.fn(),
      getElement: () => ({ closest: () => ({ clientWidth: 1000 }) }),
      requestRenderAll: vi.fn(),
      on: vi.fn(),
    } as unknown as import("fabric").Canvas;
    vi.stubGlobal("window", { getComputedStyle: () => ({ getPropertyValue: () => "640px" }) });

    const applied = await syncFabricCanvas(
      canvas,
      createFabricModule(newBackground),
      { width: 400, height: 200, previewBackground: "transparent", layers: [createImageLayer("background-new", "blob:new")] },
      null,
      undefined,
      1,
      () => false,
    );

    expect(applied).toBe(false);
    expect(canvas.clear).not.toHaveBeenCalled();
    expect(canvas.add).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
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

  it("同步空文档时保留既有的纯白画布背景", async () => {
    const stage = { clientWidth: 1000 } as HTMLElement;
    const canvasState = {
      backgroundColor: "#fff",
      getElement: () => ({ closest: () => stage }),
      getObjects: () => [],
      setDimensions: vi.fn(),
      add: vi.fn(),
      remove: vi.fn(),
      moveObjectTo: vi.fn(),
      setActiveObject: vi.fn(),
      setViewportTransform: vi.fn(),
      requestRenderAll: vi.fn(),
      on: vi.fn(),
    };
    const canvas = canvasState as unknown as import("fabric").Canvas;
    vi.stubGlobal("window", { getComputedStyle: () => ({ getPropertyValue: () => "640px" }) });

    await syncFabricCanvas(
      canvas,
      {} as import("../layer-factory").FabricModule,
      { width: 400, height: 200, previewBackground: "transparent", layers: [] },
    );

    expect(canvasState.backgroundColor).toBe("#fff");
    vi.unstubAllGlobals();
  });
});
