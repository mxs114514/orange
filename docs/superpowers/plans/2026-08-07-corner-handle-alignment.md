# 贴图角标对齐微调 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 让贴图选中框左上旋转与左下镜像角标的几何关系更清晰、对称。

**Architecture:** 仅修改 `layer-controls.ts` 内两个 Canvas 渲染函数。测试通过捕获 Canvas 绘制命令，约束箭头端点与中心轴的几何位置；不改变 Fabric 控件的配置或事件处理。

**Tech Stack:** TypeScript、Fabric.js 6、Vitest 3。

---

### Task 1: 约束角标几何

**Files:**
- Modify: `src/lib/fabric/__tests__/layer-controls.test.ts`
- Modify: `src/lib/fabric/layer-controls.ts`

- [x] **Step 1: 写入失败测试**

为旋转和镜像控件渲染函数增加 Canvas 命令记录测试：旋转箭头短线必须连接圆弧终点；镜像箭头起点必须为 `-12` 与 `12`。

- [x] **Step 2: 运行测试确认失败**

Run: `npm test -- src/lib/fabric/__tests__/layer-controls.test.ts`

Expected: 新增断言因现有坐标仍为旋转箭头 `(-9, -2)` 与镜像箭头 `±10` 而失败。

- [x] **Step 3: 最小化修改绘制坐标**

调整两个渲染函数中的路径坐标，仅改变箭头端点及镜像箭头的水平基准位置。

- [x] **Step 4: 运行针对性测试**

Run: `npm test -- src/lib/fabric/__tests__/layer-controls.test.ts`

Expected: PASS。

- [x] **Step 5: 全量验证**

Run: `npm test && npm run lint && npm run build`

Expected: 全部命令以状态码 0 结束。
