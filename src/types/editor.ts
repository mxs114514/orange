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

export type ImageLayer = BaseLayer & {
  type: "image";
  source: string;
  assetKind: "upload" | "sticker";
};

// 可编辑文档只保存图片图层，上传图和内置贴图通过来源字段区分。
export type EditorLayer = ImageLayer;

// 编辑文档是可撤销、可重建画布的唯一业务数据来源。
export type EditorDocument = {
  width: number;
  height: number;
  previewBackground: "transparent" | "light" | "dark";
  layers: EditorLayer[];
};
