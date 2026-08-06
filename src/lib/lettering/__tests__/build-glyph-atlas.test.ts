import { afterEach, describe, expect, it } from "vitest";
import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { deflateSync } from "node:zlib";
import { buildGlyphAtlas, parsePng } from "../../../../scripts/build-glyph-atlas.mjs";

// 在临时目录中验证图集生成，避免测试污染项目的真实静态资源。
function pngChunk(type: string, data: Buffer) {
  const chunk = Buffer.alloc(data.length + 12);
  chunk.writeUInt32BE(data.length, 0);
  chunk.write(type, 4, 4, "ascii");
  data.copy(chunk, 8);
  return chunk;
}

function createOpaquePixelPng() {
  const header = Buffer.alloc(13);
  header.writeUInt32BE(1, 0);
  header.writeUInt32BE(1, 4);
  header[8] = 8;
  header[9] = 6;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    pngChunk("IHDR", header),
    pngChunk("IDAT", deflateSync(Buffer.from([0, 255, 0, 0, 255]))),
    pngChunk("IEND", Buffer.alloc(0))
  ]);
}

const opaquePixelPng = createOpaquePixelPng();

const tempDirs: string[] = [];

afterEach(async () => {
  await Promise.all(tempDirs.splice(0).map((dir) => rm(dir, { recursive: true, force: true })));
});

describe("build-glyph-atlas script", () => {
  it("reads PNG dimensions and creates runtime glyph metadata", async () => {
    const root = await mkdtemp(path.join(os.tmpdir(), "glyph-atlas-"));
    tempDirs.push(root);
    const input = path.join(root, "glyphs");
    await mkdir(input);
    await writeFile(path.join(input, "U+4E00.png"), opaquePixelPng);

    expect(parsePng(opaquePixelPng)).toMatchObject({ width: 1, height: 1 });
    const result = await buildGlyphAtlas({ inputDirs: [input], outputFile: path.join(root, "index.json") });
    expect(result.manifest.glyphs["一"].variants[0]).toMatchObject({
      width: 1,
      height: 1,
      file: "/assets/font-atlas/glyphs/U+4E00.png"
    });
  });

  it("rejects duplicate codepoints across input directories", async () => {
    const root = await mkdtemp(path.join(os.tmpdir(), "glyph-atlas-"));
    tempDirs.push(root);
    const first = path.join(root, "first");
    const second = path.join(root, "second");
    await mkdir(first);
    await mkdir(second);
    await writeFile(path.join(first, "U+4E00.png"), opaquePixelPng);
    await writeFile(path.join(second, "U+4E00.png"), opaquePixelPng);

    await expect(
      buildGlyphAtlas({ inputDirs: [first, second], outputFile: path.join(root, "index.json") })
    ).rejects.toThrow(/duplicate/i);
  });

  it("keeps intentional variants of the same character", async () => {
    const root = await mkdtemp(path.join(os.tmpdir(), "glyph-atlas-"));
    tempDirs.push(root);
    const glyphs = path.join(root, "glyphs");
    const variantBatch = path.join(root, "glyphs-v2", "batch-001");
    await mkdir(glyphs, { recursive: true });
    await mkdir(variantBatch, { recursive: true });
    await writeFile(path.join(glyphs, "U+4E00.png"), opaquePixelPng);
    await writeFile(path.join(variantBatch, "U+4E00.png"), opaquePixelPng);

    const result = await buildGlyphAtlas({
      inputDirs: [glyphs, path.dirname(variantBatch)],
      outputFile: path.join(root, "index.json")
    });

    expect(result.manifest.glyphs["一"].variants).toHaveLength(2);
    expect(result.manifest.variantCount).toBe(2);
  });

  it("treats separate patch batches as distinct glyph variants", async () => {
    const root = await mkdtemp(path.join(os.tmpdir(), "glyph-atlas-"));
    tempDirs.push(root);
    const glyphs = path.join(root, "glyphs-v2");
    await mkdir(path.join(glyphs, "patch-v01"), { recursive: true });
    await mkdir(path.join(glyphs, "patch-v02"), { recursive: true });
    await writeFile(path.join(glyphs, "patch-v01", "U+4E00.png"), opaquePixelPng);
    await writeFile(path.join(glyphs, "patch-v02", "U+4E00.png"), opaquePixelPng);

    const result = await buildGlyphAtlas({ inputDirs: [glyphs], outputFile: path.join(root, "index.json") });

    expect(result.manifest.glyphs["一"].variants.map((variant: { id: string }) => variant.id)).toEqual([
      "cn-patch-v01",
      "cn-patch-v02"
    ]);
  });

  it("preserves legacy asset paths and tuned metrics for an existing glyph", async () => {
    const root = await mkdtemp(path.join(os.tmpdir(), "glyph-atlas-"));
    tempDirs.push(root);
    const glyphs = path.join(root, "glyphs", "alternate-latin-001");
    const outputFile = path.join(root, "index.json");
    await mkdir(glyphs, { recursive: true });
    await writeFile(path.join(glyphs, "U+0041.png"), opaquePixelPng);
    await writeFile(outputFile, JSON.stringify({
      glyphs: {
        A: {
          variants: [{
            id: "latin-alternate",
            file: "/assets/font-atlas/glyphs/alternate-latin-001/U+0041.png?v=3",
            width: 256,
            height: 256,
            centerX: 128,
            baseline: 232,
            emHeight: 208,
            advance: 221.52,
            alphaBounds: [24, 30, 232, 226]
          }]
        }
      }
    }));

    const result = await buildGlyphAtlas({ inputDirs: [path.dirname(glyphs)], outputFile });

    expect(result.manifest.glyphs.A.variants[0]).toMatchObject({
      file: "/assets/font-atlas/glyphs/alternate-latin-001/U+0041.png?v=3",
      advance: 221.52,
      baseline: 232
    });
  });

  it("uses an existing patch replacement instead of adding its replaced batch glyph", async () => {
    const root = await mkdtemp(path.join(os.tmpdir(), "glyph-atlas-"));
    tempDirs.push(root);
    const glyphs = path.join(root, "glyphs-v2");
    const outputFile = path.join(root, "index.json");
    await mkdir(path.join(glyphs, "batch-002"), { recursive: true });
    await mkdir(path.join(glyphs, "patch-v01"), { recursive: true });
    await writeFile(path.join(glyphs, "batch-002", "U+5305.png"), opaquePixelPng);
    await writeFile(path.join(glyphs, "patch-v01", "U+5305.png"), opaquePixelPng);
    await writeFile(outputFile, JSON.stringify({
      glyphs: {
        包: {
          variants: [{
            id: "cn-batch-002",
            file: "/assets/font-atlas/glyphs-v2/patch-v01/U+5305.png",
            width: 126,
            height: 125,
            centerX: 68,
            baseline: 110,
            emHeight: 90,
            advance: 81.85,
            alphaBounds: [30, 21, 106, 106]
          }]
        }
      }
    }));

    const result = await buildGlyphAtlas({ inputDirs: [glyphs], outputFile });

    expect(result.manifest.glyphs.包.variants).toEqual([
      expect.objectContaining({
        id: "cn-batch-002",
        file: "/assets/font-atlas/glyphs-v2/patch-v01/U+5305.png",
        advance: 81.85
      })
    ]);
  });
});
