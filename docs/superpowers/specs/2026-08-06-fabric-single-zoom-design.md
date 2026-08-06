# Fabric 单次预览缩放设计

## 问题

当前预览同时缩小 Canvas 的 CSS 尺寸和 Fabric viewport transform。高分辨率背景图因此被缩小两次，且中心坐标同步向左上压缩。

## 方案

- 预览缩放仅由 Fabric 的单个 `zoom` 表达。
- Canvas 的显示与后备尺寸都设置为 `文档尺寸 × zoom`；viewport transform 同样设置为该 `zoom`，把原始文档坐标正确映射到该预览尺寸。
- 不再使用 `cssOnly: true` 产生第二层浏览器缩放。
- 原图大小导出使用 `multiplier: 1 / canvas.getZoom()`，将预览画布还原为原始文档像素尺寸。

## 验收

- 大图背景图在预览画布中居中且铺满，不在左上角缩小。
- 当前预览缩放为小数时，导出 PNG 的像素宽高仍等于背景图原始宽高。
- 小图（zoom 为 1）行为不变。
