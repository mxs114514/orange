// 素材目录提供编辑用原图、列表缩略图及用户可见的分类名称。
export type StickerAsset = { id: string; name: string; source: string; thumbnail: string };

export type StickerCategory = {
  id: "angelina" | "title";
  name: "安洁莉娜" | "标题";
  assets: StickerAsset[];
};

const angelinaAssets: StickerAsset[] = [
  { id: "sit", name: "坐坐", source: "/assets/angelina/static/sit.png", thumbnail: "/assets/angelina/thumbs/sit.webp" },
  { id: "photo", name: "拍照", source: "/assets/angelina/static/photo.png", thumbnail: "/assets/angelina/thumbs/photo.webp" },
  { id: "explore", name: "探险", source: "/assets/angelina/static/explore.png", thumbnail: "/assets/angelina/thumbs/explore.webp" },
  { id: "seaside", name: "海边", source: "/assets/angelina/static/seaside.png", thumbnail: "/assets/angelina/thumbs/seaside.webp" },
  { id: "dive", name: "潜水", source: "/assets/angelina/static/dive.png", thumbnail: "/assets/angelina/thumbs/dive.webp" },
  { id: "read", name: "看书", source: "/assets/angelina/static/read.png", thumbnail: "/assets/angelina/thumbs/read.webp" },
  { id: "airplane", name: "纸飞机", source: "/assets/angelina/static/airplane.png", thumbnail: "/assets/angelina/thumbs/airplane.webp" },
  { id: "delivery", name: "送货", source: "/assets/angelina/static/delivery.png", thumbnail: "/assets/angelina/thumbs/delivery.webp" },
  { id: "ride", name: "骑行", source: "/assets/angelina/static/ride.png", thumbnail: "/assets/angelina/thumbs/ride.webp" },
  { id: "shopping", name: "购物", source: "/assets/angelina/static/shopping.png", thumbnail: "/assets/angelina/thumbs/shopping.webp" }
];

const titleAssets: StickerAsset[] = [
  { id: "title-1", name: "标题 1", source: "/assets/title/title1.webp", thumbnail: "/assets/title/title1.webp" },
  { id: "title-2", name: "标题 2", source: "/assets/title/title2.webp", thumbnail: "/assets/title/title2.webp" },
  { id: "title-3", name: "标题 3", source: "/assets/title/title3.webp", thumbnail: "/assets/title/title3.webp" },
  { id: "title-4", name: "标题 4", source: "/assets/title/title4.webp", thumbnail: "/assets/title/title4.webp" },
  { id: "title-5", name: "标题 5", source: "/assets/title/title5.webp", thumbnail: "/assets/title/title5.webp" }
];

export const stickerCategories: StickerCategory[] = [
  { id: "angelina", name: "安洁莉娜", assets: angelinaAssets },
  { id: "title", name: "标题", assets: titleAssets }
];
