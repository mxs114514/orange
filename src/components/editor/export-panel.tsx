"use client";

import { useState } from "react";
import { Download, Redo2, Undo2 } from "lucide-react";
import { ImageDialog } from "@/components/ui/image-dialog";
import { SaveImageDialog } from "@/components/ui/save-image-dialog";
import { createOriginalSizePngBlob, createPngDataUrl, downloadPngBlob, isMobileSaveBrowser } from "@/lib/export/png";
import { getActiveFabricCanvas } from "@/lib/fabric/canvas-adapter";
import { getImageSizeBucket, getLayerCountBucket, reportRumEvent, reportRumTime } from "@/lib/monitoring/rum";
import { useEditorStore } from "@/store/editor-store";

const exportFilename = "图片贴图作品.png";

type MobileSaveImage = {
  blob: Blob;
  dataUrl: string;
};

// 导出面板复用当前 Fabric 实例，确保导出结果与用户正在查看的画布一致。
export function ExportPanel() {
  const editorDocument = useEditorStore((state) => state.document);
  const undo = useEditorStore((state) => state.undo);
  const redo = useEditorStore((state) => state.redo);
  const undoStack = useEditorStore((state) => state.undoStack);
  const redoStack = useEditorStore((state) => state.redoStack);
  const isCropping = useEditorStore((state) => state.isCropping);
  const [isExporting, setIsExporting] = useState(false);
  const [saveImage, setSaveImage] = useState<MobileSaveImage | null>(null);
  // 文档尺寸即背景图原始尺寸，导出不再提供额外倍率。
  const exportPng = async () => {
    setIsExporting(true);
    const canvas = getActiveFabricCanvas();
    const imageSize = getImageSizeBucket(editorDocument.width, editorDocument.height);
    const layerCount = getLayerCountBucket(editorDocument.layers.length);
    reportRumEvent({ name: "开始导出PNG", ext1: imageSize, ext2: layerCount });

    if (!canvas) {
      reportRumEvent({ name: "导出PNG失败", ext1: "画布未就绪", ext2: imageSize, ext3: layerCount });
      setIsExporting(false);
      return;
    }

    const startedAt = performance.now();
    try {
      const blob = await createOriginalSizePngBlob(canvas);
      if (isMobileSaveBrowser()) {
        const dataUrl = await createPngDataUrl(blob);
        setSaveImage({ blob, dataUrl });
      } else {
        downloadPngBlob(blob, exportFilename);
      }
      const duration = Math.round(performance.now() - startedAt);
      reportRumEvent({ name: "导出PNG完成", ext1: imageSize, ext2: layerCount });
      reportRumTime({ name: "导出PNG耗时", duration, ext1: imageSize, ext2: layerCount });
    } catch (error) {
      const failureType = error instanceof DOMException ? error.name : "生成图片失败";
      reportRumEvent({ name: "导出PNG失败", ext1: failureType, ext2: imageSize, ext3: layerCount });
      alert("导出失败，请检查图片后重试。");
    } finally {
      setIsExporting(false);
    }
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
        <h2>保存作品</h2>
        <span>
          {editorDocument.width} × {editorDocument.height} px · 当前尺寸
        </span>
      </div>
      <div className="export-actions">
        <button className="primary-button export-png-button" onClick={exportPng} disabled={isCropping || isExporting}>
          <span className="export-png-button-icon" aria-hidden="true"><Download size={19} /></span>
          <span className="export-png-button-copy">
            <strong>{isExporting ? "正在生成图片" : "导出 PNG"}</strong>
            <small>原始尺寸 PNG · 无水印</small>
          </span>
        </button>
      </div>
      <ImageDialog open={isExporting} onClose={() => setIsExporting(false)} />
      <SaveImageDialog image={saveImage} filename={exportFilename} onClose={() => setSaveImage(null)} />
    </section>
  );
}
