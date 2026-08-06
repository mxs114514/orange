import type { NextConfig } from "next";

// 项目以静态文件部署；图片已在浏览器侧合成，因此关闭 Next 图片优化服务。
const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true }
};

export default nextConfig;
