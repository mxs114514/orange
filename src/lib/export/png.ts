type ExportCanvas = {
  toBlob: (options: { format: "png"; multiplier: number }) => Promise<Blob | null>;
  getZoom: () => number;
};

// Fabric 的 Blob 导出避免把完整 PNG 编码成 data: URL，降低移动端内存压力。
export async function createOriginalSizePngBlob(canvas: ExportCanvas) {
  const blob = await canvas.toBlob({ format: "png", multiplier: 1 / canvas.getZoom() });
  if (!blob) throw new Error("生成图片失败");
  return blob;
}

// 移动端长按保存使用自包含的 data: URL，避免部分内嵌浏览器无法正确保存 blob: URL。
export function createPngDataUrl(blob: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("浏览器无法读取生成的图片"));
    };
    reader.onerror = () => reject(reader.error ?? new Error("浏览器无法读取生成的图片"));
    reader.readAsDataURL(blob);
  });
}

// 微信、QQ、夸克等移动端容器会拦截网页的自动下载，改由保存引导处理。
export function isMobileSaveBrowser(userAgent = navigator.userAgent) {
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile/i.test(userAgent);
}

// 桌面浏览器仍保留常规下载行为。
export function downloadPngBlob(blob: Blob, filename: string) {
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = filename;
  document.body.appendChild(link);
  try {
    link.click();
  } finally {
    document.body.removeChild(link);
    // 给浏览器完成下载读取的时间，避免移动端在链接释放后丢失文件内容。
    setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
  }
}
