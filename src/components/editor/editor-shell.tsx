"use client";

import { CanvasEditor } from "./canvas-editor";
import { AssetLibrary } from "./asset-library";
import { ExportPanel } from "./export-panel";

// 编辑器外壳只组织面板布局，具体状态和绘制逻辑分别留在子组件与领域模块中。
export function EditorShell() {
  return (
    <main className="editor-layout">
      <header className="topbar">
        <div className="brand-mark" aria-hidden="false" role="img" aria-label="橙子标志">
          <img src="/icons/orange.svg" alt="橙子" />
        </div>
        <h1>
          直到照片变成酸橙味
        </h1>
      </header>
      <div className="workspace">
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
