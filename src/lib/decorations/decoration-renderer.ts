import type { Rect } from "@/types/editor";
import type { AutoDecorationLayer } from "@/types/editor";

// 点缀图形以少量基础形状组合，便于在不同画布比例下保持统一风格。
export type DecorationKind = "star" | "outline-star" | "sparkle" | "ring" | "dots";

export type DecorationPlanItem = {
  kind: DecorationKind;
  x: number;
  y: number;
  radius: number;
  rotation: number;
  colorIndex: number;
};

function randomFromSeed(seed: number) {
  // 使用确定性伪随机数，使相同种子可稳定复现同一套装饰方案。
  let value = seed >>> 0;
  return () => {
    value += 0x6d2b79f5;
    let result = value;
    result = Math.imul(result ^ (result >>> 15), result | 1);
    result ^= result + Math.imul(result ^ (result >>> 7), result | 61);
    return ((result ^ (result >>> 14)) >>> 0) / 4294967296;
  };
}

function hitsProtectedArea(x: number, y: number, radius: number, bounds: Rect[]) {
  // 以点缀的包围圆检测碰撞，留出比文字边界更宽松的视觉间距。
  return bounds.some(
    (rect) =>
      x + radius >= rect.left &&
      x - radius <= rect.right &&
      y + radius >= rect.top &&
      y - radius <= rect.bottom
  );
}

export function generateDecorationPlan(
  width: number,
  height: number,
  seed: number,
  density: number,
  protectedBounds: Rect[]
): DecorationPlanItem[] {
  // 候选点沿画布边缘分布，随机打乱后再按密度取用，避免装饰集中在某一角。
  const random = randomFromSeed(seed ^ 0xa71f23d);
  const base = Math.min(width, height);
  const target = Math.round(8 + Math.max(0, Math.min(100, density)) * 0.23);
  const candidates = [
    [0.055, 0.18], [0.12, 0.11], [0.2, 0.17], [0.29, 0.08], [0.4, 0.13], [0.51, 0.075],
    [0.61, 0.14], [0.72, 0.09], [0.82, 0.15], [0.93, 0.1], [0.965, 0.28], [0.045, 0.34],
    [0.08, 0.48], [0.045, 0.64], [0.105, 0.75], [0.2, 0.78], [0.31, 0.72], [0.42, 0.79],
    [0.55, 0.73], [0.67, 0.78], [0.79, 0.72], [0.89, 0.78], [0.96, 0.65], [0.92, 0.49], [0.86, 0.34]
  ];

  for (let index = candidates.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(random() * (index + 1));
    [candidates[index], candidates[swap]] = [candidates[swap], candidates[index]];
  }

  const kinds: DecorationKind[] = ["star", "outline-star", "sparkle", "ring", "dots"];
  const plan: DecorationPlanItem[] = [];
  for (const candidate of candidates) {
    if (plan.length >= target) break;
    const radius = base * (0.014 + random() * 0.025);
    const x = candidate[0] * width;
    const y = candidate[1] * height;
    if (hitsProtectedArea(x, y, radius * 1.4, protectedBounds)) continue;
    plan.push({
      kind: kinds[Math.floor(random() * kinds.length)],
      x,
      y,
      radius,
      rotation: random() * Math.PI,
      colorIndex: Math.floor(random() * 4)
    });
  }
  return plan;
}

function drawStar(context: CanvasRenderingContext2D, x: number, y: number, radius: number, color: string, rotation: number, outlined: boolean) {
  // 交替内外半径构成五角星；同一轮廓既可填充也可只描边。
  context.save();
  context.translate(x, y);
  context.rotate(rotation);
  context.beginPath();
  for (let index = 0; index < 10; index += 1) {
    const angle = -Math.PI / 2 + (index * Math.PI) / 5;
    const distance = index % 2 === 0 ? radius : radius * 0.45;
    const pointX = Math.cos(angle) * distance;
    const pointY = Math.sin(angle) * distance;
    if (index === 0) context.moveTo(pointX, pointY);
    else context.lineTo(pointX, pointY);
  }
  context.closePath();
  if (outlined) {
    context.strokeStyle = color;
    context.lineWidth = Math.max(2, radius * 0.18);
    context.stroke();
  } else {
    context.fillStyle = color;
    context.fill();
  }
  context.restore();
}

export function renderDecorations(layer: AutoDecorationLayer, width: number, height: number, protectedBounds: Rect[]) {
  // 先离屏绘制整套点缀，再作为单个 Fabric 图片对象加入画布，降低交互成本。
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d", { alpha: true })!;
  const palette = [layer.primaryColor, layer.skyColor, layer.accentColor, "#ffffff"];
  for (const item of generateDecorationPlan(width, height, layer.seed, layer.density, protectedBounds)) {
    const color = palette[item.colorIndex];
    if (item.kind === "star" || item.kind === "outline-star") {
      drawStar(context, item.x, item.y, item.radius, color, item.rotation, item.kind === "outline-star");
    } else if (item.kind === "sparkle") {
      context.save();
      context.strokeStyle = color;
      context.lineWidth = Math.max(2, item.radius * 0.22);
      context.lineCap = "round";
      context.translate(item.x, item.y);
      context.rotate(item.rotation);
      context.beginPath();
      context.moveTo(-item.radius, 0); context.lineTo(item.radius, 0);
      context.moveTo(0, -item.radius); context.lineTo(0, item.radius);
      context.stroke();
      context.restore();
    } else if (item.kind === "ring") {
      context.save(); context.strokeStyle = color; context.lineWidth = Math.max(2, item.radius * 0.16);
      context.beginPath(); context.arc(item.x, item.y, item.radius * 0.75, 0, Math.PI * 2); context.stroke(); context.restore();
    } else {
      context.save(); context.fillStyle = color;
      for (let dot = 0; dot < 4; dot += 1) {
        const angle = item.rotation + (dot * Math.PI) / 2;
        context.beginPath(); context.arc(item.x + Math.cos(angle) * item.radius * 0.55, item.y + Math.sin(angle) * item.radius * 0.55, item.radius * 0.16, 0, Math.PI * 2); context.fill();
      }
      context.restore();
    }
  }
  return canvas;
}
