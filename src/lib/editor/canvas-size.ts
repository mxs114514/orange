type CanvasPreviewSize = {
  width: number;
  height: number;
  availableWidth: number;
  maxHeight: number;
};

// 画布内部尺寸保持原图像素，预览只按可用宽高等比例缩小。
export function getCanvasPreviewZoom({ width, height, availableWidth, maxHeight }: CanvasPreviewSize): number {
  return Math.min(1, availableWidth / width, maxHeight / height);
}
