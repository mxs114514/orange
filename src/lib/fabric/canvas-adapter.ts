import type { EditorDocument, EditorLayer, Rect } from "@/types/editor";
import { getCanvasPreviewZoom } from "@/lib/editor/canvas-size";
import type { FabricLayer, FabricModule } from "./layer-factory";
import { buildFabricLayer } from "./layer-factory";

// 导出面板与画布组件不在同一 React 分支，通过此受控引用共享当前实例。
let activeCanvas: import("fabric").Canvas | null = null;

export function setActiveFabricCanvas(canvas: import("fabric").Canvas | null) {
  activeCanvas = canvas;
}

export function getActiveFabricCanvas() {
  return activeCanvas;
}

export function fitFabricCanvas(canvas: import("fabric").Canvas, document: EditorDocument, previewZoom = 1) {
  const stage = canvas.getElement().closest<HTMLElement>(".canvas-stage");
  if (!stage) return;
  // 只缩放 CSS 视口，Fabric 内部仍使用原始背景图坐标，导出不会失真。
  const availableWidth = Math.max(280, stage.clientWidth - 48);
  const maxHeight =
    Number.parseFloat(window.getComputedStyle(stage).getPropertyValue("--canvas-preview-max-height")) || 640;
  const autoFitZoom = getCanvasPreviewZoom({
    width: document.width,
    height: document.height,
    availableWidth,
    maxHeight,
  });
  // 仅由画布下方按钮调整预览倍率，作品尺寸与图层的逻辑坐标不随之改变。
  const zoom = autoFitZoom * previewZoom;
  // 尺寸与 viewport 只共享同一个 Fabric zoom，避免浏览器 CSS 再缩小一次。
  canvas.setDimensions({ width: document.width * zoom, height: document.height * zoom });
  canvas.setViewportTransform([zoom, 0, 0, zoom, 0, 0]);
  canvas.requestRenderAll();
}

// 文档更新会重建 Fabric 对象，因此需按图层 ID 恢复用户刚才的选中上下文。
export function restoreFabricSelection(
  canvas: Pick<import("fabric").Canvas, "setActiveObject">,
  objects: FabricLayer[],
  selectedLayerId: string | null,
) {
  const selected = objects.find((object) => object.layerId === selectedLayerId);
  if (selected) canvas.setActiveObject(selected);
}

export async function syncFabricCanvas(
  canvas: import("fabric").Canvas,
  fabric: FabricModule,
  document: EditorDocument,
  onSelect: (id: string | null) => void,
  onTransform: (id: string, patch: Partial<EditorLayer>) => void,
  selectedLayerId: string | null = null,
  onDelete: (id: string) => void = () => undefined,
  previewZoom = 1,
) {
  // 每次以领域文档重建对象，避免 Fabric 可变对象成为第二份状态来源。
  canvas.setDimensions({ width: document.width, height: document.height });
  canvas.clear();
  // Fabric 的 clear 会重置 backgroundColor，需在重建对象后恢复白色画布。
  canvas.backgroundColor = "#fff";
  // 先估算文字保护区，供背景点缀规避文字主体。
  const textBounds: Rect[] = [];
  const textLayers = document.layers.filter((layer) => layer.type === "artText" && layer.visible);
  for (const layer of textLayers) {
    textBounds.push({
      left: layer.x - 340 * layer.scaleX,
      right: layer.x + 340 * layer.scaleX,
      top: layer.y - 120 * layer.scaleY,
      bottom: layer.y + 120 * layer.scaleY,
    });
  }
  const objects = await Promise.all(
    document.layers.map((layer) =>
      buildFabricLayer(fabric, layer, document.width, document.height, textBounds, onDelete),
    ),
  );
  objects.forEach((object) => canvas.add(object));
  restoreFabricSelection(canvas, objects, selectedLayerId);
  fitFabricCanvas(canvas, document, previewZoom);
  canvas.on("selection:created", ({ selected }) =>
    onSelect((selected?.[0] as FabricLayer | undefined)?.layerId ?? null),
  );
  canvas.on("selection:updated", ({ selected }) =>
    onSelect((selected?.[0] as FabricLayer | undefined)?.layerId ?? null),
  );
  canvas.on("selection:cleared", () => onSelect(null));
  // 拖拽或缩放结束后仅提交变换字段，其他图层属性保持不变。
  canvas.on("object:modified", ({ target }) => {
    const object = target as FabricLayer | undefined;
    if (!object?.layerId) return;
    onTransform(object.layerId, {
      x: object.left ?? 0,
      y: object.top ?? 0,
      scaleX: object.scaleX ?? 1,
      scaleY: object.scaleY ?? 1,
      rotation: object.angle ?? 0,
      opacity: object.opacity ?? 1,
    });
  });
  canvas.requestRenderAll();
}
