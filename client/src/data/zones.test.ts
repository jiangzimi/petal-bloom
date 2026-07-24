import { describe, expect, it } from "vitest";
import { mobsForZone } from "./mobs";
import { pickZoneRarity, ZONES } from "./zones";

describe("zones", () => {
  it("has four playable zones", () => {
    expect(Object.keys(ZONES)).toEqual(
      expect.arrayContaining(["training", "garden", "desert", "ocean"]),
    );
  });

  it("training has portal to garden", () => {
    expect(ZONES.training.portals.some((p) => p.targetZone === "garden")).toBe(
      true,
    );
  });

  it("each zone has spawnable mobs", () => {
    for (const id of Object.keys(ZONES)) {
      expect(mobsForZone(id).length).toBeGreaterThan(0);
    }
  });

  it("pickZoneRarity returns valid rarity", () => {
    const r = pickZoneRarity(ZONES.desert);
    expect(ZONES.desert.rarityWeights.some((w) => w.rarity === r)).toBe(true);
  });
});
