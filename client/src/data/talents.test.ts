import { describe, expect, it } from "vitest";
import {
  canUnlock,
  computeBonuses,
  emptyTalents,
  talentCost,
} from "./talents";

describe("talents", () => {
  it("loadout costs and max rank", () => {
    expect(talentCost("loadout", 1)).toBe(1);
    expect(talentCost("loadout", 5)).toBe(5);
    expect(talentCost("loadout", 6)).toBeNull();
  });

  it("requires prerequisites", () => {
    const r = emptyTalents();
    expect(canUnlock("petal_health", r).ok).toBe(false);
    r.health = 1;
    expect(canUnlock("petal_health", r).ok).toBe(true);
  });

  it("bonuses scale with ranks", () => {
    const r = emptyTalents();
    r.loadout = 3;
    r.health = 2;
    r.crafting = 2;
    const b = computeBonuses(r);
    expect(b.extraSlots).toBe(3);
    expect(b.maxHpMult).toBeCloseTo(1.24);
    expect(b.craftMult).toBeCloseTo(1.16);
  });
});
