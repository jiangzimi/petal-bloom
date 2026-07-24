import { describe, expect, it } from "vitest";
import { getPetalStats, ALL_PETAL_KINDS } from "./data/petals";
import { MOB_ARCHETYPES } from "./data/mobs";
import { Inventory } from "./inventory";
import { createFlower, createMob, rebuildPetals } from "./entities";
import { computeBonuses, emptyTalents } from "./data/talents";

describe("content completeness", () => {
  it("has many petal kinds", () => {
    expect(ALL_PETAL_KINDS.length).toBeGreaterThanOrEqual(20);
  });

  it("petal stats scale with rarity", () => {
    const c = getPetalStats("basic", "common");
    const u = getPetalStats("basic", "unusual");
    expect(u.damage).toBeCloseTo(c.damage * 3);
  });

  it("all mobs have drops", () => {
    for (const m of Object.values(MOB_ARCHETYPES)) {
      expect(m.drops.length).toBeGreaterThan(0);
    }
  });
});

describe("combat entities", () => {
  it("rebuilds petals from loadout", () => {
    const f = createFlower(0, 0, "t");
    f.primary = [
      { kind: "basic", rarity: "common" },
      { kind: "rose", rarity: "common" },
      null,
      null,
      null,
    ];
    rebuildPetals(f, computeBonuses(emptyTalents()));
    expect(f.petals.length).toBe(2);
    expect(f.petals.some((p) => p.healPerSec > 0)).toBe(true);
  });

  it("creates scaled mobs", () => {
    const m = createMob(1, "scorpion", "epic", 0, 0);
    expect(m.health).toBeGreaterThan(50);
    expect(m.ranged).toBe(true);
  });
});

describe("inventory progression loop", () => {
  it("can craft through several rarities with lucky rng", () => {
    const inv = new Inventory();
    inv.add("stinger", "common", 50);
    // always succeed
    for (let i = 0; i < 5; i++) {
      inv.craftOnce("stinger", "common", () => 0);
    }
    expect(inv.get("stinger", "unusual")).toBeGreaterThanOrEqual(5);
    inv.craftOnce("stinger", "unusual", () => 0);
    expect(inv.get("stinger", "rare")).toBe(1);
  });
});
