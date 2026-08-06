"use client";

import { useEffect, useRef } from "react";
import { ImagePlus } from "lucide-react";
import { createBaseImageLayer } from "@/lib/editor/image-layer";
import { getImageNaturalSize } from "@/lib/editor/image-size";
import { fitFabricCanvas, setActiveFabricCanvas, syncFabricCanvas } from "@/lib/fabric/canvas-adapter";
import { useEditorStore } from "@/store/editor-store";

// 将声明式编辑器文档同步到 Fabric 画布，并把画布交互反写到 Zustand 状态。
export function CanvasEditor() {
  const canvasElement = useRef<HTMLCanvasElement>(null);
  const fabricCanvas = useRef<import("fabric").Canvas | null>(null);
  const editorDocument = useEditorStore((state) => state.document);
  const selectedLayerId = useEditorStore((state) => state.selectedLayerId);
  const selectLayer = useEditorStore((state) => state.selectLayer);
  const updateLayer = useEditorStore((state) => state.updateLayer);
  const removeLayer = useEditorStore((state) => state.removeLayer);
  const setBaseImage = useEditorStore((state) => state.setBaseImage);

  const onBaseImageUpload = async (file: File | undefined) => {
    if (!file) return;
    // 主图与贴图采用相同的格式和体积约束，避免浏览器解码不支持的文件。
    if (!/image\/(png|jpeg|webp)/.test(file.type) || file.size > 25 * 1024 * 1024) {
      alert("请选择 25 MB 以内的 PNG、JPG 或 WebP 图片。");
      return;
    }
    const source = URL.createObjectURL(file);
    try {
      const size = await getImageNaturalSize(source);
      setBaseImage(createBaseImageLayer({ source, name: file.name, ...size }), size);
    } catch {
      URL.revokeObjectURL(source);
      alert("无法读取该图片的尺寸，请更换图片后重试。");
    }
  };

  useEffect(() => {
    // Fabric 依赖浏览器 API，首次挂载时再动态加载，避免进入服务端组件图。
    let cancelled = false;
    async function initialize() {
      if (!canvasElement.current) return;
      const fabric = await import("fabric");
      if (!fabricCanvas.current) {
        fabricCanvas.current = new fabric.Canvas(canvasElement.current, { preserveObjectStacking: true, selection: false, backgroundColor: "rgba(0,0,0,0)" });
        setActiveFabricCanvas(fabricCanvas.current);
      }
      if (!cancelled && fabricCanvas.current) {
        // 同步会重建对象，先移除旧事件监听以防同一操作重复提交状态。
        fabricCanvas.current.off();
        await syncFabricCanvas(fabricCanvas.current, fabric, editorDocument, selectLayer, updateLayer, selectedLayerId, removeLayer);
      }
    }
    initialize();
    return () => { cancelled = true; };
  }, [editorDocument, removeLayer, selectLayer, selectedLayerId, updateLayer]);

  useEffect(() => {
    // CSS 尺寸随容器变化，内部坐标仍保持设计稿的固定尺寸。
    const onResize = () => {
      if (fabricCanvas.current) fitFabricCanvas(fabricCanvas.current, editorDocument);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [editorDocument]);

  useEffect(() => {
    // 组件卸载时释放 Fabric 的 DOM 与事件资源，并清空导出时使用的画布引用。
    return () => {
      void fabricCanvas.current?.dispose();
      setActiveFabricCanvas(null);
    };
  }, []);

  return (
    <div className={`canvas-stage canvas-${editorDocument.previewBackground}`}>
      <canvas ref={canvasElement} aria-label="图片贴图编辑画布" />
      <label className="canvas-upload-button">
        <ImagePlus size={16} />
        上传/替换主图
        <input type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => onBaseImageUpload(event.target.files?.[0])} />
      </label>
    </div>
  );
}
