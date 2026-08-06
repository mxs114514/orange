import { getGlyphMeta, normalizeAtlasManifest, type GlyphAtlas, type GlyphVariant } from "./glyph-atlas";
import { estimateArtTextBounds, stableSeed } from "./reference-template";
import type { ArtTextLayer } from "@/types/editor";

type RenderedArtText = { canvas: HTMLCanvasElement; width: number; height: number };

// 图集清单和解码后的字形图片均按浏览器会话缓存，避免每次拖拽重复请求。
let atlasPromise: Promise<GlyphAtlas> | null = null;
const imageCache = new Map<string, Promise<HTMLImageElement>>();

function loadAtlas() {
  // 图集不可用时返回空集合，后续逻辑会自动走字体绘制分支。
  if (!atlasPromise) {
    atlasPromise = fetch("/assets/font-atlas/runtime-glyph-index.json")
      .then((response) => (response.ok ? response.json() : { glyphs: {} }))
      .then(normalizeAtlasManifest)
      .catch(() => ({ glyphs: {} }));
  }
  return atlasPromise;
}

function loadImage(source: string) {
  // 清单兼容相对路径；缓存 Promise 可合并并发的同一字形加载请求。
  const normalized = source.replace(/^\.\//, "/");
  if (!imageCache.has(normalized)) {
    imageCache.set(
      normalized,
      new Promise((resolve, reject) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = reject;
        image.src = normalized;
      })
    );
  }
  return imageCache.get(normalized)!;
}

function random(seed: number) {
  let value = seed >>> 0;
  return () => {
    value += 0x6d2b79f5;
    let result = value;
    result = Math.imul(result ^ (result >>> 15), result | 1);
    result ^= result + Math.imul(result ^ (result >>> 7), result | 61);
    return ((result ^ (result >>> 14)) >>> 0) / 4294967296;
  };
}

function tintGlyph(image: HTMLImageElement, color: string) {
  // 字形图集保存为白色透明蒙版，使用 source-in 在运行时套用用户选色。
  const canvas = document.createElement("canvas");
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  const context = canvas.getContext("2d")!;
  context.drawImage(image, 0, 0);
  context.globalCompositeOperation = "source-in";
  context.fillStyle = color;
  context.fillRect(0, 0, canvas.width, canvas.height);
  return canvas;
}

function drawFlower(context: CanvasRenderingContext2D, x: number, y: number, size: number, color: string) {
  context.save();
  context.fillStyle = color;
  for (let index = 0; index < 5; index += 1) {
    const angle = (index / 5) * Math.PI * 2;
    context.beginPath();
    context.arc(x + Math.cos(angle) * size * 0.38, y + Math.sin(angle) * size * 0.38, size * 0.28, 0, Math.PI * 2);
    context.fill();
  }
  context.fillStyle = "#fff";
  context.beginPath();
  context.arc(x, y, size * 0.2, 0, Math.PI * 2);
  context.fill();
  context.restore();
}

function drawSwash(context: CanvasRenderingContext2D, startX: number, endX: number, y: number, color: string) {
  context.save();
  context.strokeStyle = color;
  context.lineWidth = 11;
  context.lineCap = "round";
  context.beginPath();
  context.moveTo(startX, y);
  context.bezierCurveTo(startX + (endX - startX) * 0.25, y + 28, endX - (endX - startX) * 0.2, y + 32, endX, y - 8);
  context.stroke();
  context.restore();
}

function glyphWidth(meta: GlyphVariant | null, fontSize: number) {
  return meta ? Math.max(fontSize * 0.58, (meta.advance / meta.emHeight) * fontSize) : fontSize * 0.92;
}

export async function renderArtText(layer: ArtTextLayer, canvasWidth: number, canvasHeight: number): Promise<RenderedArtText> {
  // 字形图集与字体并行准备；任一资源降级都不会阻断文字绘制。
  const [atlas] = await Promise.all([loadAtlas(), import("./font-loader").then(({ loadLetteringFonts }) => loadLetteringFonts())]);
  const bounds = estimateArtTextBounds(layer.text, canvasWidth, canvasHeight);
  const padding = Math.round(bounds.fontSize * 0.35);
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(bounds.width + padding * 2);
  canvas.height = Math.ceil(bounds.height + padding * 2);
  const context = canvas.getContext("2d", { alpha: true })!;
  const characters = Array.from(layer.text || " ");
  const glyphs = characters.map((character) => getGlyphMeta(atlas, character));
  // 先按字形步进计算总宽度，再整体压缩以满足参考模板的宽度限制。
  const totalAdvance = glyphs.reduce((total, meta) => total + glyphWidth(meta, bounds.fontSize), 0);
  const scale = Math.min(1, bounds.width / Math.max(bounds.fontSize, totalAdvance));
  const generator = random(stableSeed(layer.text, layer.seed));
  let cursor = padding + (bounds.width - totalAdvance * scale) / 2;
  const baseline = padding + bounds.fontSize * 1.06;

  if (layer.shadow) {
    context.save();
    context.globalAlpha = 0.26;
    context.filter = "blur(5px)";
    context.fillStyle = "#4b3020";
    context.font = `700 ${bounds.fontSize}px LongCang, cursive`;
    context.fillText(layer.text, padding + 7, baseline + 10);
    context.restore();
  }

  for (let index = 0; index < characters.length; index += 1) {
    const character = characters[index];
    const meta = glyphs[index];
    const advance = glyphWidth(meta, bounds.fontSize) * scale;
    const scaleY = 0.93 + generator() * 0.14;
    const rotation = (generator() - 0.5) * 0.09;
    context.save();
    context.translate(cursor + advance / 2, baseline - bounds.fontSize * 0.48);
    context.rotate(rotation);
    context.scale(1, scaleY);

    // 图集字形优先保留参考笔触；加载异常或缺字时退回浏览器字体。
    if (meta) {
      try {
        const image = await loadImage(meta.file);
        const targetHeight = bounds.fontSize;
        const targetWidth = (meta.width / meta.height) * targetHeight;
        if (layer.outline) {
          const outline = tintGlyph(image, "#d9f1fb");
          for (const [offsetX, offsetY] of [[-5, 0], [5, 0], [0, -5], [0, 5], [-4, -4], [4, 4]]) {
            context.drawImage(outline, -targetWidth / 2 + offsetX, -targetHeight / 2 + offsetY, targetWidth, targetHeight);
          }
        }
        context.drawImage(tintGlyph(image, layer.color), -targetWidth / 2, -targetHeight / 2, targetWidth, targetHeight);
      } catch {
        context.fillStyle = layer.color;
        context.font = `700 ${bounds.fontSize}px LongCang, cursive`;
        context.textAlign = "center";
        context.textBaseline = "middle";
        context.fillText(character, 0, 0);
      }
    } else {
      context.fillStyle = layer.color;
      context.font = `700 ${bounds.fontSize}px LongCang, Kalam, cursive`;
      context.textAlign = "center";
      context.textBaseline = "middle";
      if (layer.outline) {
        context.strokeStyle = "#d9f1fb";
        context.lineWidth = Math.max(4, bounds.fontSize * 0.035);
        context.strokeText(character, 0, 0);
      }
      context.fillText(character, 0, 0);
    }
    context.restore();
    cursor += advance;
  }

  drawFlower(context, padding + bounds.fontSize * 0.24, padding + bounds.fontSize * 0.15, bounds.fontSize * 0.16, layer.accentColor);
  drawSwash(context, padding + bounds.width * 0.12, padding + bounds.width * 0.48, baseline + bounds.fontSize * 0.18, layer.color);
  return { canvas, width: canvas.width, height: canvas.height };
}
