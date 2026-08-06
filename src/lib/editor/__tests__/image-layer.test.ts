import { describe, expect, it } from "vitest";
import type { ImageLayer } from "@/types/editor";
import { createBaseImageLayer, createImageLayer, getImageLayerKindLabel, isBaseImage } from "../image-layer";

const baseImage: ImageLayer = {
  id: "base",
  name: "背景图",
  type: "image",
  source: "blob:base",
  assetKind: "upload",
  x: 0,
  y: 0,
  scaleX: 1,
  scaleY: 1,
  rotation: 0,
  opacity: 1,
  visible: true,
  locked: false,
  cropX: 0,
  cropY: 0,
  cropWidth: 1600,
  cropHeight: 743,
};

// 统一图片图层的业务判断，避免各个面板对背景图和贴图产生不同解释。
describe("image layer helpers", () => {
  it("identifies the unique base image and its Chinese label", () => {
    expect(isBaseImage(baseImage)).toBe(true);
    expect(getImageLayerKindLabel(baseImage)).toBe("背景图");
    expect(getImageLayerKindLabel({ ...baseImage, assetKind: "sticker", flipX: false })).toBe("贴图");
  });

  it("creates a centered editable image layer", () => {
    expect(
      createImageLayer({ source: "blob:file", name: "图片", assetKind: "sticker", width: 1600, height: 743 }),
    ).toMatchObject({
      name: "图片",
      type: "image",
      source: "blob:file",
      assetKind: "sticker",
      x: 800,
      y: 371.5,
      scaleX: 0.65,
      scaleY: 0.65,
      rotation: 0,
      opacity: 1,
      visible: true,
      locked: false,
      flipX: false,
    });
  });

  it("creates a base image that fills its original-size canvas", () => {
    expect(createBaseImageLayer({ source: "blob:photo", name: "照片", width: 3024, height: 4032 })).toMatchObject({
      name: "照片",
      type: "image",
      source: "blob:photo",
      assetKind: "upload",
      x: 1512,
      y: 2016,
      scaleX: 1,
      scaleY: 1,
      rotation: 0,
      opacity: 1,
      visible: true,
      locked: false,
      cropX: 0,
      cropY: 0,
      cropWidth: 3024,
      cropHeight: 4032,
    });
  });
});
