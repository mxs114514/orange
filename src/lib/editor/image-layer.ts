import type { BaseImageLayer, ImageLayer, StickerImageLayer } from "@/types/editor";

// 背景图由上传类型标识，贴图则可由预设或素材库上传入口重复添加。
export function isBaseImage(layer: ImageLayer): layer is BaseImageLayer {
  return layer.assetKind === "upload";
}

// 左侧图层列表使用统一文案，避免背景图和贴图的交互语义混淆。
export function getImageLayerKindLabel(layer: ImageLayer): "背景图" | "贴图" {
  return isBaseImage(layer) ? "背景图" : "贴图";
}

type CreateImageLayerOptions = Pick<StickerImageLayer, "source" | "name" | "assetKind"> & {
  width: number;
  height: number;
};

// 两个上传入口共用初始变换，保证新背景图和贴图都从画布中心开始编辑。
export function createImageLayer({ source, name, assetKind, width, height }: CreateImageLayerOptions): StickerImageLayer {
  return {
    id: `image-${crypto.randomUUID()}`,
    name,
    type: "image",
    source,
    assetKind,
    x: width / 2,
    y: height / 2,
    scaleX: 0.65,
    scaleY: 0.65,
    rotation: 0,
    opacity: 1,
    visible: true,
    locked: false,
    flipX: false,
  };
}

type CreateBaseImageLayerOptions = Pick<BaseImageLayer, "source" | "name"> & {
  width: number;
  height: number;
};

// 背景图的原始尺寸就是文档尺寸，因此以 1 倍缩放完整覆盖画布。
export function createBaseImageLayer({ source, name, width, height }: CreateBaseImageLayerOptions): BaseImageLayer {
  return {
    id: `image-${crypto.randomUUID()}`,
    name,
    type: "image",
    source,
    assetKind: "upload",
    x: width / 2,
    y: height / 2,
    scaleX: 1,
    scaleY: 1,
    rotation: 0,
    opacity: 1,
    visible: true,
    locked: false,
    cropX: 0,
    cropY: 0,
    cropWidth: width,
    cropHeight: height,
  };
}
