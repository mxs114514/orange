import { afterEach, describe, expect, it, vi } from "vitest";
import { getImageSizeBucket, getLayerCountBucket, reportRumEvent, reportRumTime } from "../rum";

describe("腾讯云 RUM 上报", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("将自定义事件发送给已初始化的 SDK", () => {
    const reportEvent = vi.fn();
    vi.stubGlobal("window", { aegis: { reportEvent } });

    reportRumEvent({ name: "开始导出PNG", ext1: "1081-2048" });

    expect(reportEvent).toHaveBeenCalledWith({ name: "开始导出PNG", ext1: "1081-2048" });
  });

  it("忽略超过腾讯云支持范围的测速数据", () => {
    const reportTime = vi.fn();
    vi.stubGlobal("window", { aegis: { reportTime } });

    reportRumTime({ name: "导出PNG耗时", duration: 60_001 });

    expect(reportTime).not.toHaveBeenCalled();
  });

  it("上报 SDK 发生异常时不影响编辑器操作", () => {
    vi.stubGlobal("window", { aegis: { reportEvent: () => { throw new Error("上报失败"); } } });

    expect(() => reportRumEvent({ name: "添加贴图" })).not.toThrow();
  });

  it("将图片尺寸与图层数归并为固定区间", () => {
    expect(getImageSizeBucket(1080, 1080)).toBe("≤1080");
    expect(getImageSizeBucket(2048, 1536)).toBe("1081-2048");
    expect(getImageSizeBucket(4096, 2160)).toBe(">2048");
    expect(getLayerCountBucket(1)).toBe("1");
    expect(getLayerCountBucket(5)).toBe("2-5");
    expect(getLayerCountBucket(6)).toBe("6+");
  });
});
