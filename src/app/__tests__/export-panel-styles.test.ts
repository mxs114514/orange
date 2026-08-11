import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const globalStyles = readFileSync(resolve(process.cwd(), "src/app/globals.css"), "utf8");
const exportPanel = readFileSync(resolve(process.cwd(), "src/components/editor/export-panel.tsx"), "utf8");

describe("保存作品面板样式", () => {
  it("使用暖纸方格背景、深墨文字和淡紫品牌强调", () => {
    expect(globalStyles).toContain("--paper: #fff8f1");
    expect(globalStyles).toContain("--ink: #29263a");
    expect(globalStyles).toContain("--purple: #8170db");
    expect(globalStyles).toMatch(/\.editor-layout\s*\{[\s\S]*?linear-gradient\(rgba\(234, 197, 181, 0\.38\)/);
  });

  it("让导出 PNG 按钮保留唯一的暖黄色主操作层级", () => {
    expect(globalStyles).toMatch(/\.export-actions \.primary-button\s*\{[\s\S]*?background:\s*linear-gradient\(180deg, #ffe071, #ffcc49\)/);
    expect(globalStyles).toMatch(/\.export-actions \.primary-button\s*\{[\s\S]*?box-shadow:\s*0 5px 0 #e5b433/);
  });

  it("将导出操作改为带尺寸说明的独立主按钮", () => {
    expect(exportPanel).toContain('className="primary-button export-png-button"');
    expect(exportPanel).toContain('className="export-png-button-copy"');
    expect(exportPanel).toContain("原始尺寸 PNG");
    expect(globalStyles).toMatch(/\.export-png-button\s*\{[\s\S]*?display:\s*grid/);
    expect(globalStyles).toMatch(/\.export-png-button-copy small\s*\{[\s\S]*?font-size:\s*10px/);
  });

  it("为贴图与导出操作提供统一的触摸按压反馈", () => {
    expect(globalStyles).toMatch(/\.asset-grid button\s*\{[\s\S]*?transition:\s*[\s\S]*?transform 120ms ease,[\s\S]*?box-shadow 120ms ease,[\s\S]*?border-color 120ms ease/);
    expect(globalStyles).toMatch(/\.asset-grid button:active\s*\{[\s\S]*?transform:\s*translateY\(1px\) scale\(0\.97\)/);
    expect(globalStyles).toMatch(/\.export-png-button:active:not\(:disabled\)\s*\{[\s\S]*?transform:\s*translateY\(2px\)/);
    expect(globalStyles).toMatch(/\.export-actions \.export-png-button\s*\{[\s\S]*?touch-action:\s*manipulation/);
  });

  it("将桌面端右栏合并为连续工作面板，并在窄屏回退为单列", () => {
    expect(globalStyles).toMatch(/\.workspace\s*\{[\s\S]*?grid-template-columns:\s*minmax\(0, 1fr\) 312px/);
    expect(globalStyles).toMatch(/\.right-column\s*\{[\s\S]*?border-radius:\s*18px/);
    expect(globalStyles).toMatch(/\.export-panel\s*\{[\s\S]*?border-top:\s*1px solid var\(--line\)/);
    expect(globalStyles).toMatch(/@media \(max-width: 820px\)\s*\{[\s\S]*?\.workspace\s*\{[\s\S]*?grid-template-columns:\s*minmax\(0, 1fr\)/);
  });

  it("仅让贴图网格滚动，避免右栏整体失去连续性", () => {
    expect(globalStyles).toMatch(/\.assets\s*\{[\s\S]*?overflow:\s*hidden/);
    expect(globalStyles).toMatch(/\.asset-grid\s*\{[\s\S]*?overflow-y:\s*auto/);
    expect(globalStyles).toMatch(/@media \(max-width: 820px\)\s*\{[\s\S]*?\.asset-grid\s*\{[\s\S]*?max-height:\s*440px/);
  });

  it("在桌面端约束工作台高度，使过多素材只在网格内滚动", () => {
    expect(globalStyles).toMatch(/@media \(min-width: 821px\)\s*\{[\s\S]*?--workspace-height:\s*clamp\(656px, calc\(100svh - 178px\), 720px\)/);
    expect(globalStyles).toMatch(/\.canvas-column,\s*\.right-column\s*\{[\s\S]*?height:\s*var\(--workspace-height\)/);
    expect(globalStyles).toMatch(/\.right-column\s*\{[\s\S]*?grid-template-rows:\s*minmax\(0, 1fr\) auto/);
  });

  it("为贴图网格的每一行分配稳定高度，避免卡片溢出到下一行", () => {
    expect(globalStyles).toMatch(/\.asset-grid\s*\{[\s\S]*?grid-auto-rows:\s*104px/);
    expect(globalStyles).toMatch(/\.asset-grid button\s*\{[\s\S]*?height:\s*100%/);
  });
});
