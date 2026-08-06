import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { getFabricLayerOptions } from "../layer-factory";

describe("Fabric 图层属性", () => {
  it("只保留图片图层构建所需的渲染依赖", () => {
    const layerFactory = readFileSync(resolve(process.cwd(), "src/lib/fabric/layer-factory.ts"), "utf8");
    const options = getFabricLayerOptions({
      id: "sticker-1",
      name: "橙子贴图",
      type: "image",
      source: "/assets/stickers/orange.png",
      assetKind: "sticker",
      x: 800,
      y: 372,
      scaleX: 1,
      scaleY: 1,
      rotation: 0,
      opacity: 1,
      visible: true,
      locked: false
    });

    expect(options).toMatchObject({
      left: 800,
      top: 372,
      selectable: true,
      evented: true,
      minScaleLimit: 0.15
    });
    expect(layerFactory).not.toMatch(/render(?:Art(?:Text)|Decorations)/);
  });
});
