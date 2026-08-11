import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { applyFabricLayerProps, getFabricLayerOptions } from "../layer-factory";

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
      locked: false,
      flipX: true,
    });

    expect(options).toMatchObject({
      left: 800,
      top: 372,
      selectable: true,
      evented: true,
      minScaleLimit: 0.15
    });
    expect(options).toMatchObject({ flipX: true });
    expect(layerFactory).not.toMatch(/render(?:Art(?:Text)|Decorations)/);
  });

  it("将背景裁剪区域映射为 Fabric 图片的可见尺寸", () => {
    const object = { set: vi.fn(), setCoords: vi.fn(), controls: {} } as unknown as import("../layer-factory").FabricLayer;
    const fabric = { Control: class {} } as unknown as import("../layer-factory").FabricModule;
    applyFabricLayerProps(object, {
      id: "background", name: "背景", type: "image", source: "blob:photo", assetKind: "upload",
      x: 500, y: 350, scaleX: 1, scaleY: 1, rotation: 0, opacity: 1, visible: true, locked: false,
      cropX: 200, cropY: 100, cropWidth: 1000, cropHeight: 700,
    }, fabric, () => undefined);

    expect(object.set).toHaveBeenCalledWith(expect.objectContaining({ cropX: 200, cropY: 100, width: 1000, height: 700 }));
  });
});
