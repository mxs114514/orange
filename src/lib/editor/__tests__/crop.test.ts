import { describe, expect, it } from "vitest";
import { applyCanvasCrop, constrainCropFrame } from "../crop";
import type { EditorDocument } from "@/types/editor";

describe("非破坏式画布裁剪", () => {
  it("收缩背景可见区域并保持贴图在原背景像素的位置", () => {
    const document = {
      width: 1600,
      height: 1000,
      previewBackground: "transparent",
      layers: [
        {
          id: "background",
          name: "背景",
          type: "image",
          source: "blob:source",
          assetKind: "upload",
          x: 800,
          y: 500,
          scaleX: 1,
          scaleY: 1,
          rotation: 0,
          opacity: 1,
          visible: true,
          locked: false,
          cropX: 0,
          cropY: 0,
          cropWidth: 1600,
          cropHeight: 1000,
        },
        {
          id: "outside-sticker",
          name: "贴图",
          type: "image",
          source: "blob:sticker",
          assetKind: "sticker",
          x: 600,
          y: 400,
          scaleX: 1,
          scaleY: 1,
          rotation: 0,
          opacity: 1,
          visible: true,
          locked: false,
          flipX: false,
        },
      ],
    } satisfies EditorDocument;

    const result = applyCanvasCrop(document, { left: 200, top: 100, width: 1000, height: 700 });

    expect(result).toMatchObject({ width: 1000, height: 700 });
    expect(result.layers[0]).toMatchObject({ source: "blob:source", cropX: 200, cropY: 100, cropWidth: 1000, cropHeight: 700 });
    expect(result.layers[1]).toMatchObject({ id: "outside-sticker", x: 400, y: 300 });
  });

  it("拒绝超出画布或小于最小尺寸的裁剪框", () => {
    const document = { width: 1600, height: 1000, previewBackground: "transparent", layers: [] } satisfies EditorDocument;

    expect(() => applyCanvasCrop(document, { left: -1, top: 0, width: 200, height: 200 })).toThrow();
    expect(() => applyCanvasCrop(document, { left: 0, top: 0, width: 63, height: 200 })).toThrow();
  });

  it("将自由移动或缩放后的裁剪框限制在图片范围内", () => {
    const document = { width: 1600, height: 1000, previewBackground: "transparent", layers: [] } satisfies EditorDocument;

    expect(constrainCropFrame(document, { left: -40, top: 920, width: 300, height: 200 })).toEqual({ left: 0, top: 800, width: 300, height: 200 });
    expect(constrainCropFrame(document, { left: 1500, top: 900, width: 600, height: 300 })).toEqual({ left: 1000, top: 700, width: 600, height: 300 });
  });

  it("在边缘缩放时保留最小裁剪尺寸", () => {
    const document = { width: 1600, height: 1000, previewBackground: "transparent", layers: [] } satisfies EditorDocument;

    expect(constrainCropFrame(document, { left: 1590, top: 990, width: 10, height: 10 })).toEqual({ left: 1536, top: 936, width: 64, height: 64 });
  });
});
