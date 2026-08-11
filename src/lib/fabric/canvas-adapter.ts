import type { EditorDocument } from "@/types/editor";
import { getCanvasPreviewZoom } from "@/lib/editor/canvas-size";
import type { FabricLayer, FabricModule } from "./layer-factory";
import { applyFabricLayerProps, buildFabricLayer } from "./layer-factory";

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
  selectedLayerId: string | null = null,
  onDelete: (id: string) => void = () => undefined,
  previewZoom = 1,
  isCurrent: () => boolean = () => true,
  onFlip: (id: string) => void = () => undefined,
) {
  const existingById = new Map(
    canvas
      .getObjects()
      .map((object) => object as FabricLayer)
      .filter((object): object is FabricLayer & { layerId: string } => Boolean(object.layerId))
      .map((object) => [object.layerId, object]),
  );
  const layersToCreate = document.layers.filter((layer) => {
    const object = existingById.get(layer.id);
    return !object || object.layerSource !== layer.source;
  });
  // 新图片必须先解码完成，旧画面才能被替换，避免用户看到空白画布。
  const createdObjects = new Map(
    await Promise.all(
      layersToCreate.map(async (layer) => [layer.id, await buildFabricLayer(fabric, layer, onDelete, onFlip)] as const),
    ),
  );
  // 后发的同步已经接管画布时，丢弃本次异步结果，不能覆盖较新的编辑状态。
  if (!isCurrent()) return false;

  const layerIds = new Set(document.layers.map((layer) => layer.id));
  existingById.forEach((object, id) => {
    if (!layerIds.has(id) || createdObjects.has(id)) canvas.remove(object);
  });
  document.layers.forEach((layer) => {
    const object = createdObjects.get(layer.id) ?? existingById.get(layer.id);
    if (!object) return;
    if (createdObjects.has(layer.id)) canvas.add(object);
    else applyFabricLayerProps(object, layer, fabric, onDelete, onFlip);
  });
  const objects = document.layers.flatMap((layer) => {
    const object = createdObjects.get(layer.id) ?? existingById.get(layer.id);
    return object ? [object] : [];
  });
  objects.forEach((object, index) => canvas.moveObjectTo(object, index));
  restoreFabricSelection(canvas, objects, selectedLayerId);
  fitFabricCanvas(canvas, document, previewZoom);
  canvas.requestRenderAll();
  return true;
}
