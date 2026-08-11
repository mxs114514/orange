import type { EditorLayer } from "@/types/editor";
import { createLayerControls } from "./layer-controls";

// 动态导入后的 Fabric 模块类型，避免客户端包在服务端预先求值。
export type FabricModule = typeof import("fabric");

export type FabricLayer = import("fabric").FabricObject & { layerId?: string; layerSource?: string; layerAssetKind?: EditorLayer["assetKind"] };

// 所有图层共享坐标、可见性和交互权限，自动点缀不再拥有例外的固定行为。
export function getFabricLayerOptions(layer: EditorLayer) {
  const isBaseImage = layer.assetKind === "upload";
  return {
    left: layer.x,
    top: layer.y,
    scaleX: layer.scaleX,
    scaleY: layer.scaleY,
    angle: layer.rotation,
    opacity: layer.opacity,
    visible: layer.visible,
    selectable: !isBaseImage && !layer.locked,
    evented: !isBaseImage && !layer.locked,
    lockMovementX: isBaseImage,
    lockMovementY: isBaseImage,
    lockScalingX: isBaseImage,
    lockScalingY: isBaseImage,
    lockRotation: isBaseImage,
    flipX: layer.assetKind === "sticker" ? layer.flipX : false,
    minScaleLimit: 0.15,
    originX: "center" as const,
    originY: "center" as const
  };
}

export function applyFabricLayerProps(
  object: FabricLayer,
  layer: EditorLayer,
  fabric: FabricModule,
  onDelete: (id: string) => void,
  onFlip: (id: string) => void = () => undefined,
) {
  // 统一把领域坐标映射到 Fabric 属性，并记录反向同步所需的图层 ID。
  object.set({
    ...getFabricLayerOptions(layer),
    ...(layer.assetKind === "upload"
      ? { cropX: layer.cropX, cropY: layer.cropY, width: layer.cropWidth, height: layer.cropHeight }
      : {}),
  });
  object.layerId = layer.id;
  object.layerSource = layer.source;
  object.layerAssetKind = layer.assetKind;
  object.controls = layer.locked || layer.assetKind === "upload" ? {} : createLayerControls(fabric, onDelete, onFlip);
  object.setCoords();
}

export async function buildFabricLayer(
  fabric: FabricModule,
  layer: EditorLayer,
  onDelete: (id: string) => void,
  onFlip: (id: string) => void = () => undefined,
): Promise<FabricLayer> {
  // 上传图和内置贴图都使用 URL 异步解码，保持相同的图片图层接口。
  const object = (await fabric.FabricImage.fromURL(layer.source)) as FabricLayer;
  applyFabricLayerProps(object, layer, fabric, onDelete, onFlip);
  return object;
}
