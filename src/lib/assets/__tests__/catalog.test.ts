import { describe, expect, it } from "vitest";
import { stickerCategories } from "../catalog";

// 预设素材按业务分类组织，标题素材必须使用构建后的 WebP 文件。
describe("sticker catalog", () => {
  it("provides Angelina and title categories", () => {
    expect(stickerCategories.map((category) => category.name)).toEqual(["安洁莉娜", "标题"]);
    expect(stickerCategories[1].assets.map((asset) => asset.source)).toEqual([
      "/assets/title/title1.webp",
      "/assets/title/title2.webp",
      "/assets/title/title3.webp",
      "/assets/title/title4.webp",
      "/assets/title/title5.webp"
    ]);
  });
});
