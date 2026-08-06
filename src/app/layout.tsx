import type { Metadata } from "next";
import "./globals.css";

// 根布局统一声明页面元数据、语言以及所有路由共享的全局样式。
export const metadata: Metadata = { title: "直到大地变成一颗酸橙", description: "浏览器本地艺术字与图片合成编辑器" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
