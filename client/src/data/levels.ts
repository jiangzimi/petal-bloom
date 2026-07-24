import { flowerBodyDamage, flowerMaxHealth } from "../math";

/** XP 曲线 — P1 可调，后续用实机表替换 */
export function xpToNextLevel(level: number): number {
  return Math.round(20 * Math.pow(1.35, Math.max(0, level - 1)));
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
    talentPointsGained: 1, // GAME_RULES ~每级 1 TP
  };
}
