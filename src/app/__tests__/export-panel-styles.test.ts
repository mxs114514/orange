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

  it("让导出 PNG 按钮具备更突出的主操作尺寸与描边", () => {
    expect(globalStyles).toMatch(/\.export-actions \.primary-button\s*\{[\s\S]*?min-height:\s*48px/);
    expect(globalStyles).toMatch(/\.export-actions \.primary-button\s*\{[\s\S]*?border:\s*2px solid #c58a12/);
    expect(globalStyles).toMatch(/\.export-actions \.primary-button\s*\{[\s\S]*?border-radius:\s*14px/);
    expect(globalStyles).toMatch(/\.export-actions \.primary-button\s*\{[\s\S]*?font-size:\s*15px/);
  });

  it("在桌面端为贴图与操作区保留固定的二比一高度，并仅滚动贴图网格", () => {
    expect(globalStyles).toMatch(/\.right-column\s*\{[\s\S]*?grid-template-rows:\s*minmax\(0, 2fr\) minmax\(0, 1fr\)/);
    expect(globalStyles).toMatch(/\.assets\s*\{[\s\S]*?overflow:\s*hidden/);
    expect(globalStyles).toMatch(/\.asset-grid\s*\{[\s\S]*?overflow-y:\s*auto/);
  });

  it("为贴图素材区使用浅黄色背景", () => {
    expect(globalStyles).toMatch(/\.assets\s*\{[\s\S]*?background:\s*#fff7d6/);
  });

  it("为贴图网格的每一行分配稳定高度，避免卡片溢出到下一行", () => {
    expect(globalStyles).toMatch(/\.asset-grid\s*\{[\s\S]*?grid-auto-rows:\s*104px/);
    expect(globalStyles).toMatch(/\.asset-grid button\s*\{[\s\S]*?height:\s*100%/);
  });
});
