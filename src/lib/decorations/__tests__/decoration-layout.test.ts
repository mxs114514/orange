import { describe, expect, it } from "vitest";
import { generateDecorationPlan } from "../decoration-renderer";

// 随机点缀必须可复现，并始终避开文字保护区。
describe("automatic decorations", () => {
  const bounds = [{ left: 300, top: 160, right: 900, bottom: 420 }];

  it("is deterministic for the same seed and canvas", () => {
    expect(generateDecorationPlan(1200, 600, 71, 64, bounds)).toEqual(
      generateDecorationPlan(1200, 600, 71, 64, bounds)
    );
  });

  it("does not place decorations inside protected text bounds", () => {
    const plan = generateDecorationPlan(1200, 600, 71, 100, bounds);
    expect(plan.every((item) => item.x < 300 || item.x > 900 || item.y < 160 || item.y > 420)).toBe(true);
  });
});
