import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

// 采用 Next.js 16 推荐的 flat config，并排除生成物和静态资源。
export default defineConfig([
  ...nextVitals,
  ...nextTypescript,
  globalIgnores([
    ".next/**",
    ".playwright-cli/**",
    "node_modules/**",
    "out/**",
    "public/**",
    "next-env.d.ts"
  ])
]);
