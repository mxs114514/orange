"use client";

import { CanvasEditor } from "./canvas-editor";
import { LayerPanel } from "./layer-panel";
import { AssetLibrary } from "./asset-library";
import { ExportPanel } from "./export-panel";

// 编辑器外壳只组织面板布局，具体状态和绘制逻辑分别留在子组件与领域模块中。
export function EditorShell() {
  return (
    <main className="editor-layout">
      <header className="topbar">
        <div className="brand-mark" aria-hidden="false" role="img" aria-label="橙子标志">
          <svg viewBox="0 0 64 64" width="28" height="28" xmlns="http://www.w3.org/2000/svg">
            <title>橙子</title>
            <circle cx="32" cy="34" r="22" fill="#FFFFFF" />
            <circle cx="32" cy="34" r="18" fill="#FFA027" stroke="#E07A00" strokeWidth="1" />
            <circle cx="26" cy="28" r="6" fill="#FFB955" opacity="0.6" />
            <path d="M44 12c6-4 10-2 12 2-6 2-8 6-12 6-2-4-2-6 0-8z" fill="#3EA34A" />
            <path d="M20 34c3-6 9-10 16-10" stroke="#E07A00" strokeWidth="2" fill="none" strokeLinecap="round" />
          </svg>
        </div>
        <div>
          <h1>直到大地变成一颗酸橙</h1>
        </div>
        <span>浏览器本地生成</span>
      </header>
      <div className="workspace">
        <LayerPanel />
        <section className="canvas-column">
          <div className="canvas-title">
            <div>
              <h2>上传背景图，叠加贴图</h2>
            </div>
          </div>
          <CanvasEditor />
        </section>
        <aside className="right-column">
          <AssetLibrary />
          <ExportPanel />
        </aside>
      </div>
    </main>
  );
}
