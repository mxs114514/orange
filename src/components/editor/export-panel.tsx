"use client";

import { Download, Redo2, Undo2 } from "lucide-react";
import { downloadOriginalSizePng } from "@/lib/export/png";
import { getActiveFabricCanvas } from "@/lib/fabric/canvas-adapter";
import { useEditorStore } from "@/store/editor-store";

// 导出面板复用当前 Fabric 实例，确保导出结果与用户正在查看的画布一致。
export function ExportPanel() {
  const editorDocument = useEditorStore((state) => state.document);
  const undo = useEditorStore((state) => state.undo);
  const redo = useEditorStore((state) => state.redo);
  const undoStack = useEditorStore((state) => state.undoStack);
  const redoStack = useEditorStore((state) => state.redoStack);
  // 文档尺寸即主图原始尺寸，导出不再提供额外倍率。
  const exportPng = () => {
    const canvas = getActiveFabricCanvas();
    if (canvas) downloadOriginalSizePng(canvas, "图片贴图作品.png");
  };
  return (
    <section className="panel export-panel">
      <div className="history-buttons">
        <button onClick={undo} disabled={!undoStack.length}>
          <Undo2 size={16} />
          上一步
        </button>
        <button onClick={redo} disabled={!redoStack.length}>
          <Redo2 size={16} />
          下一步
        </button>
      </div>
      <div className="export-copy">
        <p className="eyebrow">导出原图大小 PNG</p>
        <h2>保存作品</h2>
        <span>
          {editorDocument.width} × {editorDocument.height} px
        </span>
      </div>
      <div className="export-actions">
        <button className="primary-button" onClick={exportPng}>
          <Download size={16} />
          导出原图大小 PNG
        </button>
      </div>
    </section>
  );
}
