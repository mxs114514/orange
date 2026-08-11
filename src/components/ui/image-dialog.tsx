"use client";

type ImageDialogProps = {
  open: boolean;
  onClose: () => void;
};

// 通用图片弹窗只承载一张提示图，点击任意位置即可关闭。
export function ImageDialog({ open, onClose }: ImageDialogProps) {
  if (!open) return null;

  return (
    <div
      className="image-dialog-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="图片正在导出中"
      onClick={onClose}
    >
      {/* 导出提示应立即展示原图，避免等待图片优化。 */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/assets/export-progress.webp" alt="图片正在导出中" />
    </div>
  );
}
