// 单个字形变体描述其位图位置和用于排版的度量数据。
export type GlyphVariant = {
  id: string;
  file: string;
  width: number;
  height: number;
  centerX: number;
  baseline: number;
  emHeight: number;
  advance: number;
  alphaBounds: [number, number, number, number];
};

export type GlyphAtlas = {
  glyphs: Record<string, { variants: GlyphVariant[] }>;
};

export function normalizeAtlasManifest(value: unknown): GlyphAtlas {
  if (!value || typeof value !== "object" || !("glyphs" in value)) {
    return { glyphs: {} };
  }
  const glyphs = (value as { glyphs?: GlyphAtlas["glyphs"] }).glyphs;
  return { glyphs: glyphs && typeof glyphs === "object" ? glyphs : {} };
}

export function getGlyphMeta(atlas: GlyphAtlas, character: string): GlyphVariant | null {
  return atlas.glyphs[character]?.variants[0] ?? null;
}
