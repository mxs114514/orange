"use client";

import { useState } from "react";
import { ImagePlus, Upload } from "lucide-react";
import { stickerCategories } from "@/lib/assets/catalog";
import { createImageLayer } from "@/lib/editor/image-layer";
import { reportRumEvent } from "@/lib/monitoring/rum";
import { useEditorStore } from "@/store/editor-store";

// 素材库将内置贴图和用户上传图片统一转换为可独立编辑的图片图层。
export function AssetLibrary() {
  const addLayer = useEditorStore((state) => state.addLayer);
  const document = useEditorStore((state) => state.document);
  const isCropping = useEditorStore((state) => state.isCropping);
  const [activeCategoryId, setActiveCategoryId] = useState(stickerCategories[0].id);
  const activeCategory = stickerCategories.find((category) => category.id === activeCategoryId) ?? stickerCategories[0];
  // 素材库只创建贴图，背景图上传由画布中的独立入口负责。
  const addSticker = (source: string, name: string, sourceType: "内置贴图" | "自定义贴图", sourceDetail: string) => {
    addLayer(createImageLayer({ source, name, assetKind: "sticker", width: document.width, height: document.height }));
    reportRumEvent({ name: "添加贴图", ext1: sourceType, ext2: sourceDetail });
  };
  const onStickerUpload = (file: File | undefined) => {
    if (!file) return;
    // 限制格式和体积，避免不受支持的解码或过大的浏览器内存占用。
    if (!/image\/(png|jpeg|webp)/.test(file.type) || file.size > 25 * 1024 * 1024) {
      alert("请选择 25 MB 以内的 PNG、JPG 或 WebP 图片。");
      return;
    }
    addSticker(URL.createObjectURL(file), file.name, "自定义贴图", file.type);
  };
  return (
    <section className="panel assets">
      <div className="panel-heading">
        <div>
          <span className="panel-step">02</span>
          <h2>贴图素材</h2>
        </div>
        <span className="panel-heading-note">可重复添加</span>
      </div>
      <label className="upload-button" aria-disabled={isCropping}>
        <Upload size={16} />
        上传自定义贴图
        <input
          type="file"
          accept="image/png,image/jpeg,image/webp"
          disabled={isCropping}
          onChange={(event) => onStickerUpload(event.target.files?.[0])}
        />
      </label>
      <div className="asset-categories" role="tablist" aria-label="贴图分类">
        {stickerCategories.map((category) => (
          <button
            key={category.id}
            type="button"
            role="tab"
            aria-selected={category.id === activeCategoryId}
            className={category.id === activeCategoryId ? "is-active" : ""}
            onClick={() => setActiveCategoryId(category.id)}
            disabled={isCropping}
          >
            {category.name}
          </button>
        ))}
      </div>
      <div className="asset-grid">
        {activeCategory.assets.map((asset) => (
          <button key={asset.id} disabled={isCropping} onClick={() => addSticker(asset.source, asset.name, "内置贴图", activeCategoryId)}>
            <img src={asset.thumbnail} alt="" loading="lazy" decoding="async" />
            <span>{asset.name}</span>
          </button>
        ))}
      </div>
      <p className="hint">
        <ImagePlus size={14} />
        贴图可重复添加，并能在画布中独立调整。
      </p>
    </section>
  );
}
