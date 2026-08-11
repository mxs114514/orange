// 所有图层共享的 Fabric 变换属性，坐标以设计画布的中心定位系统为准。
export type Transform = {
  x: number;
  y: number;
  scaleX: number;
  scaleY: number;
  rotation: number;
  opacity: number;
};

// 基础图层补充编辑器层面的身份、显示和锁定状态。
export type BaseLayer = Transform & {
  id: string;
  name: string;
  visible: boolean;
  locked: boolean;
};

type ImageLayerBase = BaseLayer & {
  type: "image";
  source: string;
};

// 背景图保存原始资源的可见区域，裁剪只更新这些坐标而不改写图片像素。
export type BaseImageLayer = ImageLayerBase & {
  assetKind: "upload";
  cropX: number;
  cropY: number;
  cropWidth: number;
  cropHeight: number;
};

// 贴图保留完整资源，并可独立进行左右镜像。
export type StickerImageLayer = ImageLayerBase & {
  assetKind: "sticker";
  flipX: boolean;
};

// 兼容既有文档与测试构造器；新建背景和贴图始终由工厂填充对应字段。
export type ImageLayer = ImageLayerBase & {
  assetKind: "upload" | "sticker";
  cropX?: number;
  cropY?: number;
  cropWidth?: number;
  cropHeight?: number;
  flipX?: boolean;
};

// 可编辑文档只保存背景图和贴图，两者通过 assetKind 形成可收窄的联合类型。
export type EditorLayer = ImageLayer;

// 编辑文档是可撤销、可重建画布的唯一业务数据来源。
export type EditorDocument = {
  width: number;
  height: number;
  previewBackground: "transparent" | "light" | "dark";
  layers: EditorLayer[];
};
