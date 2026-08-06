export const MIN_PREVIEW_ZOOM = 0.25;
export const MAX_PREVIEW_ZOOM = 4;
export const MIN_LAYER_SCALE = 0.15;
export const MAX_LAYER_SCALE = 4;

// 预览按钮以 5 个百分点为一步，避免浮点误差让显示比例出现冗长小数。
export function getNextPreviewZoom(currentZoom: number, direction: 1 | -1) {
  const next = Math.min(MAX_PREVIEW_ZOOM, Math.max(MIN_PREVIEW_ZOOM, currentZoom + direction * 0.05));
  return Number(next.toFixed(2));
}

// 滚轮和双指使用指数变化，放大与缩小时的手感保持对称。
export function getNextLayerScale(currentScale: number, deltaY: number) {
  return Math.min(MAX_LAYER_SCALE, Math.max(MIN_LAYER_SCALE, currentScale * Math.exp(-deltaY / 500)));
}
