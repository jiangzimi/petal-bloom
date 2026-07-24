import { describe, expect, it } from "vitest";
import {
  CRAFT_COST,
  craftSuccessRate,
  expectedCraftCost,
  rollCraftAttempt,
} from "./crafting";
import { NEXT_RARITY } from "./rarities";
import { Inventory } from "../inventory";

describe("craftSuccessRate", () => {
  it("matches GAME_RULES table", () => {
    expect(craftSuccessRate("common")).toBeCloseTo(0.64);
    expect(craftSuccessRate("unusual")).toBeCloseTo(0.32);
    expect(craftSuccessRate("rare")).toBeCloseTo(0.16);
    expect(craftSuccessRate("epic")).toBeCloseTo(0.08);
    expect(craftSuccessRate("legendary")).toBeCloseTo(0.04);
    expect(craftSuccessRate("mythic")).toBeCloseTo(0.02);
    expect(craftSuccessRate("ultra")).toBeCloseTo(0.01);
    expect(craftSuccessRate("super")).toBeCloseTo(0.001);
    expect(craftSuccessRate("eternal")).toBeNull();
  });
});

describe("rollCraftAttempt", () => {
  it("success consumes 5 and produces next rarity", () => {
    const r = rollCraftAttempt("common", () => 0); // always success
    expect(r.success).toBe(true);
    expect(r.consumed).toBe(CRAFT_COST);
    expect(r.produced).toBe(1);
    expect(r.to).toBe(NEXT_RARITY.common);
  });

  it("failure consumes 1-4", () => {
    const r = rollCraftAttempt("common", () => 0.99); // fail
    expect(r.success).toBe(false);
    expect(r.consumed).toBeGreaterThanOrEqual(1);
    expect(r.consumed).toBeLessThanOrEqual(4);
    expect(r.produced).toBe(0);
  });
});

describe("Inventory.craftOnce", () => {
  it("requires 5 materials", () => {
    const inv = new Inventory();
    inv.add("basic", "common", 4);
    expect(inv.craftOnce("basic", "common", () => 0)).toBeNull();
  });

  it("success upgrades stack", () => {
    const inv = new Inventory();
    inv.add("basic", "common", 5);
    const r = inv.craftOnce("basic", "common", () => 0);
    expect(r?.success).toBe(true);
    expect(inv.get("basic", "common")).toBe(0);
    expect(inv.get("basic", "unusual")).toBe(1);
  });

  it("failure only loses some commons", () => {
    const inv = new Inventory();
    inv.add("rose", "common", 10);
    // roll: first for success check fail, second for loss amount
    let i = 0;
    const rng = () => {
      i += 1;
      if (i === 1) return 0.99;
      return 0.0; // lost = 1
    };
    const r = inv.craftOnce("rose", "common", rng);
    expect(r?.success).toBe(false);
    expect(inv.get("rose", "common")).toBe(10 - (r?.consumed ?? 0));
    expect(inv.get("rose", "unusual")).toBe(0);
  });
});

describe("expectedCraftCost", () => {
  it("is finite for craftable rarities", () => {
    expect(expectedCraftCost("common")).toBeGreaterThan(CRAFT_COST);
    expect(expectedCraftCost("eternal")).toBeNull();
  });
});
