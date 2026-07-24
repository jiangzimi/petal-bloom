import type { RarityId } from "./rarities";
import { NEXT_RARITY, RARITY_ORDER } from "./rarities";

/** GAME_RULES §7.3 — 5 合 1 成功率 */
export const CRAFT_SUCCESS_RATE: Partial<Record<RarityId, number>> = {
  common: 0.64,
  unusual: 0.32,
  rare: 0.16,
  epic: 0.08,
  legendary: 0.04,
  mythic: 0.02,
  ultra: 0.01,
  super: 0.001, // Super → Eternal
};

export const CRAFT_COST = 5;

export function craftSuccessRate(from: RarityId): number | null {
  if (!(from in CRAFT_SUCCESS_RATE)) return null;
  if (!NEXT_RARITY[from]) return null;
  return CRAFT_SUCCESS_RATE[from] ?? null;
}

export function canCraftRarity(from: RarityId): boolean {
  return craftSuccessRate(from) !== null;
}

/**
 * 单次合成尝试结果。
 * 成功：消耗 5，得到 1 个高一档。
 * 失败：消耗 1–4 个材料（均匀随机）。
 */
export interface CraftAttemptResult {
  success: boolean;
  from: RarityId;
  to: RarityId | null;
  consumed: number;
  produced: number;
  rate: number;
  roll: number;
}

export function rollCraftAttempt(
  from: RarityId,
  rng: () => number = Math.random,
  rateMult = 1,
): CraftAttemptResult {
  const base = craftSuccessRate(from);
  const to = NEXT_RARITY[from] ?? null;
  if (base === null || !to) {
    return {
      success: false,
      from,
      to: null,
      consumed: 0,
      produced: 0,
      rate: 0,
      roll: 1,
    };
  }
  const rate = Math.min(0.95, base * rateMult);
  const roll = rng();
  if (roll < rate) {
    return {
      success: true,
      from,
      to,
      consumed: CRAFT_COST,
      produced: 1,
      rate,
      roll,
    };
  }
  // 失败损失 1–4
  const lost = 1 + Math.floor(rng() * 4);
  return {
    success: false,
    from,
    to,
    consumed: lost,
    produced: 0,
    rate,
    roll,
  };
}

/** 期望材料数约 2.5/c + 2.5（Wiki） */
export function expectedCraftCost(from: RarityId): number | null {
  const c = craftSuccessRate(from);
  if (c === null || c <= 0) return null;
  return 2.5 / c + 2.5;
}

export function rarityIndex(r: RarityId): number {
  return RARITY_ORDER.indexOf(r);
}
