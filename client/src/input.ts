export class Input {
  mouseX = 0;
  mouseY = 0;
  screenX = 0;
  screenY = 0;
  leftDown = false;
  rightDown = false;
  keys = new Set<string>();

  /** 虚拟摇杆（触控）归一化方向，null=未使用 */
  stick: { x: number; y: number } | null = null;
  touchAttack = false;
  touchDefend = false;

  private canvas: HTMLCanvasElement;
  private pointers = new Map<number, { x: number; y: number; role: "stick" | "btn" | "aim" }>();
  private stickOrigin: { x: number; y: number } | null = null;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    canvas.addEventListener("mousemove", this.onMove);
    canvas.addEventListener("mousedown", this.onDown);
    canvas.addEventListener("mouseup", this.onUp);
    canvas.addEventListener("contextmenu", (e) => e.preventDefault());
    canvas.addEventListener("touchstart", this.onTouchStart, { passive: false });
    canvas.addEventListener("touchmove", this.onTouchMove, { passive: false });
    canvas.addEventListener("touchend", this.onTouchEnd, { passive: false });
    canvas.addEventListener("touchcancel", this.onTouchEnd, { passive: false });
    window.addEventListener("keydown", this.onKeyDown);
    window.addEventListener("keyup", this.onKeyUp);
    window.addEventListener("blur", this.onBlur);
  }

  destroy(): void {
    this.canvas.removeEventListener("mousemove", this.onMove);
    this.canvas.removeEventListener("mousedown", this.onDown);
    this.canvas.removeEventListener("mouseup", this.onUp);
    this.canvas.removeEventListener("touchstart", this.onTouchStart);
    this.canvas.removeEventListener("touchmove", this.onTouchMove);
    this.canvas.removeEventListener("touchend", this.onTouchEnd);
    this.canvas.removeEventListener("touchcancel", this.onTouchEnd);
    window.removeEventListener("keydown", this.onKeyDown);
    window.removeEventListener("keyup", this.onKeyUp);
    window.removeEventListener("blur", this.onBlur);
  }

  private setPointerFromClient(clientX: number, clientY: number): void {
    const rect = this.canvas.getBoundingClientRect();
    this.screenX = clientX - rect.left;
    this.screenY = clientY - rect.top;
    this.mouseX = this.screenX;
    this.mouseY = this.screenY;
  }

  private onMove = (e: MouseEvent): void => {
    this.setPointerFromClient(e.clientX, e.clientY);
  };

  private onDown = (e: MouseEvent): void => {
    if (e.button === 0) this.leftDown = true;
    if (e.button === 2) this.rightDown = true;
  };

  private onUp = (e: MouseEvent): void => {
    if (e.button === 0) this.leftDown = false;
    if (e.button === 2) this.rightDown = false;
  };

  private onTouchStart = (e: TouchEvent): void => {
    e.preventDefault();
    const rect = this.canvas.getBoundingClientRect();
    for (const t of Array.from(e.changedTouches)) {
      const x = t.clientX - rect.left;
      const y = t.clientY - rect.top;
      // 左半屏摇杆，右半屏瞄准/进攻
      if (x < rect.width * 0.42) {
        this.stickOrigin = { x, y };
        this.pointers.set(t.identifier, { x, y, role: "stick" });
        this.stick = { x: 0, y: 0 };
      } else {
        this.pointers.set(t.identifier, { x, y, role: "aim" });
        this.setPointerFromClient(t.clientX, t.clientY);
        this.leftDown = true;
        this.touchAttack = true;
      }
    }
  };

  private onTouchMove = (e: TouchEvent): void => {
    e.preventDefault();
    const rect = this.canvas.getBoundingClientRect();
    for (const t of Array.from(e.changedTouches)) {
      const p = this.pointers.get(t.identifier);
      if (!p) continue;
      const x = t.clientX - rect.left;
      const y = t.clientY - rect.top;
      p.x = x;
      p.y = y;
      if (p.role === "stick" && this.stickOrigin) {
        const dx = x - this.stickOrigin.x;
        const dy = y - this.stickOrigin.y;
        const len = Math.hypot(dx, dy) || 1;
        const max = 56;
        const s = Math.min(1, len / max);
        this.stick = { x: (dx / len) * s, y: (dy / len) * s };
      } else if (p.role === "aim") {
        this.setPointerFromClient(t.clientX, t.clientY);
      }
    }
  };

  private onTouchEnd = (e: TouchEvent): void => {
    e.preventDefault();
    for (const t of Array.from(e.changedTouches)) {
      const p = this.pointers.get(t.identifier);
      if (!p) continue;
      this.pointers.delete(t.identifier);
      if (p.role === "stick") {
        this.stick = null;
        this.stickOrigin = null;
      }
      if (p.role === "aim") {
        // 若还有其他 aim 触点则保持
        let stillAim = false;
        for (const q of this.pointers.values()) {
          if (q.role === "aim") stillAim = true;
        }
        if (!stillAim) {
          this.leftDown = false;
          this.touchAttack = false;
        }
      }
    }
  };

  private onKeyDown = (e: KeyboardEvent): void => {
    const k = e.key.toLowerCase();
    this.keys.add(k);
    if (
      k === "arrowup" ||
      k === "arrowdown" ||
      k === "arrowleft" ||
      k === "arrowright" ||
      k === " " ||
      k === "spacebar"
    ) {
      e.preventDefault();
    }
  };

  private onKeyUp = (e: KeyboardEvent): void => {
    this.keys.delete(e.key.toLowerCase());
  };

  private onBlur = (): void => {
    this.leftDown = false;
    this.rightDown = false;
    this.keys.clear();
    this.stick = null;
    this.touchAttack = false;
    this.touchDefend = false;
    this.pointers.clear();
  };

  isDown(key: string): boolean {
    return this.keys.has(key.toLowerCase());
  }

  getKeyboardMove(): { x: number; y: number } | null {
    if (this.stick && (Math.abs(this.stick.x) > 0.08 || Math.abs(this.stick.y) > 0.08)) {
      const len = Math.hypot(this.stick.x, this.stick.y) || 1;
      return { x: this.stick.x / len, y: this.stick.y / len };
    }
    let x = 0;
    let y = 0;
    if (this.isDown("a") || this.isDown("arrowleft")) x -= 1;
    if (this.isDown("d") || this.isDown("arrowright")) x += 1;
    if (this.isDown("w") || this.isDown("arrowup")) y -= 1;
    if (this.isDown("s") || this.isDown("arrowdown")) y += 1;
    if (x === 0 && y === 0) return null;
    const len = Math.hypot(x, y);
    return { x: x / len, y: y / len };
  }

  isAttackHeld(): boolean {
    return (
      this.leftDown ||
      this.touchAttack ||
      this.isDown(" ") ||
      this.isDown("spacebar")
    );
  }

  isDefendHeld(): boolean {
    return this.rightDown || this.touchDefend || this.isDown("shift");
  }

  /** 移动端防守按钮可调用 */
  setTouchDefend(v: boolean): void {
    this.touchDefend = v;
  }

  consumeKey(key: string): boolean {
    const k = key.toLowerCase();
    if (this.keys.has(k)) {
      this.keys.delete(k);
      return true;
    }
    return false;
  }
}
