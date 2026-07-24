import { describe, expect, it, beforeEach } from "vitest";
import { World } from "./world";
import type { Input } from "./input";

class MemStorage {
  store = new Map<string, string>();
  getItem(k: string) {
    return this.store.has(k) ? this.store.get(k)! : null;
  }
  setItem(k: string, v: string) {
    this.store.set(k, v);
  }
  removeItem(k: string) {
    this.store.delete(k);
  }
}

function fakeInput(): Input {
  return {
    mouseX: 400,
    mouseY: 300,
    screenX: 400,
    screenY: 300,
    leftDown: false,
    rightDown: false,
    keys: new Set(),
    consumeKey: () => false,
    isDown: () => false,
    getKeyboardMove: () => null,
    isAttackHeld: () => false,
    isDefendHeld: () => false,
    destroy: () => {},
  } as unknown as Input;
}

describe("World smoke", () => {
  beforeEach(() => {
    // @ts-expect-error test env
    globalThis.localStorage = new MemStorage();
  });

  it("boots and simulates frames without throwing", () => {
    const world = new World();
    world.startGame(true);
    expect(world.phase).toBe("playing");
    expect(world.mobs.length).toBeGreaterThan(5);
    expect(world.flower.health).toBeGreaterThan(0);

    const input = fakeInput();
    for (let i = 0; i < 30; i++) {
      world.update(1 / 60, input, 800, 600);
    }
    expect(typeof world.flower.dead).toBe("boolean");
    world.craft("basic", "common", false);
    world.saveProgress();
    const raw = localStorage.getItem("petal-bloom-save-v3");
    expect(raw).toBeTruthy();
  });

  it("can travel to garden via enterZone", () => {
    const world = new World();
    world.startGame(true);
    world.enterZone("garden");
    expect(world.zoneId).toBe("garden");
    expect(world.mobs.length).toBeGreaterThan(0);
  });
});
