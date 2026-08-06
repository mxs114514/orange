"use client";

import { Eye, EyeOff, Lock, Unlock, Copy, Trash2, Sparkles } from "lucide-react";
import { getImageLayerKindLabel, isBaseImage } from "@/lib/editor/image-layer";
import { useEditorStore } from "@/store/editor-store";

// 图层面板以反向顺序展示堆叠关系：列表顶部即画布最上层对象。
export function LayerPanel() {
  const document = useEditorStore((state) => state.document);
  const selectedLayerId = useEditorStore((state) => state.selectedLayerId);
  const selectLayer = useEditorStore((state) => state.selectLayer);
  const updateLayer = useEditorStore((state) => state.updateLayer);
  const removeLayer = useEditorStore((state) => state.removeLayer);
  const duplicate = useEditorStore((state) => state.duplicateSelectedLayer);
  const selectedLayer = document.layers.find((layer) => layer.id === selectedLayerId);
  const canDuplicateSelectedLayer =
    Boolean(selectedLayer) && !(selectedLayer?.type === "image" && isBaseImage(selectedLayer));

  return (
    <aside className="panel layer-panel">
      <div className="panel-heading">
        <div>
          <h2>图层</h2>
        </div>
        <span>{document.layers.length}</span>
      </div>
      <div className="layer-list">
        {/* 复制数组后再反转，避免渲染过程意外修改状态中的图层顺序。 */}
        {[...document.layers].reverse().map((layer) => (
          <button
            key={layer.id}
            className={`layer-row ${layer.id === selectedLayerId ? "is-selected" : ""}`}
            onClick={() => selectLayer(layer.id)}
          >
            <span className="layer-swatch">
              {layer.type === "artText" ? "字" : layer.type === "image" ? "图" : <Sparkles size={15} />}
            </span>
            <span className="layer-name">
              <strong>{layer.name}</strong>
              <small>
                {layer.type === "autoDecoration"
                  ? "自动点缀"
                  : layer.type === "artText"
                    ? layer.text || "空文字"
                    : getImageLayerKindLabel(layer)}
              </small>
            </span>
            <span className="layer-icons" onClick={(event) => event.stopPropagation()}>
              <i onClick={() => updateLayer(layer.id, { visible: !layer.visible })}>
                {layer.visible ? <Eye size={15} /> : <EyeOff size={15} />}
              </i>
              <i onClick={() => updateLayer(layer.id, { locked: !layer.locked })}>
                {layer.locked ? <Lock size={14} /> : <Unlock size={14} />}
              </i>
            </span>
          </button>
        ))}
      </div>
      <div className="layer-actions">
        <button onClick={duplicate} disabled={!canDuplicateSelectedLayer}>
          <Copy size={15} />
          复制
        </button>
        <button
          className="danger"
          onClick={() => selectedLayerId && removeLayer(selectedLayerId)}
          disabled={!selectedLayerId}
        >
          <Trash2 size={15} />
          删除
        </button>
      </div>
    </aside>
  );
}
