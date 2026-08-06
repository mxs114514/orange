import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";

// 根布局统一声明页面元数据、语言以及所有路由共享的全局样式。
export const metadata: Metadata = {
  title: "直到大地变成一颗酸橙",
  description: "浏览器本地艺术字与图片合成编辑器",
  icons: {
    icon: [{ url: "/icons/orange.svg", type: "image/svg+xml" }],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN">
      <body>
        <Script
          id="tencent-rum-sdk"
          src="https://tam.cdn-go.cn/aegis-sdk/latest/aegis.min.js"
          strategy="beforeInteractive"
        />
        <Script id="tencent-rum-init" strategy="beforeInteractive">
          {`
            if (typeof Aegis === "function") {
              window.aegis = new Aegis({
                id: "Rrl4kUPbj3edambWqG",
                reportApiSpeed: false,
                reportAssetSpeed: true,
                spa: true,
                hostUrl: "https://rumt-zh.com"
              });
            }
          `}
        </Script>
        {children}
      </body>
    </html>
  );
}
