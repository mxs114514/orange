export const BUTTON_DEBOUNCE_MS = 1_000;

// 以按钮实例为粒度拦截重复触发，避免贴图、导出等操作被快速连续执行。
export class ButtonActivationGuard {
  private readonly lastActivatedAt = new WeakMap<object, number>();

  allows(button: object, now: number) {
    const lastTime = this.lastActivatedAt.get(button);
    if (lastTime !== undefined && now - lastTime < BUTTON_DEBOUNCE_MS) return false;
    this.lastActivatedAt.set(button, now);
    return true;
  }
}
