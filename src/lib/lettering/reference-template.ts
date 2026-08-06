// 参考模板输出文字位图的预估尺寸，供渲染器创建合适大小的离屏画布。
export type ArtTextBounds = { width: number; height: number; fontSize: number };

export function estimateArtTextBounds(text: string, canvasWidth: number, canvasHeight: number): ArtTextBounds {
  // 宽度上限固定为画布的 82%，长标题会降低字号而不是溢出画面。
  const characters = Array.from(text.trim() || " ");
  const maxWidth = canvasWidth * 0.82;
  const preferredFontSize = Math.min(canvasHeight * 0.34, canvasWidth * 0.19);
  const estimatedAdvance = preferredFontSize * 0.9;
  const fontSize = Math.min(preferredFontSize, maxWidth / Math.max(1, characters.length * 0.9));
  return {
    width: Math.min(maxWidth, Math.max(fontSize, characters.length * Math.min(estimatedAdvance, fontSize * 0.9))),
    height: fontSize * 1.55,
    fontSize
  };
}

export function stableSeed(value: string, seed: number) {
  // 文本内容参与哈希，使文字变动后生成不同但仍可复现的细节扰动。
  let hash = seed >>> 0;
  for (const character of value) {
    hash = Math.imul(hash ^ character.codePointAt(0)!, 16777619);
  }
  return hash >>> 0;
}
