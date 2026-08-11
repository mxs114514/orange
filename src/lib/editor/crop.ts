import type { EditorDocument } from "@/types/editor";

export type CropFrame = {
  left: number;
  top: number;
  width: number;
  height: number;
};

const MIN_CROP_SIZE = 64;

function normalizeCropFrame(frame: CropFrame): CropFrame {
  const normalized = {
    left: Math.floor(frame.left),
    top: Math.floor(frame.top),
    width: Math.floor(frame.width),
    height: Math.floor(frame.height),
  };

  if (!Object.values(normalized).every(Number.isFinite)) {
    throw new Error("裁剪框必须使用有效的数值");
  }

  return normalized;
}

function assertValidCropFrame(document: EditorDocument, frame: CropFrame) {
  if (
    frame.left < 0 ||
    frame.top < 0 ||
    frame.width < MIN_CROP_SIZE ||
    frame.height < MIN_CROP_SIZE ||
    frame.left + frame.width > document.width ||
    frame.top + frame.height > document.height
  ) {
    throw new Error("裁剪框必须位于画布内，且宽高不得小于 64 像素");
  }
}

// 裁剪只移动画布坐标原点；原始图片资源与画布外贴图均会保留，供撤销恢复。
export function applyCanvasCrop(document: EditorDocument, frame: CropFrame): EditorDocument {
  const normalizedFrame = normalizeCropFrame(frame);
  assertValidCropFrame(document, normalizedFrame);

  let hasBaseImage = false;
  const layers = document.layers.map((layer) => {
    if (layer.assetKind === "upload") {
      hasBaseImage = true;
      return {
        ...layer,
        x: normalizedFrame.width / 2,
        y: normalizedFrame.height / 2,
        scaleX: 1,
        scaleY: 1,
        rotation: 0,
        cropX: (layer.cropX ?? 0) + normalizedFrame.left,
        cropY: (layer.cropY ?? 0) + normalizedFrame.top,
        cropWidth: normalizedFrame.width,
        cropHeight: normalizedFrame.height,
      };
    }

    return {
      ...layer,
      x: layer.x - normalizedFrame.left,
      y: layer.y - normalizedFrame.top,
    };
  });

  if (!hasBaseImage) {
    throw new Error("裁剪画布前需要背景图");
  }

  return {
    ...document,
    width: normalizedFrame.width,
    height: normalizedFrame.height,
    layers,
  };
}
