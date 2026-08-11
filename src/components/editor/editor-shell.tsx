"use client";

import { useRef } from "react";
import type { MouseEvent } from "react";
import Image from "next/image";
import { ButtonActivationGuard } from "@/lib/interactions/button-activation-guard";
import { CanvasEditor } from "./canvas-editor";
import { AssetLibrary } from "./asset-library";
import { ExportPanel } from "./export-panel";

// 编辑器外壳只组织面板布局，具体状态和绘制逻辑分别留在子组件与领域模块中。
export function EditorShell() {
  const buttonActivationGuard = useRef(new ButtonActivationGuard());
  const guardButtonActivation = (event: MouseEvent<HTMLElement>) => {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest("button");
    if (!button || button.disabled) return;
    if (buttonActivationGuard.current.allows(button, Date.now())) return;
    event.preventDefault();
    event.stopPropagation();
  };

  return (
    <main className="editor-layout" onClickCapture={guardButtonActivation}>
      <header className="topbar">
        <div className="brand-mark" aria-hidden="false" role="img" aria-label="橙子标志">
          <img src="/icons/orange.svg" alt="橙子" />
        </div>
        <span className="brand-name">直到照片变成酸橙味</span>
      </header>
      <section className="editor-intro" aria-labelledby="editor-title">
        <h1 id="editor-title">
          美化图片，留下属于你的<span>酸橙味</span>记忆
        </h1>
        <Image
          className="editor-intro-sticker"
          src="/assets/angelina/thumbs/airplane.webp"
          alt=""
          aria-hidden="true"
          width={240}
          height={240}
          priority
        />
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
        <div className="site-disclaimer-copy">
          <p>
            本网站是由《明日方舟》游戏爱好者制作。网站所涉及的公司名称、商标、产品等均为其各自所有者的资产，仅供识别。
          </p>
          <p>网站内使用的图片版权属于上海鹰角网络科技有限公司及其关联公司。</p>
        </div>
        <div className="site-disclaimer-links">
          <a
            className="site-disclaimer-link"
            href="https://space.bilibili.com/454367924"
            target="_blank"
            rel="noreferrer"
          >
            → bilibili
          </a>
          <a
            className="site-disclaimer-link"
            href="https://space.bilibili.com/454367924"
            target="_blank"
            rel="noreferrer"
          >
            → github
          </a>
        </div>
        <Image
          className="site-disclaimer-sticker"
          src="/assets/angelina/thumbs/delivery.webp"
          alt=""
          aria-hidden="true"
          width={180}
          height={180}
        />
      </footer>
    </main>
  );
}
