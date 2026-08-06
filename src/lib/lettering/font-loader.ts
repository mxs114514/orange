// 字体加载 Promise 被缓存，多个重绘请求只会注册一次本地字体。
let ready: Promise<void> | null = null;

export function loadLetteringFonts() {
  if (ready) return ready;
  ready = Promise.all([
    new FontFace("LongCang", "url(/fonts/LongCang-Regular.ttf)"),
    new FontFace("Kalam", "url(/fonts/Kalam-Bold.ttf)")
  ])
    .then((fonts) => {
      fonts.forEach((font) => document.fonts.add(font));
    })
    .catch(() => undefined);
  return ready;
}
