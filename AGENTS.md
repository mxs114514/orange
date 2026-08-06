<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## 语言规范

- 面向用户的回复、说明、文档、代码注释和新增的可读文本一律使用中文。
- 语言关键字、框架约定、配置键、依赖包名和第三方 API 保持其原始拼写；不要为了翻译而破坏可执行代码。

## 当前技术栈

- 框架：Next.js 16（App Router、静态导出）与 React 19。
- 语言与样式：TypeScript、Tailwind CSS 4、PostCSS。
- 编辑器：Fabric.js 6 负责画布和对象交互，Zustand 5 管理编辑状态。
- 艺术字：浏览器 Canvas、`FontFace` 与本地字形图集。
- 工程化：Vitest 3、ESLint 9、Node.js ESM 脚本。
