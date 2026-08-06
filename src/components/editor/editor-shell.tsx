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
        <div className="brand-mark">橘</div>
        <div>
          <p className="eyebrow">IMAGE STICKER STUDIO</p>
          <h1>直到大地变成一颗酸橙</h1>
        </div>
        <span>浏览器本地生成</span>
      </header>
      <div className="workspace">
        <LayerPanel />
        <section className="canvas-column">
          <div className="canvas-title">
            <div>
              <p className="eyebrow">编辑画布</p>
              <h2>上传主图，叠加贴图</h2>
            </div>
            <span>PNG · 本地导出</span>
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
