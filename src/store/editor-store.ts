"use client";

import { create } from "zustand";
import type { ArtTextLayer, EditorDocument, EditorLayer, ImageLayer } from "@/types/editor";
import { createInitialDocument, duplicateLayer } from "./editor-document";

type EditorSnapshot = {
  document: EditorDocument;
  previewZoom: number;
};

// 领域文档、当前选择和撤销栈共用一个状态源，避免画布与面板出现不同步。
type EditorState = {
  document: EditorDocument;
  selectedLayerId: string | null;
  previewZoom: number;
  undoStack: EditorSnapshot[];
  redoStack: EditorSnapshot[];
  setDocument: (document: EditorDocument, history?: boolean) => void;
  updateLayer: (id: string, patch: Partial<EditorLayer>) => void;
  addLayer: (layer: EditorLayer) => void;
  setBaseImage: (layer: ImageLayer, size?: Pick<EditorDocument, "width" | "height">) => void;
  setPreviewZoom: (zoom: number) => void;
  removeLayer: (id: string) => void;
  selectLayer: (id: string | null) => void;
  duplicateSelectedLayer: () => void;
  shuffleDecorations: () => void;
  undo: () => void;
  redo: () => void;
};

function cloneDocument(document: EditorDocument): EditorDocument {
  // 历史快照必须深拷贝，否则后续编辑会污染撤销记录。
  return structuredClone(document);
}

function createSnapshot(state: Pick<EditorState, "document" | "previewZoom">): EditorSnapshot {
  return { document: cloneDocument(state.document), previewZoom: state.previewZoom };
}

function resolveSelectedLayerId(document: EditorDocument, currentId: string | null): string | null {
  // 回退后的选择若已不存在，则选择文档最上层，避免 Fabric 选中空对象。
  if (currentId && document.layers.some((layer) => layer.id === currentId)) return currentId;
  return document.layers.at(-1)?.id ?? null;
}

export const useEditorStore = create<EditorState>((set, get) => ({
  document: createInitialDocument(),
  selectedLayerId: null,
  previewZoom: 1,
  undoStack: [],
  redoStack: [],
  // 所有可撤销编辑统一经此入口，历史最多保留最近 30 个版本。
  setDocument: (document, history = true) => {
    const state = get();
    set({
      document,
      undoStack: history ? [...state.undoStack.slice(-29), createSnapshot(state)] : state.undoStack,
      redoStack: history ? [] : state.redoStack,
    });
  },
  updateLayer: (id, patch) => {
    const state = get();
    const targetLayer = state.document.layers.find((layer) => layer.id === id);
    const textStylePatch = patch as Partial<ArtTextLayer>;
    const shouldSyncDecorationColors =
      targetLayer?.type === "artText" &&
      (textStylePatch.color !== undefined || textStylePatch.accentColor !== undefined);
    const primaryColor = textStylePatch.color ?? (targetLayer?.type === "artText" ? targetLayer.color : "");
    const accentColor = textStylePatch.accentColor ?? (targetLayer?.type === "artText" ? targetLayer.accentColor : "");
    const document = {
      ...state.document,
      // 艺术字是自动点缀的配色源；主色同时替代原先独立的天空色，保持两层统一。
      layers: state.document.layers.map((layer) => {
        if (layer.id === id) return { ...layer, ...patch } as EditorLayer;
        if (shouldSyncDecorationColors && layer.type === "autoDecoration") {
          return { ...layer, primaryColor, skyColor: primaryColor, accentColor };
        }
        return layer;
      }),
    };
    get().setDocument(document);
  },
  addLayer: (layer) => {
    // 背景图只能存在一张，通用入口收到背景图时也统一走替换逻辑。
    if (layer.type === "image" && layer.assetKind === "upload") {
      get().setBaseImage(layer);
      return;
    }
    const state = get();
    get().setDocument({ ...state.document, layers: [...state.document.layers, layer] });
    set({ selectedLayerId: layer.id });
  },
  setBaseImage: (layer, size) => {
    const state = get();
    const document = {
      ...state.document,
      // 新背景图代表一张新作品，尺寸与图层都以它为准，不保留旧贴图。
      width: size?.width ?? state.document.width,
      height: size?.height ?? state.document.height,
      layers: [layer],
    };
    get().setDocument(document);
    // 新背景图有新的自动适配比例，因此从 100% 的预览倍率重新开始。
    set({ selectedLayerId: layer.id, previewZoom: 1 });
  },
  setPreviewZoom: (previewZoom) => {
    const state = get();
    if (previewZoom === state.previewZoom) return;
    set({
      previewZoom,
      undoStack: [...state.undoStack.slice(-29), createSnapshot(state)],
      redoStack: [],
    });
  },
  // 所有图层均可删除；删除后优先选择原位置的下一层，避免操作上下文丢失。
  removeLayer: (id) => {
    const state = get();
    const index = state.document.layers.findIndex((item) => item.id === id);
    if (index < 0) return;
    const layers = state.document.layers.filter((item) => item.id !== id);
    get().setDocument({ ...state.document, layers });
    set({ selectedLayerId: layers[index]?.id ?? layers[index - 1]?.id ?? null });
  },
  selectLayer: (selectedLayerId) => set({ selectedLayerId }),
  duplicateSelectedLayer: () => {
    const state = get();
    if (!state.selectedLayerId) return;
    const document = duplicateLayer(state.document, state.selectedLayerId);
    if (document !== state.document) {
      get().setDocument(document);
      set({ selectedLayerId: document.layers.at(-1)?.id ?? null });
    }
  },
  // 只更换种子即可生成另一套可复现的装饰布局。
  shuffleDecorations: () => {
    const state = get();
    const document = {
      ...state.document,
      layers: state.document.layers.map((layer) =>
        layer.type === "autoDecoration" ? { ...layer, seed: Math.floor(Math.random() * 2 ** 31) } : layer,
      ),
    };
    get().setDocument(document);
  },
  // 撤销和重做交换当前快照与目标栈顶，保持两个栈的对称性。
  undo: () => {
    const state = get();
    const previous = state.undoStack.at(-1);
    if (!previous) return;
    set({
      document: previous.document,
      previewZoom: previous.previewZoom,
      selectedLayerId: resolveSelectedLayerId(previous.document, state.selectedLayerId),
      undoStack: state.undoStack.slice(0, -1),
      redoStack: [...state.redoStack, createSnapshot(state)],
    });
  },
  redo: () => {
    const state = get();
    const next = state.redoStack.at(-1);
    if (!next) return;
    set({
      document: next.document,
      previewZoom: next.previewZoom,
      selectedLayerId: resolveSelectedLayerId(next.document, state.selectedLayerId),
      redoStack: state.redoStack.slice(0, -1),
      undoStack: [...state.undoStack, createSnapshot(state)],
    });
  },
}));
