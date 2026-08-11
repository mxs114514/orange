"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ImagePlus, Scissors, X, ZoomIn, ZoomOut } from "lucide-react";
import Image from "next/image";
import { constrainCropFrame } from "@/lib/editor/crop";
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
  const stageElement = useRef<HTMLDivElement>(null);
  const cropFrame = useRef<import("fabric").Rect | null>(null);
  const cropUniformScaling = useRef<boolean | null>(null);
  const fabricCanvas = useRef<import("fabric").Canvas | null>(null);
  const fabricModule = useRef<typeof import("fabric") | null>(null);
  const layerZoomTimer = useRef<number | null>(null);
  const removePinchListeners = useRef<(() => void) | null>(null);
  const syncVersion = useRef(0);
  const editorDocument = useEditorStore((state) => state.document);
  const previewZoom = useEditorStore((state) => state.previewZoom);
  const selectedLayerId = useEditorStore((state) => state.selectedLayerId);
  const selectLayer = useEditorStore((state) => state.selectLayer);
  const updateLayer = useEditorStore((state) => state.updateLayer);
  const removeLayer = useEditorStore((state) => state.removeLayer);
  const setBaseImage = useEditorStore((state) => state.setBaseImage);
  const setPreviewZoom = useEditorStore((state) => state.setPreviewZoom);
  const cropCanvas = useEditorStore((state) => state.cropCanvas);
  const isCropping = useEditorStore((state) => state.isCropping);
  const setCropping = useEditorStore((state) => state.setCropping);
  const [canvasReady, setCanvasReady] = useState(false);
  const actionsRef = useRef({ selectLayer, updateLayer, removeLayer });
  const renderedDocumentRef = useRef(editorDocument);
  const hasBaseImage = editorDocument.layers.some((layer) => layer.assetKind === "upload");

  useEffect(() => {
    actionsRef.current = { selectLayer, updateLayer, removeLayer };
  }, [removeLayer, selectLayer, updateLayer]);

  const onBaseImageUpload = async (file: File | undefined) => {
    if (!file) return;
    if (cropFrame.current) removeCropFrame();
    if (!/image\/(png|jpeg|webp)/.test(file.type) || file.size > 25 * 1024 * 1024) {
      alert("请选择 25 MB 以内的 PNG、JPG 或 WebP 图片。");
      return;
    }
    const source = URL.createObjectURL(file);
    try {
      const size = await getImageNaturalSize(source);
      if (size.width < 64 || size.height < 64) {
        URL.revokeObjectURL(source);
        alert("请选择宽高不小于 64 像素的图片。");
        return;
      }
      setBaseImage(createBaseImageLayer({ source, name: file.name, ...size }), size);
      stageElement.current?.scrollTo({ left: 0, top: 0 });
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
        actionsRef.current.updateLayer(layerId, { scaleX: scale, scaleY: scale });
        layerZoomTimer.current = null;
      }, 1000);
    };

    async function initialize() {
      if (!canvasElement.current) return;
      const fabric = await import("fabric");
      if (cancelled) return;
      fabricModule.current = fabric;
      if (!fabricCanvas.current) {
        fabricCanvas.current = new fabric.Canvas(canvasElement.current, {
          preserveObjectStacking: true,
          selection: false,
          backgroundColor: "transparent",
        });
        setActiveFabricCanvas(fabricCanvas.current);
      }
      if (cancelled || !fabricCanvas.current) return;

      const canvas = fabricCanvas.current;
      const constrainCropFrameToCanvas = ({ target }: { target?: import("fabric").FabricObject }) => {
        const frame = cropFrame.current;
        if (!frame || target !== frame) return;
        const frameWidth = frame.width ?? 0;
        const frameHeight = frame.height ?? 0;
        if (!frameWidth || !frameHeight) return;

        const document = useEditorStore.getState().document;
        const constrained = constrainCropFrame(document, {
          left: frame.left ?? 0,
          top: frame.top ?? 0,
          width: frameWidth * (frame.scaleX ?? 1),
          height: frameHeight * (frame.scaleY ?? 1),
        });
        frame.set({
          left: constrained.left,
          top: constrained.top,
          scaleX: constrained.width / frameWidth,
          scaleY: constrained.height / frameHeight,
        });
        frame.setCoords();
        canvas.requestRenderAll();
      };
      canvas.on("object:moving", constrainCropFrameToCanvas);
      canvas.on("object:scaling", constrainCropFrameToCanvas);
      canvas.on("selection:created", ({ selected }) =>
        actionsRef.current.selectLayer((selected?.[0] as FabricLayer | undefined)?.layerId ?? null),
      );
      canvas.on("selection:updated", ({ selected }) =>
        actionsRef.current.selectLayer((selected?.[0] as FabricLayer | undefined)?.layerId ?? null),
      );
      canvas.on("selection:cleared", () => actionsRef.current.selectLayer(null));
      // 拖拽或缩放结束后只写入领域状态与撤销记录，当前 Fabric 对象保持不变。
      canvas.on("object:modified", ({ target }) => {
        const object = target as FabricLayer | undefined;
        if (!object?.layerId) return;
        if (object.layerAssetKind === "upload") return;
        const layer = useEditorStore.getState().document.layers.find((item) => item.id === object.layerId);
        if (layer?.assetKind === "upload") {
          object.set({
            left: layer.x,
            top: layer.y,
            scaleX: layer.scaleX,
            scaleY: layer.scaleY,
            angle: layer.rotation,
          });
          object.setCoords();
          return;
        }
        actionsRef.current.updateLayer(object.layerId, {
          x: object.left ?? 0,
          y: object.top ?? 0,
          scaleX: object.scaleX ?? 1,
          scaleY: object.scaleY ?? 1,
          rotation: object.angle ?? 0,
          opacity: object.opacity ?? 1,
        });
      });
      const scaleSelectedLayer = (nextScale: number) => {
        const object = canvas.getActiveObject() as FabricLayer | undefined;
        if (!object?.layerId || object.layerAssetKind === "upload") return false;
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
      setCanvasReady(true);
    }

    void initialize();
    return () => {
      cancelled = true;
      syncVersion.current += 1;
      if (layerZoomTimer.current) window.clearTimeout(layerZoomTimer.current);
      removePinchListeners.current?.();
      removePinchListeners.current = null;
      void fabricCanvas.current?.dispose();
      fabricCanvas.current = null;
      fabricModule.current = null;
      setActiveFabricCanvas(null);
    };
  }, []);

  useEffect(() => {
    const canvas = fabricCanvas.current;
    const fabric = fabricModule.current;
    if (!canvasReady || !canvas || !fabric) return;
    const version = ++syncVersion.current;
    void syncFabricCanvas(
      canvas,
      fabric,
      editorDocument,
      selectedLayerId,
      actionsRef.current.removeLayer,
      previewZoom,
      () => version === syncVersion.current,
      (id) => {
        const layer = useEditorStore.getState().document.layers.find((item) => item.id === id);
        if (layer?.assetKind === "sticker") actionsRef.current.updateLayer(id, { flipX: !layer.flipX });
      },
    ).then((applied) => {
      if (applied && version === syncVersion.current) renderedDocumentRef.current = editorDocument;
    });
  }, [canvasReady, editorDocument, previewZoom]);

  useEffect(() => {
    if (fabricCanvas.current && canvasReady)
      fitFabricCanvas(fabricCanvas.current, renderedDocumentRef.current, previewZoom);
  }, [canvasReady, previewZoom]);

  useEffect(() => {
    const onResize = () => {
      if (fabricCanvas.current)
        fitFabricCanvas(fabricCanvas.current, renderedDocumentRef.current, useEditorStore.getState().previewZoom);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const removeCropFrame = () => {
    const canvas = fabricCanvas.current;
    if (canvas && cropFrame.current) canvas.remove(cropFrame.current);
    if (canvas && cropUniformScaling.current !== null) canvas.uniformScaling = cropUniformScaling.current;
    cropFrame.current = null;
    cropUniformScaling.current = null;
    setCropping(false);
    canvas?.requestRenderAll();
  };

  const startCrop = () => {
    const canvas = fabricCanvas.current;
    const fabric = fabricModule.current;
    if (!canvas || !fabric || cropFrame.current || !editorDocument.layers.some((layer) => layer.assetKind === "upload"))
      return;
    canvas.discardActiveObject();
    cropUniformScaling.current = canvas.uniformScaling;
    canvas.uniformScaling = false;
    const frame = new fabric.Rect({
      left: 0,
      top: 0,
      width: editorDocument.width,
      height: editorDocument.height,
      fill: "rgba(255, 204, 73, 0.12)",
      stroke: "#ff8a3d",
      strokeWidth: 4,
      strokeUniform: true,
      borderColor: "#ff8a3d",
      borderScaleFactor: 2,
      cornerColor: "#fff4c7",
      cornerStrokeColor: "#b85c17",
      cornerSize: 14,
      transparentCorners: false,
      lockRotation: true,
      lockSkewingX: true,
      lockSkewingY: true,
      lockScalingFlip: true,
      minScaleLimit: 64 / Math.min(editorDocument.width, editorDocument.height),
      originX: "left",
      originY: "top",
    });
    frame.setControlsVisibility({
      tl: true,
      tr: true,
      bl: true,
      br: true,
      ml: true,
      mr: true,
      mt: true,
      mb: true,
      mtr: false,
    });
    cropFrame.current = frame;
    canvas.add(frame);
    canvas.setActiveObject(frame);
    setCropping(true);
    canvas.requestRenderAll();
  };

  const confirmCrop = () => {
    const frame = cropFrame.current;
    if (!frame) return;
    const constrained = constrainCropFrame(editorDocument, {
      left: frame.left ?? 0,
      top: frame.top ?? 0,
      width: (frame.width ?? 0) * (frame.scaleX ?? 1),
      height: (frame.height ?? 0) * (frame.scaleY ?? 1),
    });
    cropCanvas(constrained);
    removeCropFrame();
  };

  return (
    <>
      <div className="canvas-panel-heading">
        <div>
          <span className="canvas-step">01</span>
          <h2>上传背景图</h2>
        </div>
      </div>
      <div className="canvas-stage-shell">
        <div
          ref={stageElement}
          className={`canvas-stage ${hasBaseImage ? `canvas-${editorDocument.previewBackground}` : "canvas-empty-state"}`}
        >
          <canvas ref={canvasElement} aria-label="图片贴图编辑画布" />
          {!hasBaseImage && (
            <Image
              className="canvas-empty-illustration"
              src="/assets/empty-canvas-illustration.webp"
              alt="暂无待处理图片，请先上传一张吧"
              width={1024}
              height={1024}
            />
          )}
        </div>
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
        <output className="canvas-preview-zoom" aria-live="polite">
          {Math.round(previewZoom * 100)}%
        </output>
        <button
          type="button"
          aria-label="放大画布预览"
          title="放大画布预览 5%"
          onClick={() => setPreviewZoom(getNextPreviewZoom(previewZoom, 1))}
        >
          <ZoomIn size={17} />
        </button>
        <div className="canvas-crop-actions">
          {isCropping ? (
            <>
              <button type="button" onClick={removeCropFrame}>
                <X size={15} />
                取消
              </button>
              <button type="button" onClick={confirmCrop}>
                <Check size={15} />
                确认裁剪
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={startCrop}
              disabled={!editorDocument.layers.some((layer) => layer.assetKind === "upload")}
            >
              <Scissors size={15} />
              裁剪
            </button>
          )}
        </div>
      </div>
    </>
  );
}
