import { describe, expect, it } from "vitest";
import { getImageNaturalSize } from "../image-size";

// 上传前必须读取浏览器解码后的自然尺寸，不能依赖文件名或预览尺寸。
describe("image size", () => {
  it("reads decoded natural width and height", async () => {
    const size = await getImageNaturalSize("blob:photo", () => ({
      naturalWidth: 3024,
      naturalHeight: 4032,
      onload: null,
      onerror: null,
      set src(_value: string) { this.onload?.(new Event("load")); }
    }));

    expect(size).toEqual({ width: 3024, height: 4032 });
  });

  it("rejects an undecodable image", async () => {
    await expect(getImageNaturalSize("blob:broken", () => ({
      naturalWidth: 0,
      naturalHeight: 0,
      onload: null,
      onerror: null,
      set src(_value: string) { this.onload?.(new Event("load")); }
    }))).rejects.toThrow("无法读取图片尺寸");
  });
});
