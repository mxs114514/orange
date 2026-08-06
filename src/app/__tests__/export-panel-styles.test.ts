import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const globalStyles = readFileSync(resolve(process.cwd(), "src/app/globals.css"), "utf8");

describe("保存作品面板样式", () => {
  it("使用与其他面板一致的浅色表面，并保留黄色导出按钮", () => {
    expect(globalStyles).toMatch(/\.export-panel\s*\{[\s\S]*?background:\s*rgba\(255, 255, 255, 0\.76\)/);
    expect(globalStyles).not.toContain("linear-gradient(135deg, #153f5c, #176fa0)");
    expect(globalStyles).toMatch(/\.export-actions \.primary-button\s*\{[\s\S]*?background:\s*#ffd559/);
  });
});
