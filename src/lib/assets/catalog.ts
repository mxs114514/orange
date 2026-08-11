// 素材目录提供编辑用原图、列表缩略图及用户可见的分类名称。
export type StickerAsset = { id: string; name: string; source: string; thumbnail: string };

export type StickerCategory = {
  id: "angelina" | "title" | "other";
  name: "安洁莉娜" | "标题" | "其他";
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
  { id: "title-1", name: "标题 1", source: "/assets/title/static/title1.png", thumbnail: "/assets/title/thumbs/title1.webp" },
  { id: "title-2", name: "标题 2", source: "/assets/title/static/title2.png", thumbnail: "/assets/title/thumbs/title2.webp" },
  { id: "title-3", name: "标题 3", source: "/assets/title/static/title3.png", thumbnail: "/assets/title/thumbs/title3.webp" },
  { id: "title-4", name: "标题 4", source: "/assets/title/static/title4.png", thumbnail: "/assets/title/thumbs/title4.webp" },
  { id: "title-5", name: "标题 5", source: "/assets/title/static/title5.png", thumbnail: "/assets/title/thumbs/title5.webp" }
];

const otherAssets: StickerAsset[] = [
  { id: "other-two-rabbits", name: "两只兔", source: "/assets/others/static/两只兔.png", thumbnail: "/assets/others/thumbs/两只兔.webp" },
  { id: "other-envelope", name: "信封", source: "/assets/others/static/信封.png", thumbnail: "/assets/others/thumbs/信封.webp" },
  { id: "other-rabbit-and-flower", name: "兔和花", source: "/assets/others/static/兔和花.png", thumbnail: "/assets/others/thumbs/兔和花.webp" },
  { id: "other-four-people", name: "四小人", source: "/assets/others/static/四小人.png", thumbnail: "/assets/others/thumbs/四小人.webp" },
  { id: "other-four-heads", name: "四小头", source: "/assets/others/static/四小头.png", thumbnail: "/assets/others/thumbs/四小头.webp" },
  { id: "other-stars", name: "多星星", source: "/assets/others/static/多星星.png", thumbnail: "/assets/others/thumbs/多星星.webp" },
  { id: "other-flower-1", name: "小花1", source: "/assets/others/static/小花1.png", thumbnail: "/assets/others/thumbs/小花1.webp" },
  { id: "other-flower-2", name: "小花2", source: "/assets/others/static/小花2.png", thumbnail: "/assets/others/thumbs/小花2.webp" },
  { id: "other-flower-3", name: "小花3", source: "/assets/others/static/小花3.png", thumbnail: "/assets/others/thumbs/小花3.webp" },
  { id: "other-car", name: "汽车", source: "/assets/others/static/汽车.png", thumbnail: "/assets/others/thumbs/汽车.webp" },
  { id: "other-fox", name: "狐狸", source: "/assets/others/static/狐狸.png", thumbnail: "/assets/others/thumbs/狐狸.webp" },
  { id: "other-cat-ears-1", name: "猫猫耳1", source: "/assets/others/static/猫猫耳1.png", thumbnail: "/assets/others/thumbs/猫猫耳1.webp" },
  { id: "other-cat-ears-2", name: "猫猫耳2", source: "/assets/others/static/猫猫耳2.png", thumbnail: "/assets/others/thumbs/猫猫耳2.webp" },
  { id: "other-white-star", name: "白星星", source: "/assets/others/static/白星星.png", thumbnail: "/assets/others/thumbs/白星星.webp" },
  { id: "other-line-rabbit", name: "简笔兔", source: "/assets/others/static/简笔兔.png", thumbnail: "/assets/others/thumbs/简笔兔.webp" },
  { id: "other-line-animals", name: "简笔四动物", source: "/assets/others/static/简笔四动物.png", thumbnail: "/assets/others/thumbs/简笔四动物.webp" },
  { id: "other-orange-star", name: "酸橙星星", source: "/assets/others/static/酸橙星星.png", thumbnail: "/assets/others/thumbs/酸橙星星.webp" },
  { id: "other-emoticon", name: "颜文字", source: "/assets/others/static/颜文字.png", thumbnail: "/assets/others/thumbs/颜文字.webp" },
  { id: "other-weasel", name: "鼬", source: "/assets/others/static/鼬.png", thumbnail: "/assets/others/thumbs/鼬.webp" }
];

export const stickerCategories: StickerCategory[] = [
  { id: "angelina", name: "安洁莉娜", assets: angelinaAssets },
  { id: "title", name: "标题", assets: titleAssets },
  { id: "other", name: "其他", assets: otherAssets }
];
