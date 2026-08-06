"use client";

import { RefreshCw } from "lucide-react";
import { useEditorStore } from "@/store/editor-store";

const palettes = [
  ["#0962b5", "#fcc641"], ["#d85a8c", "#ffd363"], ["#6a43a2", "#ff9c48"], ["#167a6d", "#f3b833"]
];

// 优先编辑选中的艺术字；未选中时回退到首个艺术字，保证控件始终可用。
export function TextStylePanel() {
  const document = useEditorStore((state) => state.document);
  const selectedLayerId = useEditorStore((state) => state.selectedLayerId);
  const updateLayer = useEditorStore((state) => state.updateLayer);
  const shuffle = useEditorStore((state) => state.shuffleDecorations);
  const selected = document.layers.find((layer) => layer.id === selectedLayerId);
  // 自动点缀与艺术字分开存储，避免随机布局参数混入文字图层。
  const textLayer = selected?.type === "artText" ? selected : document.layers.find((layer) => layer.type === "artText");
  const decorations = document.layers.find((layer) => layer.type === "autoDecoration");
  if (!textLayer || textLayer.type !== "artText") return null;

  return (
    <section className="panel controls">
      <div className="panel-heading"><div><p className="eyebrow">参考图复刻</p><h2>艺术字</h2></div></div>
      <label className="field"><span>输入文字</span><textarea value={textLayer.text} onChange={(event) => updateLayer(textLayer.id, { text: event.target.value })} maxLength={24} /></label>
      <div className="style-row"><label><span>主颜色</span><input type="color" value={textLayer.color} onChange={(event) => updateLayer(textLayer.id, { color: event.target.value })} /></label><label><span>点缀色</span><input type="color" value={textLayer.accentColor} onChange={(event) => updateLayer(textLayer.id, { accentColor: event.target.value })} /></label></div>
      <div className="palette-list">{palettes.map(([color, accent]) => <button key={color} aria-label="应用配色" onClick={() => updateLayer(textLayer.id, { color, accentColor: accent })}><i style={{ background: color }} /><i style={{ background: accent }} /></button>)}</div>
      <div className="switch-row"><label><input type="checkbox" checked={textLayer.outline} onChange={(event) => updateLayer(textLayer.id, { outline: event.target.checked })} />描边</label><label><input type="checkbox" checked={textLayer.shadow} onChange={(event) => updateLayer(textLayer.id, { shadow: event.target.checked })} />阴影</label></div>
      {decorations?.type === "autoDecoration" && <><label className="range"><span>点缀密度 <b>{decorations.density}%</b></span><input type="range" min="0" max="100" value={decorations.density} onChange={(event) => updateLayer(decorations.id, { density: Number(event.target.value) })} /></label><button className="secondary-button" onClick={shuffle}><RefreshCw size={15} />换一组点缀</button></>}
    </section>
  );
}
