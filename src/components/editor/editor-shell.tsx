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
        <span className="brand-name">酸橙像素小工具</span>
        <span className="topbar-trust">图片只在本地浏览器中处理</span>
      </header>
      <section className="editor-intro" aria-labelledby="editor-title">
        <div>
          <p className="eyebrow">一张照片，叠出你的专属酸橙味</p>
          <h1 id="editor-title">让照片变成一张<span>酸橙味</span>的像素贴图</h1>
        </div>
        <p>上传背景图，再叠上角色、标题和自定义贴图；所有调整都发生在你的浏览器中。</p>
      </section>
      <div className="workspace">
        <section className="canvas-column">
          <CanvasEditor />
        </section>
        <aside className="right-column">
          <AssetLibrary />
          <ExportPanel />
        </aside>
      </div>
      <footer className="site-disclaimer">
        <p>本网站由《明日方舟》游戏爱好者制作。网站内所使用的贴图素材版权归属于上海鹰角网络科技有限公司及其关联公司。</p>
      </footer>
    </main>
  );
}
