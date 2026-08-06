import { describe, expect, it } from "vitest";
import { createInitialDocument, duplicateLayer } from "../editor-document";
import type { ArtTextLayer } from "@/types/editor";

// 固定初始图层组成和复制语义，避免图片合成模式意外带入艺术字图层。
describe("editor document", () => {
  it("starts with an empty image-composition document", () => {
    const document = createInitialDocument();
    expect(document.layers).toEqual([]);
  });

  it("duplicates an editable layer with a new id and preserved content", () => {
    const document = createInitialDocument();
    const textLayer: ArtTextLayer = {
      id: "text-1", name: "艺术字", type: "artText", text: "直到大地", color: "#0962b5", accentColor: "#fcc641",
      outline: true, shadow: true, density: 64, seed: 147, x: 800, y: 372, scaleX: 1, scaleY: 1,
      rotation: 0, opacity: 1, visible: true, locked: false
    };
    const duplicate = duplicateLayer({ ...document, layers: [textLayer] }, "text-1");
    expect(duplicate.layers).toHaveLength(2);
    expect(duplicate.layers[1]).toMatchObject({ type: "artText", text: "直到大地" });
    expect(duplicate.layers[1].id).not.toBe("text-1");
  });
});
