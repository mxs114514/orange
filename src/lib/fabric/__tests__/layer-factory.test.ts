import { describe, expect, it } from "vitest";
import { getFabricLayerOptions } from "../layer-factory";

describe("Fabric 图层属性", () => {
  it("allows an unlocked automatic decoration layer to receive selection and drag events", () => {
    const options = getFabricLayerOptions({
      id: "decorations-1",
      name: "自动点缀",
      type: "autoDecoration",
      x: 800,
      y: 372,
      scaleX: 1,
      scaleY: 1,
      rotation: 0,
      opacity: 1,
      visible: true,
      locked: false,
      seed: 147,
      density: 64,
      primaryColor: "#0962b5",
      accentColor: "#fcc641",
      skyColor: "#44a5db"
    });

    expect(options).toMatchObject({
      left: 800,
      top: 372,
      selectable: true,
      evented: true,
      minScaleLimit: 0.15
    });
  });
});
