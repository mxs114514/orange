import type { EditorLayer, Rect } from "@/types/editor";
import { renderArtText } from "@/lib/lettering/renderer";
import { renderDecorations } from "@/lib/decorations/decoration-renderer";
import { createLayerControls } from "./layer-controls";

// 动态导入后的 Fabric 模块类型，避免客户端包在服务端预先求值。
export type FabricModule = typeof import("fabric");

export type FabricLayer = import("fabric").FabricObject & { layerId?: string };

// 所有图层共享坐标、可见性和交互权限，自动点缀不再拥有例外的固定行为。
export function getFabricLayerOptions(layer: EditorLayer) {
  return {
    left: layer.x,
    top: layer.y,
    scaleX: layer.scaleX,
    scaleY: layer.scaleY,
    angle: layer.rotation,
    opacity: layer.opacity,
    visible: layer.visible,
    selectable: !layer.locked,
    evented: !layer.locked,
    minScaleLimit: 0.15,
    originX: "center" as const,
    originY: "center" as const
  };
}

function applyLayerProps(object: FabricLayer, layer: EditorLayer, fabric: FabricModule, onDelete: (id: string) => void) {
  // 统一把领域坐标映射到 Fabric 属性，并记录反向同步所需的图层 ID。
  object.set(getFabricLayerOptions(layer));
  object.layerId = layer.id;
  if (!layer.locked) object.controls = createLayerControls(fabric, onDelete);
}

export async function buildFabricLayer(
  fabric: FabricModule,
  layer: EditorLayer,
  canvasWidth: number,
  canvasHeight: number,
  textBounds: Rect[],
  onDelete: (id: string) => void
): Promise<FabricLayer> {
  // 三类领域图层各自渲染为位图，再由 Fabric 统一处理选择与变换。
  if (layer.type === "artText") {
    const art = await renderArtText(layer, canvasWidth, canvasHeight);
    const object = new fabric.FabricImage(art.canvas) as FabricLayer;
    applyLayerProps(object, layer, fabric, onDelete);
    return object;
  }
  if (layer.type === "autoDecoration") {
    const decoration = renderDecorations(layer, canvasWidth, canvasHeight, textBounds);
    const object = new fabric.FabricImage(decoration) as FabricLayer;
    applyLayerProps(object, layer, fabric, onDelete);
    return object;
  }
  // 上传图和内置贴图都使用 URL 异步解码，保持相同的图片图层接口。
  const object = (await fabric.FabricImage.fromURL(layer.source)) as FabricLayer;
  applyLayerProps(object, layer, fabric, onDelete);
  return object;
}
