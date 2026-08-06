import { readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { isDeepStrictEqual } from "node:util";
import { inflateSync } from "node:zlib";

const PNG_SIGNATURE = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
const DEFAULT_ATLAS_ROOT = path.resolve("public/assets/font-atlas");
const DEFAULT_OUTPUT = path.join(DEFAULT_ATLAS_ROOT, "runtime-glyph-index.json");

function paeth(left, above, upperLeft) {
  const estimate = left + above - upperLeft;
  const leftDistance = Math.abs(estimate - left);
  const aboveDistance = Math.abs(estimate - above);
  const upperLeftDistance = Math.abs(estimate - upperLeft);
  return leftDistance <= aboveDistance && leftDistance <= upperLeftDistance
    ? left
    : aboveDistance <= upperLeftDistance
      ? above
      : upperLeft;
}

function unfilterScanlines(data, width, height, bytesPerPixel) {
  const stride = width * bytesPerPixel;
  const output = Buffer.alloc(stride * height);
  let sourceOffset = 0;

  for (let row = 0; row < height; row += 1) {
    const filter = data[sourceOffset++];
    const rowOffset = row * stride;
    const previousRowOffset = rowOffset - stride;
    for (let column = 0; column < stride; column += 1) {
      const raw = data[sourceOffset++];
      const left = column >= bytesPerPixel ? output[rowOffset + column - bytesPerPixel] : 0;
      const above = row > 0 ? output[previousRowOffset + column] : 0;
      const upperLeft = row > 0 && column >= bytesPerPixel ? output[previousRowOffset + column - bytesPerPixel] : 0;
      if (filter === 0) output[rowOffset + column] = raw;
      else if (filter === 1) output[rowOffset + column] = (raw + left) & 255;
      else if (filter === 2) output[rowOffset + column] = (raw + above) & 255;
      else if (filter === 3) output[rowOffset + column] = (raw + Math.floor((left + above) / 2)) & 255;
      else if (filter === 4) output[rowOffset + column] = (raw + paeth(left, above, upperLeft)) & 255;
      else throw new Error(`Unsupported PNG filter type: ${filter}`);
    }
  }
  return output;
}

/** 读取 8 位非隔行 PNG 的尺寸与非透明像素边界。 */
export function parsePng(buffer) {
  if (!Buffer.isBuffer(buffer) || !buffer.subarray(0, 8).equals(PNG_SIGNATURE)) {
    throw new Error("Invalid PNG signature");
  }

  let offset = 8;
  let width = 0;
  let height = 0;
  let bitDepth = 0;
  let colorType = 0;
  let interlace = 0;
  const idatChunks = [];

  while (offset < buffer.length) {
    const length = buffer.readUInt32BE(offset);
    const type = buffer.toString("ascii", offset + 4, offset + 8);
    const dataStart = offset + 8;
    const dataEnd = dataStart + length;
    if (dataEnd + 4 > buffer.length) throw new Error("Truncated PNG chunk");
    const chunk = buffer.subarray(dataStart, dataEnd);
    if (type === "IHDR") {
      width = chunk.readUInt32BE(0);
      height = chunk.readUInt32BE(4);
      bitDepth = chunk[8];
      colorType = chunk[9];
      interlace = chunk[12];
    }
    if (type === "IDAT") idatChunks.push(chunk);
    if (type === "IEND") break;
    offset = dataEnd + 4;
  }

  if (!width || !height || bitDepth !== 8 || interlace !== 0) {
    throw new Error("Only 8-bit, non-interlaced PNG glyphs are supported");
  }
  const channels = { 0: 1, 2: 3, 4: 2, 6: 4 }[colorType];
  if (!channels) throw new Error(`Unsupported PNG color type: ${colorType}`);

  const pixels = unfilterScanlines(inflateSync(Buffer.concat(idatChunks)), width, height, channels);
  let left = width;
  let top = height;
  let right = -1;
  let bottom = -1;
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const alpha = colorType === 6 ? pixels[(y * width + x) * channels + 3] : colorType === 4 ? pixels[(y * width + x) * channels + 1] : 255;
      if (alpha === 0) continue;
      left = Math.min(left, x);
      top = Math.min(top, y);
      right = Math.max(right, x);
      bottom = Math.max(bottom, y);
    }
  }

  return {
    width,
    height,
    alphaBounds: right === -1 ? [0, 0, 0, 0] : [left, top, right + 1, bottom + 1]
  };
}

async function listPngFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(entries.map(async (entry) => {
    const entryPath = path.join(directory, entry.name);
    if (entry.isDirectory()) return listPngFiles(entryPath);
    return entry.isFile() && entry.name.toLowerCase().endsWith(".png") ? [entryPath] : [];
  }));
  return nested.flat();
}

function getCharacterFromFilename(filename) {
  const match = /^U\+([0-9A-F]{4,6})\.png$/i.exec(path.basename(filename));
  if (!match) throw new Error(`Expected a U+XXXX.png filename: ${filename}`);
  const codepoint = Number.parseInt(match[1], 16);
  if (codepoint > 0x10ffff || (codepoint >= 0xd800 && codepoint <= 0xdfff)) {
    throw new Error(`Invalid Unicode codepoint: ${match[1]}`);
  }
  return String.fromCodePoint(codepoint);
}

function getVariantId(relativePath) {
  const segments = relativePath.split(path.sep);
  const batch = segments.find((segment) => /^batch-\d+$/i.test(segment));
  if (batch) return `cn-${batch.toLowerCase()}`;
  const patch = segments.find((segment) => /^patch-v\d+$/i.test(segment));
  if (patch) return `cn-${patch.toLowerCase()}`;
  if (segments.some((segment) => /^latin-symbols-/i.test(segment))) return "latin-primary";
  if (segments.some((segment) => /^alternate-latin-/i.test(segment))) return "latin-alternate";
  return "custom";
}

function deriveMetrics(image) {
  const [left, top, right, bottom] = image.alphaBounds;
  const visibleWidth = Math.max(1, right - left);
  return {
    centerX: Math.round((left + visibleWidth / 2) * 100) / 100,
    baseline: Math.max(0, image.height - Math.round(image.height * 0.12)),
    emHeight: Math.round(image.height * 0.72 * 100) / 100,
    advance: Math.round(Math.max(visibleWidth + image.width * 0.08, image.width * 0.35) * 1000) / 1000
  };
}

function isChinese(character) {
  const codepoint = character.codePointAt(0) ?? 0;
  return (codepoint >= 0x3400 && codepoint <= 0x4dbf) || (codepoint >= 0x4e00 && codepoint <= 0x9fff);
}

function buildCoverage(glyphs) {
  const characters = Object.keys(glyphs);
  return {
    chinese: characters.filter(isChinese).length,
    latinDigitsAndSymbols: characters.filter((character) => !isChinese(character)).length,
    alternateLatin: Object.values(glyphs).reduce((count, glyph) => count + glyph.variants.length - 1, 0)
  };
}

async function readExistingManifest(outputFile) {
  try {
    return JSON.parse(await readFile(outputFile, "utf8"));
  } catch (error) {
    if (error?.code === "ENOENT") return null;
    throw error;
  }
}

function normalizeAssetPath(file) {
  return file.replace(/\?v=[23]$/, "");
}

function existingVariant(existingManifest, character, file) {
  const normalizedFile = normalizeAssetPath(file);
  return existingManifest?.glyphs?.[character]?.variants?.find(
    (variant) => normalizeAssetPath(variant.file) === normalizedFile
  ) ?? null;
}

function orderVariantsLikeExistingManifest(glyphs, existingManifest) {
  for (const [character, glyph] of Object.entries(glyphs)) {
    const existingVariants = existingManifest?.glyphs?.[character]?.variants;
    if (!existingVariants) continue;
    const position = (variant) => existingVariants.findIndex(
      (existing) => normalizeAssetPath(existing.file) === normalizeAssetPath(variant.file)
    );
    glyph.variants.sort((left, right) => {
      const leftPosition = position(left);
      const rightPosition = position(right);
      if (leftPosition === -1 && rightPosition === -1) return 0;
      if (leftPosition === -1) return 1;
      if (rightPosition === -1) return -1;
      return leftPosition - rightPosition;
    });
  }
}

/** 构建浏览器运行时索引，并保留人工调校的基线和步进值。 */
export async function buildGlyphAtlas({ inputDirs, outputFile = DEFAULT_OUTPUT, assetBase = "/assets/font-atlas", write = true } = {}) {
  const sources = inputDirs ?? [
    path.join(DEFAULT_ATLAS_ROOT, "glyphs"),
    path.join(DEFAULT_ATLAS_ROOT, "glyphs-v2")
  ];
  const existingManifest = await readExistingManifest(outputFile);
  const glyphs = {};
  const seenVariants = new Map();

  for (const directory of sources) {
    const files = await listPngFiles(directory);
    for (const filePath of files.sort()) {
      const character = getCharacterFromFilename(filePath);
      const relativePath = path.relative(directory, filePath);
      const file = `${assetBase}/${path.basename(directory)}/${relativePath.split(path.sep).join("/")}`;
      const previous = existingVariant(existingManifest, character, file);
      const variantId = previous?.id ?? getVariantId(relativePath);
      const characterVariants = seenVariants.get(character) ?? new Map();
      const image = parsePng(await readFile(filePath));
      const variant = previous ?? {
        id: variantId,
        file,
        ...image,
        ...deriveMetrics(image)
      };
      glyphs[character] ??= { variants: [] };
      const existingSelection = characterVariants.get(variantId);
      if (existingSelection) {
        if (previous && !existingSelection.fromExistingManifest) {
          glyphs[character].variants[existingSelection.index] = variant;
          characterVariants.set(variantId, { filePath, fromExistingManifest: true, index: existingSelection.index });
          continue;
        }
        if (!previous && existingSelection.fromExistingManifest) continue;
        throw new Error(`Duplicate glyph variant for ${character} (${variantId}): ${existingSelection.filePath} and ${filePath}`);
      }
      characterVariants.set(variantId, {
        filePath,
        fromExistingManifest: Boolean(previous),
        index: glyphs[character].variants.length
      });
      seenVariants.set(character, characterVariants);
      glyphs[character].variants.push(variant);
    }
  }

  orderVariantsLikeExistingManifest(glyphs, existingManifest);

  const manifest = {
    version: 4,
    loading: "lazy-per-glyph",
    outputMode: "white-alpha-mask",
    runtimeColoring: true,
    glyphCount: Object.keys(glyphs).length,
    variantCount: Object.values(glyphs).reduce((count, glyph) => count + glyph.variants.length, 0),
    coverage: buildCoverage(glyphs),
    glyphs
  };
  if (write) await writeFile(outputFile, `${JSON.stringify(manifest, null, 2)}\n`, "utf8");
  return { manifest, outputFile };
}

export async function validateGlyphAtlas({ inputDirs, manifestFile = DEFAULT_OUTPUT, assetBase = "/assets/font-atlas" } = {}) {
  const manifest = await readExistingManifest(manifestFile);
  if (!manifest) throw new Error(`Missing atlas manifest: ${manifestFile}`);
  const expected = await buildGlyphAtlas({ inputDirs, outputFile: manifestFile, assetBase, write: false });
  if (!isDeepStrictEqual(manifest, expected.manifest)) {
    throw new Error("Glyph atlas manifest is out of date. Run npm run atlas:build.");
  }
  return { glyphCount: manifest.glyphCount, manifestFile };
}

async function main() {
  const check = process.argv.includes("--check");
  if (check) {
    const result = await validateGlyphAtlas();
    console.log(`Validated ${result.glyphCount} glyphs in ${result.manifestFile}`);
    return;
  }
  const result = await buildGlyphAtlas();
  console.log(`Built ${result.manifest.glyphCount} glyphs in ${result.outputFile}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
