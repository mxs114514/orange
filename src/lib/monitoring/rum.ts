export type RumEvent = {
  name: string;
  ext1?: string;
  ext2?: string;
  ext3?: string;
};

type RumAegis = {
  reportEvent: (event: RumEvent) => void;
  reportTime: (event: RumEvent & { duration: number }) => void;
};

function getAegis() {
  if (typeof window === "undefined") return undefined;
  return (window as Window & { aegis?: RumAegis }).aegis;
}

// 监控被广告拦截器阻止时静默跳过，不能影响用户编辑或导出作品。
export function reportRumEvent(event: RumEvent) {
  try {
    getAegis()?.reportEvent(event);
  } catch {
    // 监控服务故障不能阻断用户的创作流程。
  }
}

// 腾讯云自定义测速仅接受 0 到 60 秒之间的数值。
export function reportRumTime(event: RumEvent & { duration: number }) {
  if (!Number.isFinite(event.duration) || event.duration < 0 || event.duration > 60_000) return;
  try {
    getAegis()?.reportTime(event);
  } catch {
    // 监控服务故障不能阻断用户的创作流程。
  }
}

// 尺寸归并避免将用户原图的精确尺寸作为高基数数据长期保存。
export function getImageSizeBucket(width: number, height: number) {
  const longestEdge = Math.max(width, height);
  if (longestEdge <= 1080) return "≤1080";
  if (longestEdge <= 2048) return "1081-2048";
  return ">2048";
}

export function getLayerCountBucket(layerCount: number) {
  if (layerCount <= 1) return "1";
  if (layerCount <= 5) return "2-5";
  return "6+";
}
