import { EditorShell } from "@/components/editor/editor-shell";

// 首页只负责装配客户端编辑器，具体交互由编辑器组件处理。
export default function Home() { return <EditorShell />; }
