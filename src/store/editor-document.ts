import type { EditorDocument, EditorLayer } from "@/types/editor";

export function createInitialDocument(): EditorDocument {
  // 图片合成从空画布开始，避免默认艺术字或点缀影响用户上传的背景图。
  return {
    width: 1024,
    height: 1024,
    previewBackground: "transparent",
    layers: [],
  };
}
