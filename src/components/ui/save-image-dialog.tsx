"use client";

import { useMemo, useState } from "react";
import { downloadPngBlob } from "@/lib/export/png";

type MobileSaveImage = {
  blob: Blob;
  dataUrl: string;
};

type SaveImageDialogProps = {
  image: MobileSaveImage | null;
  filename: string;
  onClose: () => void;
};

type SaveImageDialogContentProps = {
  image: MobileSaveImage;
  filename: string;
  onClose: () => void;
};

function canShareArtworkFile(file: File | null) {
  if (!file || !navigator.canShare) return false;
  try {
    return navigator.canShare({ files: [file] });
  } catch {
    return false;
  }
}

export function SaveImageDialog({ image, filename, onClose }: SaveImageDialogProps) {
  if (!image) return null;

  return <SaveImageDialogContent image={image} filename={filename} onClose={onClose} />;
}

function SaveImageDialogContent({ image, filename, onClose }: SaveImageDialogContentProps) {
  const [shareError, setShareError] = useState("");
  const file = useMemo(() => {
    try {
      return new File([image.blob], filename, { type: image.blob.type || "image/png" });
    } catch {
      return null;
    }
  }, [filename, image.blob]);

  const canShare = canShareArtworkFile(file);
  const shareImage = async () => {
    if (!file || !canShare) return;
    try {
      await navigator.share({ files: [file], title: filename });
      onClose();
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setShareError("无法调用系统保存，请打开原图后长按保存。");
    }
  };

  return (
    <div className="save-image-dialog-backdrop" role="dialog" aria-modal="true" aria-label="保存图片" onClick={onClose}>
      <section className="save-image-dialog" onClick={(event) => event.stopPropagation()}>
        <h2>图片已经生成</h2>
        {/* data: URL 会保留完整图像数据，供微信、QQ 和夸克等浏览器长按保存。 */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={image.dataUrl} alt="已生成的成品图片，可长按保存" />
        <p>请依次尝试长按图片保存,分享,下载,如都不行只能用电脑操作喵。</p>
        <div className="save-image-dialog-actions">
          {canShare ? (
            <button type="button" className="primary-button" onClick={shareImage}>
              保存到手机 / 分享
            </button>
          ) : null}
          <button type="button" className="secondary-button" onClick={() => downloadPngBlob(image.blob, filename)}>
            下载图片
          </button>
          <button type="button" className="secondary-button" onClick={onClose}>
            完成
          </button>
        </div>
        {shareError ? <p className="save-image-dialog-error">{shareError}</p> : null}
      </section>
    </div>
  );
}
