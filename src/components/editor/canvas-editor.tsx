"use client";

import { useEffect, useRef } from "react";
import { ImagePlus, ZoomIn, ZoomOut } from "lucide-react";
import { createBaseImageLayer } from "@/lib/editor/image-layer";
import { getImageNaturalSize } from "@/lib/editor/image-size";
import { getNextLayerScale, getNextPreviewZoom } from "@/lib/editor/zoom";
import { fitFabricCanvas, setActiveFabricCanvas, syncFabricCanvas } from "@/lib/fabric/canvas-adapter";
import type { FabricLayer } from "@/lib/fabric/layer-factory";
import { getImageSizeBucket, reportRumEvent } from "@/lib/monitoring/rum";
import { useEditorStore } from "@/store/editor-store";

// 将领域文档同步到 Fabric 画布；滚轮与双指只缩放当前选中的图层。
export function CanvasEditor() {
  const canvasElement = useRef<HTMLCanvasElement>(null);
  const fabricCanvas = useRef<import("fabric").Canvas | null>(null);
  const layerZoomTimer = useRef<number | null>(null);
  const removePinchListeners = useRef<(() => void) | null>(null);
  const editorDocument = useEditorStore((state) => state.document);
  const previewZoom = useEditorStore((state) => state.previewZoom);
  const selectedLayerId = useEditorStore((state) => state.selectedLayerId);
  const selectLayer = useEditorStore((state) => state.selectLayer);
  const updateLayer = useEditorStore((state) => state.updateLayer);
  const removeLayer = useEditorStore((state) => state.removeLayer);
  const setBaseImage = useEditorStore((state) => state.setBaseImage);
  const setPreviewZoom = useEditorStore((state) => state.setPreviewZoom);

  const onBaseImageUpload = async (file: File | undefined) => {
    if (!file) return;
    if (!/image\/(png|jpeg|webp)/.test(file.type) || file.size > 25 * 1024 * 1024) {
      alert("请选择 25 MB 以内的 PNG、JPG 或 WebP 图片。");
      return;
    }
    const source = URL.createObjectURL(file);
    try {
      const size = await getImageNaturalSize(source);
      setBaseImage(createBaseImageLayer({ source, name: file.name, ...size }), size);
      reportRumEvent({
        name: "上传背景图",
        ext1: file.type,
        ext2: getImageSizeBucket(size.width, size.height),
      });
    } catch {
      URL.revokeObjectURL(source);
      alert("无法读取该图片的尺寸，请更换图片后重试。");
    }
  };

  useEffect(() => {
    let cancelled = false;
    const commitLayerScale = (layerId: string, scale: number) => {
      if (layerZoomTimer.current) window.clearTimeout(layerZoomTimer.current);
      layerZoomTimer.current = window.setTimeout(() => {
        updateLayer(layerId, { scaleX: scale, scaleY: scale });
        layerZoomTimer.current = null;
      }, 1000);
    };

    async function initialize() {
      if (!canvasElement.current) return;
      const fabric = await import("fabric");
      if (!fabricCanvas.current) {
        fabricCanvas.current = new fabric.Canvas(canvasElement.current, {
          preserveObjectStacking: true,
          selection: false,
          backgroundColor: "#fff",
        });
        setActiveFabricCanvas(fabricCanvas.current);
      }
      if (cancelled || !fabricCanvas.current) return;

      removePinchListeners.current?.();
      removePinchListeners.current = null;
      fabricCanvas.current.off();
      await syncFabricCanvas(
        fabricCanvas.current,
        fabric,
        editorDocument,
        selectLayer,
        updateLayer,
        selectedLayerId,
        removeLayer,
        useEditorStore.getState().previewZoom,
      );
      if (cancelled || !fabricCanvas.current) return;

      const canvas = fabricCanvas.current;
      const scaleSelectedLayer = (nextScale: number) => {
        const object = canvas.getActiveObject() as FabricLayer | undefined;
        if (!object?.layerId) return false;
        object.set({ scaleX: nextScale, scaleY: nextScale });
        canvas.requestRenderAll();
        commitLayerScale(object.layerId, nextScale);
        return true;
      };

      canvas.on("mouse:wheel", ({ e }) => {
        const wheelEvent = e as WheelEvent;
        const object = canvas.getActiveObject() as FabricLayer | undefined;
        if (!object?.layerId) return;
        wheelEvent.preventDefault();
        wheelEvent.stopPropagation();
        scaleSelectedLayer(getNextLayerScale(Math.max(object.scaleX ?? 1, object.scaleY ?? 1), wheelEvent.deltaY));
      });

      const pointers = new Map<number, { x: number; y: number }>();
      let pinchStart: { distance: number; scale: number } | null = null;
      const getDistance = () => {
        const [first, second] = [...pointers.values()];
        return first && second ? Math.hypot(first.x - second.x, first.y - second.y) : 0;
      };
      const onPointerDown = (event: PointerEvent) => {
        pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
        if (pointers.size !== 2) return;
        const object = canvas.getActiveObject() as FabricLayer | undefined;
        if (!object?.layerId) return;
        pinchStart = { distance: getDistance(), scale: Math.max(object.scaleX ?? 1, object.scaleY ?? 1) };
      };
      const onPointerMove = (event: PointerEvent) => {
        if (!pointers.has(event.pointerId)) return;
        pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
        if (!pinchStart || pointers.size !== 2 || !pinchStart.distance) return;
        const distance = getDistance();
        if (!distance) return;
        event.preventDefault();
        const simulatedWheelDelta = -500 * Math.log(distance / pinchStart.distance);
        scaleSelectedLayer(getNextLayerScale(pinchStart.scale, simulatedWheelDelta));
      };
      const onPointerEnd = (event: PointerEvent) => {
        pointers.delete(event.pointerId);
        if (pointers.size < 2) pinchStart = null;
      };
      const target = canvas.upperCanvasEl;
      target.addEventListener("pointerdown", onPointerDown);
      target.addEventListener("pointermove", onPointerMove, { passive: false });
      target.addEventListener("pointerup", onPointerEnd);
      target.addEventListener("pointercancel", onPointerEnd);
      removePinchListeners.current = () => {
        target.removeEventListener("pointerdown", onPointerDown);
        target.removeEventListener("pointermove", onPointerMove);
        target.removeEventListener("pointerup", onPointerEnd);
        target.removeEventListener("pointercancel", onPointerEnd);
      };
    }

    void initialize();
    return () => {
      cancelled = true;
      removePinchListeners.current?.();
    };
  }, [editorDocument, removeLayer, selectLayer, selectedLayerId, updateLayer]);

  useEffect(() => {
    if (fabricCanvas.current) fitFabricCanvas(fabricCanvas.current, editorDocument, previewZoom);
  }, [editorDocument, previewZoom]);

  useEffect(() => {
    const onResize = () => {
      if (fabricCanvas.current)
        fitFabricCanvas(fabricCanvas.current, editorDocument, useEditorStore.getState().previewZoom);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [editorDocument]);

  useEffect(() => {
    return () => {
      if (layerZoomTimer.current) window.clearTimeout(layerZoomTimer.current);
      removePinchListeners.current?.();
      void fabricCanvas.current?.dispose();
      setActiveFabricCanvas(null);
    };
  }, []);

  return (
    <>
      <div className={`canvas-stage canvas-${editorDocument.previewBackground}`}>
        <canvas ref={canvasElement} aria-label="图片贴图编辑画布" />
        <label className="canvas-upload-button">
          <ImagePlus size={16} />
          上传/替换背景图
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={(event) => onBaseImageUpload(event.target.files?.[0])}
          />
        </label>
      </div>
      <div className="canvas-preview-controls" aria-label="画布预览缩放">
        <button
          type="button"
          aria-label="缩小画布预览"
          title="缩小画布预览 5%"
          onClick={() => setPreviewZoom(getNextPreviewZoom(previewZoom, -1))}
        >
          <ZoomOut size={17} />
        </button>
        <button
          type="button"
          aria-label="放大画布预览"
          title="放大画布预览 5%"
          onClick={() => setPreviewZoom(getNextPreviewZoom(previewZoom, 1))}
        >
          <ZoomIn size={17} />
        </button>
      </div>
    </>
  );
}
