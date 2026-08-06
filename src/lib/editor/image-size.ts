type DecodedImage = {
  naturalWidth: number;
  naturalHeight: number;
  onload: ((event: Event) => void) | null;
  onerror: ((event: Event) => void) | null;
  src: string;
};

type ImageFactory = () => DecodedImage;

// 通过浏览器实际解码后的 naturalWidth / naturalHeight 获取背景图原始像素尺寸。
export function getImageNaturalSize(
  source: string,
  createImage: ImageFactory = () => new Image(),
): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const image = createImage();
    image.onload = () => {
      if (image.naturalWidth > 0 && image.naturalHeight > 0) {
        resolve({ width: image.naturalWidth, height: image.naturalHeight });
        return;
      }
      reject(new Error("无法读取图片尺寸"));
    };
    image.onerror = () => reject(new Error("无法读取图片尺寸"));
    image.src = source;
  });
}
