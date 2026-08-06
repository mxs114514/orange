// 通过临时链接触发浏览器下载，避免服务器端处理或上传用户作品。
export function downloadOriginalSizePng(
  canvas: { toDataURL: (options: { format: "png"; multiplier: number }) => string; getZoom: () => number },
  filename: string,
) {
  const link = document.createElement("a");
  // 预览画布已按 zoom 缩小，导出用倒数倍率恢复背景图原始像素尺寸。
  link.href = canvas.toDataURL({ format: "png", multiplier: 1 / canvas.getZoom() });
  link.download = filename;
  link.click();
}
