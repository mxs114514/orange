import { describe, expect, it } from "vitest";
import { createInitialDocument, duplicateLayer } from "../editor-document";
import type { ImageLayer } from "@/types/editor";

// 固定初始图层组成和复制语义，避免图片合成模式意外带入非图片图层。
describe("editor document", () => {
  it("starts with an empty image-composition document", () => {
    const document = createInitialDocument();
    expect(document.layers).toEqual([]);
  });

  it("duplicates an editable layer with a new id and preserved content", () => {
    const document = createInitialDocument();
    const stickerLayer: ImageLayer = {
      id: "sticker-1", name: "橙子贴图", type: "image", source: "/assets/stickers/orange.png", assetKind: "sticker",
      x: 800, y: 372, scaleX: 1, scaleY: 1, rotation: 0, opacity: 1, visible: true, locked: false
    };
    const duplicate = duplicateLayer({ ...document, layers: [stickerLayer] }, "sticker-1");
    expect(duplicate.layers).toHaveLength(2);
    expect(duplicate.layers[1]).toMatchObject({ type: "image", source: "/assets/stickers/orange.png", x: 832, y: 404 });
    expect(duplicate.layers[1].id).not.toBe("sticker-1");
  });
});
