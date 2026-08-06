import { describe, expect, it } from "vitest";
import { getGlyphMeta, normalizeAtlasManifest } from "../glyph-atlas";

// 图集查询缺字时必须显式返回空值，以便渲染器安全回退到字体绘制。
describe("glyph atlas", () => {
  const atlas = normalizeAtlasManifest({
    glyphs: {
      你: {
        variants: [
          {
            id: "cn-001",
            file: "/assets/font-atlas/U+4F60.png",
            width: 125,
            height: 125,
            centerX: 62.5,
            baseline: 110,
            emHeight: 90,
            advance: 92,
            alphaBounds: [12, 18, 106, 108]
          }
        ]
      }
    }
  });

  it("returns a mapped atlas glyph", () => {
    expect(getGlyphMeta(atlas, "你")).toMatchObject({
      file: "/assets/font-atlas/U+4F60.png",
      advance: 92
    });
  });

  it("returns null for a missing character so the renderer can use a fallback font", () => {
    expect(getGlyphMeta(atlas, "龘")).toBeNull();
  });
});
