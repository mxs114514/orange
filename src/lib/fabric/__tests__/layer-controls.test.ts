import { describe, expect, it, vi } from "vitest";
import { createLayerControls } from "../layer-controls";
import type { FabricModule } from "../layer-factory";

class TestControl {
  constructor(options: object) {
    Object.assign(this, options);
  }
}

describe("图层选中控件", () => {
  it("在四角放置旋转、删除、镜像和等比缩放控件", () => {
    const onDelete = vi.fn();
    const fabric = {
      Control: TestControl,
      controlsUtils: {
        scalingEqually: vi.fn(),
        scaleCursorStyleHandler: vi.fn(),
        wrapWithFixedAnchor: vi.fn((handler) => handler)
      }
    } as unknown as FabricModule;

    const controls = createLayerControls(fabric, onDelete, vi.fn());

    expect(controls.rotate).toMatchObject({ x: -0.5, y: -0.5, cursorStyle: "crosshair" });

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
    expect(controls.flip).toMatchObject({ x: -0.5, y: 0.5, cursorStyle: "pointer" });
  });

  it("切换被点击贴图的左右镜像", () => {
    const onFlip = vi.fn();
    const fabric = {
      Control: TestControl,
      controlsUtils: { scalingEqually: vi.fn(), rotationWithSnapping: vi.fn(), wrapWithFixedAnchor: vi.fn((handler) => handler) }
    } as unknown as FabricModule;
    const controls = createLayerControls(fabric, vi.fn(), onFlip);
    const flip = controls.flip as unknown as { mouseUpHandler: (event: object, transform: { target: { layerId: string } }) => boolean };

    expect(flip.mouseUpHandler({}, { target: { layerId: "sticker-1" } })).toBe(true);
    expect(onFlip).toHaveBeenCalledWith("sticker-1");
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
