import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

// 领域逻辑测试运行在 Node 环境，浏览器画布由更高层的运行时负责。
export default defineConfig({
  resolve: {
    // 与 tsconfig 的 @/* 路径保持一致，使测试可加载复用模块。
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url))
    }
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"]
  }
});
