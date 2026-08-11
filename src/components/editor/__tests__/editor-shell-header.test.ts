import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const editorShell = readFileSync(resolve(process.cwd(), "src/components/editor/editor-shell.tsx"), "utf8");
const exportPanel = readFileSync(resolve(process.cwd(), "src/components/editor/export-panel.tsx"), "utf8");

describe("版权说明", () => {
  it("显示在导出 PNG 按钮下方，而非标题栏", () => {
    expect(editorShell).not.toContain('className="topbar-notice"');
    expect(exportPanel).toContain('className="copyright-notice"');
    expect(exportPanel).toContain("本网站由《明日方舟》游戏爱好者制作。网站内所使用的贴图素材版权归属于上海鹰角网络科技有限公司及其关联公司。");
  });
});
