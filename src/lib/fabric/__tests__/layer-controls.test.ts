import { describe, expect, it, vi } from "vitest";
import { createLayerControls } from "../layer-controls";
import type { FabricModule } from "../layer-factory";

class TestControl {
  constructor(options: object) {
    Object.assign(this, options);
  }
}

describe("图层选中控件", () => {
  it("places delete and proportional scale controls on the right corners", () => {
    const onDelete = vi.fn();
    const fabric = {
      Control: TestControl,
      controlsUtils: {
        scalingEqually: vi.fn(),
        scaleCursorStyleHandler: vi.fn(),
        wrapWithFixedAnchor: vi.fn((handler) => handler)
      }
    } as unknown as FabricModule;

    const controls = createLayerControls(fabric, onDelete);

    expect(controls.delete).toMatchObject({
      x: 0.5,
      y: -0.5,
      cursorStyle: "pointer",
      sizeX: 44,
      touchSizeX: 64
    });
    expect(controls.scale).toMatchObject({
      x: 0.5,
      y: 0.5,
      cursorStyle: "nwse-resize",
      sizeX: 44,
      touchSizeX: 64
    });
  });

  it("deletes the layer represented by the clicked delete control", () => {
    const onDelete = vi.fn();
    const fabric = {
      Control: TestControl,
      controlsUtils: {
        scalingEqually: vi.fn(),
        scaleCursorStyleHandler: vi.fn(),
        wrapWithFixedAnchor: vi.fn((handler) => handler)
      }
    } as unknown as FabricModule;

    const controls = createLayerControls(fabric, onDelete);
    const deleteControl = controls.delete as unknown as {
      mouseUpHandler: (event: object, transform: { target: { layerId: string } }, x: number, y: number) => boolean;
    };
    deleteControl.mouseUpHandler({}, { target: { layerId: "text-1" } }, 0, 0);

    expect(onDelete).toHaveBeenCalledWith("text-1");
  });
});
