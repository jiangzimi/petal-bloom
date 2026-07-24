import { flowerBodyDamage, flowerMaxHealth } from "../math";

/**
 * XP 曲线 — 对齐 docs/PROGRESSION.md
 * 比 1.35 更平缓，前期升级更快，中期不至于爆炸。
 */
export function xpToNextLevel(level: number): number {
  const lv = Math.max(1, level);
  // Lv1→2: 18, Lv5≈48, Lv10≈165, Lv15≈560, Lv20≈1900
  return Math.round(18 * Math.pow(1.28, lv - 1));
}

export function applyLevelUp(level: number): {
  level: number;
  maxHealth: number;
  bodyDamage: number;
  xpToLevel: number;
  talentPointsGained: number;
} {
  const next = level + 1;
  return {
    level: next,
    maxHealth: flowerMaxHealth(next),
    bodyDamage: flowerBodyDamage(next),
    xpToLevel: xpToNextLevel(next),
    talentPointsGained: 1,
  };
}

/** 体伤曲线：略加快前 15 级成长，保证花园可玩 */
export function bodyDamageAtLevel(level: number): number {
  return 25 * Math.pow(1.035, Math.min(level, 75) - 1);
}
