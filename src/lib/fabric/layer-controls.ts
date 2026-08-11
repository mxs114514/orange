import type { FabricLayer, FabricModule } from "./layer-factory";

type DeleteLayer = (id: string) => void;
type FlipLayer = (id: string) => void;

function drawControlBase(context: CanvasRenderingContext2D, left: number, top: number, fill: string) {
  context.save();
  context.translate(left, top);
  context.beginPath();
  context.arc(0, 0, 22, 0, Math.PI * 2);
  context.fillStyle = fill;
  context.fill();
  context.restore();
}

function renderDeleteControl(context: CanvasRenderingContext2D, left: number, top: number) {
  drawControlBase(context, left, top, "#dc2626");
  context.save();
  context.translate(left, top);
  context.strokeStyle = "#ffffff";
  context.lineWidth = 3;
  context.lineCap = "round";
  context.beginPath();
  context.moveTo(-8, -8);
  context.lineTo(8, 8);
  context.moveTo(8, -8);
  context.lineTo(-8, 8);
  context.stroke();
  context.restore();
}

function renderScaleControl(context: CanvasRenderingContext2D, left: number, top: number) {
  drawControlBase(context, left, top, "#ffffff");
  context.save();
  context.translate(left, top);
  context.rotate(Math.PI / 4);
  context.strokeStyle = "#183047";
  context.lineWidth = 2.5;
  context.lineCap = "round";
  context.lineJoin = "round";
  context.beginPath();
  context.moveTo(-10, 0);
  context.lineTo(10, 0);
  context.moveTo(-10, 0);
  context.lineTo(-4, -6);
  context.moveTo(-10, 0);
  context.lineTo(-4, 6);
  context.moveTo(10, 0);
  context.lineTo(4, -6);
  context.moveTo(10, 0);
  context.lineTo(4, 6);
  context.stroke();
  context.restore();
}

function renderRotateControl(context: CanvasRenderingContext2D, left: number, top: number) {
  const radius = 9;
  const arcEndAngle = Math.PI * 1.45;
  const arrowX = radius * Math.cos(arcEndAngle);
  const arrowY = radius * Math.sin(arcEndAngle);

  drawControlBase(context, left, top, "#ffffff");
  context.save();
  context.translate(left, top);
  context.strokeStyle = "#183047";
  context.lineWidth = 2.5;
  context.lineCap = "round";
  context.beginPath();
  context.arc(0, 0, radius, -0.25, arcEndAngle);
  context.stroke();
  context.beginPath();
  context.moveTo(arrowX, arrowY);
  context.lineTo(arrowX - 6, arrowY + 3);
  context.moveTo(arrowX, arrowY);
  context.lineTo(arrowX - 2, arrowY + 6);
  context.stroke();
  context.restore();
}

function renderFlipControl(context: CanvasRenderingContext2D, left: number, top: number) {
  drawControlBase(context, left, top, "#ffffff");
  context.save();
  context.translate(left, top);
  context.strokeStyle = "#183047";
  context.lineWidth = 2.5;
  context.lineCap = "round";
  context.beginPath();
  context.moveTo(0, -10);
  context.lineTo(0, 10);
  context.moveTo(-12, 0);
  context.lineTo(-5, -5);
  context.moveTo(-12, 0);
  context.lineTo(-5, 5);
  context.moveTo(12, 0);
  context.lineTo(5, -5);
  context.moveTo(12, 0);
  context.lineTo(5, 5);
  context.stroke();
  context.restore();
}

// 选中图层只显示删除与等比缩放两个直接操作，减少默认控件造成的干扰。
export function createLayerControls(fabric: FabricModule, onDelete: DeleteLayer, onFlip: FlipLayer = () => undefined) {
  return {
    rotate: new fabric.Control({
      x: -0.5,
      y: -0.5,
      offsetX: -8,
      offsetY: -8,
      cursorStyle: "crosshair",
      sizeX: 44,
      sizeY: 44,
      touchSizeX: 64,
      touchSizeY: 64,
      actionName: "rotate",
      actionHandler: fabric.controlsUtils.rotationWithSnapping,
      render: renderRotateControl,
    }),
    delete: new fabric.Control({
      x: 0.5,
      y: -0.5,
      offsetX: 8,
      offsetY: -8,
      cursorStyle: "pointer",
      sizeX: 44,
      sizeY: 44,
      touchSizeX: 64,
      touchSizeY: 64,
      mouseUpHandler: (_event, transform) => {
        const layerId = (transform.target as FabricLayer).layerId;
        if (!layerId) return false;
        onDelete(layerId);
        return true;
      },
      render: renderDeleteControl
    }),
    scale: new fabric.Control({
      x: 0.5,
      y: 0.5,
      offsetX: 8,
      offsetY: 8,
      cursorStyle: "nwse-resize",
      sizeX: 44,
      sizeY: 44,
      touchSizeX: 64,
      touchSizeY: 64,
      actionName: "scale",
      actionHandler: fabric.controlsUtils.wrapWithFixedAnchor(fabric.controlsUtils.scalingEqually),
      render: renderScaleControl
    }),
    flip: new fabric.Control({
      x: -0.5,
      y: 0.5,
      offsetX: -8,
      offsetY: 8,
      cursorStyle: "pointer",
      sizeX: 44,
      sizeY: 44,
      touchSizeX: 64,
      touchSizeY: 64,
      mouseUpHandler: (_event, transform) => {
        const layerId = (transform.target as FabricLayer).layerId;
        if (!layerId) return false;
        onFlip(layerId);
        return true;
      },
      render: renderFlipControl,
    }),
  };
}
