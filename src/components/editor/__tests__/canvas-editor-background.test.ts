import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const canvasEditor = readFileSync(resolve(process.cwd(), "src/components/editor/canvas-editor.tsx"), "utf8");

describe("编辑画布背景", () => {
  it("为实际画布设置纯白背景，使其与外层棋盘格区分", () => {
    expect(canvasEditor).toContain('backgroundColor: "#fff"');
  });
});
