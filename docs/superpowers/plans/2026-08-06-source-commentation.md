# 源码中文注释与项目规则 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 为项目自有的可执行源码补充简洁、解释意图的中文注释，并将语言规范和技术栈记录到 `AGENTS.md`。

**Architecture:** 不改变任何运行逻辑、导出接口或文件组织；以文件职责、跨模块数据流、非直观算法和状态约束为注释重点。忽略构建输出、第三方依赖、二进制资源及锁文件，避免给每一行代码添加重复说明。

**Tech Stack:** Next.js 16 App Router、React 19、TypeScript、Fabric.js 6、Zustand 5、Vitest 3、Tailwind CSS 4、ESLint 9、Node.js ESM。

---

### Task 1: 更新项目协作规则

**Files:**
- Modify: `AGENTS.md`

- [ ] **Step 1: 添加中文语言规范**

  明确面向用户的回复、说明、文档、代码注释与可读文本均使用中文；保留框架保留字、配置键和第三方 API 的原始拼写。

- [ ] **Step 2: 记录当前技术栈**

  列出 Next.js App Router、React、TypeScript、Fabric.js、Zustand、Vitest、Tailwind CSS、ESLint 及构建方式。

### Task 2: 注释应用入口和编辑器组件

**Files:**
- Modify: `src/app/layout.tsx`
- Modify: `src/app/page.tsx`
- Modify: `src/components/editor/*.tsx`

- [ ] **Step 1: 为路由入口添加职责说明**

  标注根布局提供全局字体/样式，首页仅装配编辑器外壳。

- [ ] **Step 2: 为编辑器组件添加边界与交互说明**

  说明 Fabric 画布生命周期、资源插入、图层操作、文字样式和导出面板如何通过 Zustand 协同；仅解释事件与副作用的理由。

### Task 3: 注释领域模型、状态和渲染基础设施

**Files:**
- Modify: `src/types/editor.ts`
- Modify: `src/store/editor-document.ts`
- Modify: `src/store/editor-store.ts`
- Modify: `src/lib/assets/catalog.ts`
- Modify: `src/lib/fabric/*.ts`
- Modify: `src/lib/decorations/decoration-renderer.ts`
- Modify: `src/lib/export/png.ts`

- [ ] **Step 1: 说明文档模型与状态不变量**

  注释默认文档、历史记录、选中对象及画布实例为何分离保存。

- [ ] **Step 2: 说明 Fabric 对象适配与装饰渲染策略**

  注释对象工厂、序列化适配、文本/装饰渲染的关键布局计算与缓存意图。

### Task 4: 注释字形图集及构建脚本

**Files:**
- Modify: `src/lib/lettering/*.ts`
- Modify: `scripts/build-glyph-atlas.mjs`

- [ ] **Step 1: 注释字形定位、字体加载与模板解析逻辑**

  解释字形图集索引、字体加载时机和参考模板的职责。

- [ ] **Step 2: 注释离线图集生成流程**

  注释输入清单、分批渲染、输出索引和校验模式，保留现有脚本行为。

### Task 5: 注释测试与工具配置并验证

**Files:**
- Modify: `src/**/__tests__/*.test.ts`
- Modify: `next.config.ts`
- Modify: `postcss.config.mjs`
- Modify: `vitest.config.ts`

- [ ] **Step 1: 为测试场景添加意图说明**

  注释各测试所固定的业务规则或回归风险，不解释断言的字面含义。

- [ ] **Step 2: 为非直观配置添加简短说明**

  仅解释静态导出、图片处理和测试范围等有意偏离默认值的设置。

- [ ] **Step 3: 运行静态检查与测试**

  Run: `npx tsc --noEmit; npm test; npm run lint`

  Expected: 类型检查、Vitest 测试与 ESLint 均以零错误退出。
