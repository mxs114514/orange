import { describe, expect, it } from "vitest";
import { stickerCategories } from "../catalog";

// 预设素材按业务分类组织：缩略图使用 WebP，插入画布时使用 PNG 原图。
describe("贴图目录", () => {
  it("提供安洁莉娜、标题和其他分类", () => {
    expect(stickerCategories.map((category) => category.name)).toEqual(["安洁莉娜", "标题", "其他"]);
    for (const category of stickerCategories.slice(1)) {
      expect(category.assets.every((asset) => asset.source.startsWith(`/assets/${category.id === "title" ? "title" : "others"}/static/`))).toBe(true);
      expect(category.assets.every((asset) => asset.source.endsWith(".png"))).toBe(true);
      expect(category.assets.every((asset) => asset.thumbnail.startsWith(`/assets/${category.id === "title" ? "title" : "others"}/thumbs/`))).toBe(true);
      expect(category.assets.every((asset) => asset.thumbnail.endsWith(".webp"))).toBe(true);
    }
  });
});
