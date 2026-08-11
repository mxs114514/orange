import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const editorShell = readFileSync(resolve(process.cwd(), "src/components/editor/editor-shell.tsx"), "utf8");
const exportPanel = readFileSync(resolve(process.cwd(), "src/components/editor/export-panel.tsx"), "utf8");
const canvasEditor = readFileSync(resolve(process.cwd(), "src/components/editor/canvas-editor.tsx"), "utf8");

describe("版权说明", () => {
  it("显示在工作台下方的独立页脚，而不占用导出面板", () => {
    expect(editorShell).toContain('<footer className="site-disclaimer">');
    expect(editorShell).toContain("本网站由《明日方舟》游戏爱好者制作。网站内所使用的贴图素材版权归属于上海鹰角网络科技有限公司及其关联公司。");
    expect(exportPanel).not.toContain('className="copyright-notice"');
  });

  it("提供暖纸张工作台的品牌引言、本地处理提示和画布步骤", () => {
    expect(editorShell).toContain('className="editor-intro"');
    expect(editorShell).toContain('className="topbar-trust"');
    expect(editorShell).toContain("图片只在本地浏览器中处理");
    expect(editorShell).toContain("酸橙味");
    expect(canvasEditor).toContain('className="canvas-step"');
    expect(canvasEditor).toContain("01");
    expect(canvasEditor).toContain("背景图与画布");
  });
});
