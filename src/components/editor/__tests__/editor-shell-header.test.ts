import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const editorShell = readFileSync(resolve(process.cwd(), "src/components/editor/editor-shell.tsx"), "utf8");
const exportPanel = readFileSync(resolve(process.cwd(), "src/components/editor/export-panel.tsx"), "utf8");
const canvasEditor = readFileSync(resolve(process.cwd(), "src/components/editor/canvas-editor.tsx"), "utf8");
const globalStyles = readFileSync(resolve(process.cwd(), "src/app/globals.css"), "utf8");

describe("版权说明", () => {
  it("显示在工作台下方的独立页脚，而不占用导出面板", () => {
    expect(editorShell).toContain('<footer className="site-disclaimer">');
    expect(editorShell).toContain(
      "本网站是由《明日方舟》游戏爱好者制作。网站所涉及的公司名称、商标、产品等均为其各自所有者的资产，仅供识别。",
    );
    expect(editorShell).toContain("网站内使用的图片版权属于上海鹰角网络科技有限公司及其关联公司。");
    expect(exportPanel).not.toContain('className="copyright-notice"');
  });

  it("提供暖纸张工作台的品牌引言、本地处理提示和画布步骤", () => {
    expect(editorShell).not.toContain('className="topbar-trust"');
    expect(editorShell).not.toContain('className="eyebrow"');
    expect(editorShell).not.toContain("图片只在本地浏览器中处理");
    expect(editorShell).not.toContain("上传背景图，再叠上角色、标题和自定义贴图；所有调整都发生在你的浏览器中。");
    expect(editorShell).toContain("美化图片，留下属于你的");
    expect(editorShell).toContain("<span>酸橙味</span>记忆");
    expect(canvasEditor).toContain('className="canvas-step"');
    expect(canvasEditor).toContain("01");
    expect(canvasEditor).toContain("上传背景图");
  });

  it("在编辑器根节点统一拦截一秒内的重复按钮触发", () => {
    expect(editorShell).toContain(
      'import { ButtonActivationGuard } from "@/lib/interactions/button-activation-guard";',
    );
    expect(editorShell).toContain("onClickCapture={guardButtonActivation}");
    expect(editorShell).toContain("buttonActivationGuard.current.allows(button, Date.now())");
  });

  it("在标题区与版权区右侧放置大尺寸贴图", () => {
    expect(editorShell).toContain('className="editor-intro-sticker"');
    expect(editorShell).toContain('src="/assets/angelina/thumbs/airplane.webp"');
    expect(editorShell).toContain('className="site-disclaimer-sticker"');
    expect(editorShell).toContain('src="/assets/angelina/thumbs/delivery.webp"');
    expect(globalStyles).toMatch(
      /\.editor-intro-sticker\s*\{[\s\S]*?position:\s*absolute[\s\S]*?height:\s*calc\(100% - 8px\)/,
    );
    expect(globalStyles).toMatch(
      /\.site-disclaimer-sticker\s*\{[\s\S]*?position:\s*absolute[\s\S]*?height:\s*calc\(100% - 16px\)/,
    );
  });

  it("将两段版权文字在页脚中垂直居中", () => {
    expect(editorShell).toContain('className="site-disclaimer-copy"');
    expect(globalStyles).toMatch(/\.site-disclaimer\s*\{[\s\S]*?display:\s*flex[\s\S]*?align-items:\s*center/);
    expect(globalStyles).toMatch(/\.site-disclaimer-copy\s*\{[\s\S]*?width:\s*100%/);
  });

  it("在版权区左下角提供制作链接", () => {
    expect(editorShell).toContain('className="site-disclaimer-links"');
    expect(editorShell).toContain('className="site-disclaimer-link"');
    expect(editorShell).toContain('href="https://space.bilibili.com/454367924"');
    expect(editorShell).toContain("→ bilibili");
    expect(editorShell).toContain("→ github");
    expect(globalStyles).toMatch(
      /\.site-disclaimer-links\s*\{[\s\S]*?position:\s*absolute[\s\S]*?left:\s*16px[\s\S]*?bottom:\s*12px/,
    );
    expect(globalStyles).toMatch(/\.site-disclaimer-link\s*\{[\s\S]*?display:\s*inline-block[\s\S]*?max-width:\s*100%/);
  });
});
