/** 字形 PNG 解析后用于推导排版度量的基础信息。 */
export type GlyphImage = {
  width: number;
  height: number;
  alphaBounds: [number, number, number, number];
};

/** 浏览器运行时使用的单个字形变体。 */
export type GlyphVariant = GlyphImage & {
  id: string;
  file: string;
  centerX: number;
  baseline: number;
  emHeight: number;
  advance: number;
};

/** 字形清单的稳定公开结构，供 TypeScript 测试安全读取。 */
export type GlyphAtlasManifest = {
  version: number;
  loading: string;
  outputMode: string;
  runtimeColoring: boolean;
  glyphCount: number;
  variantCount: number;
  coverage: {
    chinese: number;
    latinDigitsAndSymbols: number;
    alternateLatin: number;
  };
  glyphs: Record<string, { variants: GlyphVariant[] }>;
};

/** 构建图集时可覆盖的输入目录与输出位置。 */
export type BuildGlyphAtlasOptions = {
  inputDirs?: string[];
  outputFile?: string;
  assetBase?: string;
  write?: boolean;
};

export function parsePng(buffer: Buffer): GlyphImage;
export function buildGlyphAtlas(options?: BuildGlyphAtlasOptions): Promise<{
  manifest: GlyphAtlasManifest;
  outputFile: string;
}>;
export function validateGlyphAtlas(options?: Omit<BuildGlyphAtlasOptions, "outputFile" | "write"> & {
  manifestFile?: string;
}): Promise<{
  glyphCount: number;
  manifestFile: string;
}>;
