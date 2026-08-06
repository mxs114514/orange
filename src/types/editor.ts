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

export type ArtTextLayer = BaseLayer & {
  type: "artText";
  text: string;
  color: string;
  accentColor: string;
  outline: boolean;
  shadow: boolean;
  density: number;
  seed: number;
};

export type ImageLayer = BaseLayer & {
  type: "image";
  source: string;
  assetKind: "upload" | "sticker";
};

export type AutoDecorationLayer = BaseLayer & {
  type: "autoDecoration";
  seed: number;
  density: number;
  primaryColor: string;
  accentColor: string;
  skyColor: string;
};

// 可编辑文档通过可辨识联合区分三种渲染策略。
export type EditorLayer = ArtTextLayer | ImageLayer | AutoDecorationLayer;

// 编辑文档是可撤销、可重建画布的唯一业务数据来源。
export type EditorDocument = {
  width: number;
  height: number;
  previewBackground: "transparent" | "light" | "dark";
  layers: EditorLayer[];
};

// 装饰渲染使用的轴对齐保护区域，避免点缀遮挡艺术字主体。
export type Rect = {
  left: number;
  top: number;
  right: number;
  bottom: number;
};
