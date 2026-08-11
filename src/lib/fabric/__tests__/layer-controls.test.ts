import { describe, expect, it, vi } from "vitest";
import { createLayerControls } from "../layer-controls";
import type { FabricModule } from "../layer-factory";

class TestControl {
  constructor(options: object) {
    Object.assign(this, options);
  }
}

function createCanvasContext() {
  const moveTo = vi.fn();
  const lineTo = vi.fn();
  const rotate = vi.fn();

  return {
    moveTo,
    lineTo,
    rotate,
    context: {
      save: vi.fn(),
      restore: vi.fn(),
      translate: vi.fn(),
      rotate,
      beginPath: vi.fn(),
      arc: vi.fn(),
      fill: vi.fn(),
      stroke: vi.fn(),
      moveTo,
      lineTo,
    } as unknown as CanvasRenderingContext2D,
  };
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

  it("将旋转箭头置于弧线端点，并让镜像箭头与中线留出对称间隔", () => {
    const fabric = {
      Control: TestControl,
      controlsUtils: {
        scalingEqually: vi.fn(),
        rotationWithSnapping: vi.fn(),
        wrapWithFixedAnchor: vi.fn((handler) => handler),
      },
    } as unknown as FabricModule;
    const controls = createLayerControls(fabric, vi.fn(), vi.fn());
    const rotate = controls.rotate as unknown as {
      render: (context: CanvasRenderingContext2D, left: number, top: number) => void;
    };
    const flip = controls.flip as unknown as {
      render: (context: CanvasRenderingContext2D, left: number, top: number) => void;
    };
    const rotateContext = createCanvasContext();
    const flipContext = createCanvasContext();

    rotate.render(rotateContext.context, 0, 0);
    flip.render(flipContext.context, 0, 0);

    expect(rotateContext.moveTo).toHaveBeenCalledWith(
      9 * Math.cos(Math.PI * 1.45),
      9 * Math.sin(Math.PI * 1.45),
    );
    expect(flipContext.moveTo).toHaveBeenCalledWith(-12, 0);
    expect(flipContext.lineTo).toHaveBeenCalledWith(-5, -5);
    expect(flipContext.lineTo).toHaveBeenCalledWith(-5, 5);
    expect(flipContext.moveTo).toHaveBeenCalledWith(12, 0);
    expect(flipContext.lineTo).toHaveBeenCalledWith(5, -5);
    expect(flipContext.lineTo).toHaveBeenCalledWith(5, 5);
  });

  it("将右下缩放图标顺时针旋转九十度", () => {
    const fabric = {
      Control: TestControl,
      controlsUtils: {
        scalingEqually: vi.fn(),
        rotationWithSnapping: vi.fn(),
        wrapWithFixedAnchor: vi.fn((handler) => handler),
      },
    } as unknown as FabricModule;
    const controls = createLayerControls(fabric, vi.fn(), vi.fn());
    const scale = controls.scale as unknown as {
      render: (context: CanvasRenderingContext2D, left: number, top: number) => void;
    };
    const context = createCanvasContext();

    scale.render(context.context, 0, 0);

    expect(context.rotate).toHaveBeenCalledWith(Math.PI / 4);
  });
});
