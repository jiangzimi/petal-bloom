import { describe, expect, it } from "vitest";
import { circlesOverlap, flowerMaxHealth, lerp } from "./math";

describe("flowerMaxHealth", () => {
  it("level 1 is 200", () => {
    expect(flowerMaxHealth(1)).toBeCloseTo(200, 5);
  });

  it("grows with level", () => {
    expect(flowerMaxHealth(10)).toBeGreaterThan(flowerMaxHealth(1));
  });

  it("caps growth after 75", () => {
    expect(flowerMaxHealth(75)).toBeCloseTo(flowerMaxHealth(100), 5);
  });
});

describe("circlesOverlap", () => {
  it("detects overlap", () => {
    expect(circlesOverlap(0, 0, 10, 15, 0, 10)).toBe(true);
    expect(circlesOverlap(0, 0, 10, 50, 0, 10)).toBe(false);
  });
});

describe("lerp", () => {
  it("interpolates", () => {
    expect(lerp(0, 10, 0.5)).toBe(5);
  });
});
