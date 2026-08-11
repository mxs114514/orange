import { ButtonActivationGuard, BUTTON_DEBOUNCE_MS } from "@/lib/interactions/button-activation-guard";
import { describe, expect, it } from "vitest";

describe("按钮防重复触发", () => {
  it("将防重复触发窗口设为半秒", () => {
    expect(BUTTON_DEBOUNCE_MS).toBe(500);
  });

  it("拦截同一按钮半秒内的重复点击，但不影响其他按钮", () => {
    const guard = new ButtonActivationGuard();
    const stickerButton = {};
    const exportButton = {};

    expect(guard.allows(stickerButton, 1_000)).toBe(true);
    expect(guard.allows(stickerButton, 1_000 + BUTTON_DEBOUNCE_MS - 1)).toBe(false);
    expect(guard.allows(exportButton, 1_000 + BUTTON_DEBOUNCE_MS - 1)).toBe(true);
    expect(guard.allows(stickerButton, 1_000 + BUTTON_DEBOUNCE_MS)).toBe(true);
  });
});
