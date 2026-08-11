import { beforeEach, describe, expect, it } from "vitest";
import type { ImageLayer } from "@/types/editor";
import { createInitialDocument } from "../editor-document";
import { useEditorStore } from "../editor-store";

function createImageLayer(id: string, assetKind: ImageLayer["assetKind"]): ImageLayer {
  return {
    id,
    name: id,
    type: "image",
    source: `blob:${id}`,
    assetKind,
    x: 800,
    y: 372,
    scaleX: 1,
    scaleY: 1,
    rotation: 0,
    opacity: 1,
    visible: true,
    locked: false,
  };
}

// 图片合成状态必须保证背景图唯一、置底，并与当前选中图层保持一致。
describe("editor store", () => {
  beforeEach(() => {
    useEditorStore.setState({
      document: createInitialDocument(),
      selectedLayerId: null,
      previewZoom: 1,
      undoStack: [],
      redoStack: [],
    });
  });

  it("以默认提示插画的尺寸初始化空画布", () => {
    expect(createInitialDocument()).toMatchObject({ width: 1024, height: 1024 });
  });

  it("uses the new base-image size and clears all existing stickers", () => {
    const sticker = createImageLayer("sticker-1", "sticker");
    const firstBaseImage = createImageLayer("base-1", "upload");
    const secondBaseImage = createImageLayer("base-2", "upload");

    useEditorStore.getState().addLayer(sticker);
    useEditorStore.getState().setBaseImage(firstBaseImage, { width: 1600, height: 900 });
    useEditorStore.getState().addLayer(sticker);
    useEditorStore.getState().setBaseImage(secondBaseImage, { width: 3024, height: 4032 });

    expect(useEditorStore.getState().document).toMatchObject({
      width: 3024,
      height: 4032,
      layers: [secondBaseImage],
    });
    expect(useEditorStore.getState().selectedLayerId).toBe(secondBaseImage.id);
  });

  it("routes generic base-image additions through replacement", () => {
    const firstBaseImage = createImageLayer("base-1", "upload");
    const secondBaseImage = createImageLayer("base-2", "upload");

    useEditorStore.getState().addLayer(firstBaseImage);
    useEditorStore.getState().addLayer(secondBaseImage);
    expect(useEditorStore.getState().document.layers).toEqual([secondBaseImage]);
  });

  it("persists image-layer transform updates", () => {
    const sticker = createImageLayer("sticker-1", "sticker");
    useEditorStore.getState().addLayer(sticker);

    useEditorStore.getState().updateLayer(sticker.id, {
      x: 512,
      y: 256,
      scaleX: 1.4,
      scaleY: 0.8,
      rotation: 18,
    });

    expect(useEditorStore.getState().document.layers[0]).toMatchObject({
      id: sticker.id,
      x: 512,
      y: 256,
      scaleX: 1.4,
      scaleY: 0.8,
      rotation: 18,
    });
  });

  it("selects a remaining layer after undoing a base-image replacement", () => {
    const firstBaseImage = createImageLayer("base-1", "upload");
    const secondBaseImage = createImageLayer("base-2", "upload");

    useEditorStore.getState().setBaseImage(firstBaseImage);
    useEditorStore.getState().setBaseImage(secondBaseImage);
    useEditorStore.getState().undo();

    expect(useEditorStore.getState().document.layers).toEqual([firstBaseImage]);
    expect(useEditorStore.getState().selectedLayerId).toBe(firstBaseImage.id);
  });

  it("不会将预览倍率变更写入撤销与重做历史", () => {
    useEditorStore.getState().setPreviewZoom(1.05);

    expect(useEditorStore.getState().previewZoom).toBe(1.05);
    expect(useEditorStore.getState().undoStack).toHaveLength(0);
    useEditorStore.getState().undo();
    expect(useEditorStore.getState().previewZoom).toBe(1.05);
  });

  it("将裁剪作为单次可撤销的文档变更，并保留画布外贴图", () => {
    const background = {
      ...createImageLayer("base-1", "upload"),
      cropX: 0,
      cropY: 0,
      cropWidth: 1600,
      cropHeight: 900,
    };
    const sticker = { ...createImageLayer("sticker-1", "sticker"), x: 600, y: 400, flipX: false };
    useEditorStore.getState().setBaseImage(background, { width: 1600, height: 900 });
    useEditorStore.getState().addLayer(sticker);

    useEditorStore.getState().cropCanvas({ left: 200, top: 100, width: 1000, height: 700 });

    expect(useEditorStore.getState().document).toMatchObject({ width: 1000, height: 700 });
    expect(useEditorStore.getState().document.layers).toHaveLength(2);
    expect(useEditorStore.getState().document.layers[1]).toMatchObject({ id: sticker.id, x: 400, y: 300 });
    useEditorStore.getState().undo();
    expect(useEditorStore.getState().document).toMatchObject({ width: 1600, height: 900 });
  });
});
