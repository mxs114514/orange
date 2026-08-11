import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const globalStyles = readFileSync(resolve(process.cwd(), "src/app/globals.css"), "utf8");

describe("全局字体", () => {
  it("使用已生成的 WOFF2 中文子集", () => {
    const subsetFontPath = resolve(process.cwd(), "public/assets/front/luolit-zh-subset.woff2");

    expect(globalStyles).toMatch(/src:\s*url\("\/assets\/front\/luolit-zh-subset\.woff2"\) format\("woff2"\)/);
    expect(existsSync(subsetFontPath)).toBe(true);
  });
});
