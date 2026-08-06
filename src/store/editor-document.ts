import type { EditorDocument, EditorLayer } from "@/types/editor";

export function createInitialDocument(): EditorDocument {
  // 图片合成从空画布开始，避免默认艺术字或点缀影响用户上传的背景图。
  return {
    width: 1600,
    height: 743,
    previewBackground: "transparent",
    layers: [],
  };
}

function copyLayer<T extends EditorLayer>(layer: T, id: string): T {
  // 副本向右下偏移，确保复制后能被立即辨识和拖拽。
  return { ...layer, id, name: `${layer.name} 副本`, x: layer.x + 32, y: layer.y + 32 };
}

export function duplicateLayer(document: EditorDocument, layerId: string): EditorDocument {
  const index = document.layers.findIndex((layer) => layer.id === layerId);
  if (index < 0) {
    return document;
  }
  const source = document.layers[index];
  // 自动点缀和唯一背景图都不能复制，避免破坏各自的文档不变量。
  if (source.type === "autoDecoration" || (source.type === "image" && source.assetKind === "upload")) {
    return document;
  }
  const duplicate = copyLayer(source, `${source.type}-${crypto.randomUUID()}`);
  const layers = [...document.layers];
  layers.splice(index + 1, 0, duplicate);
  return { ...document, layers };
}
