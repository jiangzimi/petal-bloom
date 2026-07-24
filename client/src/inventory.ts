import {
  CRAFT_COST,
  canCraftRarity,
  craftSuccessRate,
  rollCraftAttempt,
  type CraftAttemptResult,
} from "./data/crafting";
import {
  PETAL_ARCHETYPES,
  type LoadoutEntry,
  type PetalKind,
} from "./data/petals";
import {
  RARITIES,
  RARITY_ORDER,
  isRarityId,
  type RarityId,
} from "./data/rarities";

export function invKey(kind: PetalKind, rarity: RarityId): string {
  return `${kind}:${rarity}`;
}

export function parseInvKey(key: string): { kind: PetalKind; rarity: RarityId } | null {
  const [kind, rarity] = key.split(":");
  if (!kind || !rarity) return null;
  if (!(kind in PETAL_ARCHETYPES) || !isRarityId(rarity)) return null;
  return { kind: kind as PetalKind, rarity };
}

export interface InventoryStack {
  kind: PetalKind;
  rarity: RarityId;
  count: number;
}

export interface CraftLogEntry {
  at: number;
  kind: PetalKind;
  result: CraftAttemptResult;
}

/**
 * 账号库存：kind+rarity → 数量（含已装备，装备不单独扣减）。
 * 合成消耗总量；若装备数超过剩余量则由 World 校正栏位。
 */
export class Inventory {
  private counts = new Map<string, number>();
  craftLog: CraftLogEntry[] = [];
  lastCraftMessage = "";

  get(kind: PetalKind, rarity: RarityId): number {
    return this.counts.get(invKey(kind, rarity)) ?? 0;
  }

  set(kind: PetalKind, rarity: RarityId, n: number): void {
    const k = invKey(kind, rarity);
    if (n <= 0) this.counts.delete(k);
    else this.counts.set(k, Math.floor(n));
  }

  add(kind: PetalKind, rarity: RarityId, n = 1): void {
    this.set(kind, rarity, this.get(kind, rarity) + n);
  }

  remove(kind: PetalKind, rarity: RarityId, n: number): boolean {
    const have = this.get(kind, rarity);
    if (have < n) return false;
    this.set(kind, rarity, have - n);
    return true;
  }

  /** 所有非空堆叠，按稀有度高→低、名称排序 */
  listStacks(): InventoryStack[] {
    const out: InventoryStack[] = [];
    for (const [key, count] of this.counts) {
      if (count <= 0) continue;
      const parsed = parseInvKey(key);
      if (!parsed) continue;
      out.push({ ...parsed, count });
    }
    out.sort((a, b) => {
      const ri = RARITY_ORDER.indexOf(b.rarity) - RARITY_ORDER.indexOf(a.rarity);
      if (ri !== 0) return ri;
      return a.kind.localeCompare(b.kind);
    });
    return out;
  }

  /** 可合成的堆叠（≥5 且未到顶） */
  listCraftable(): InventoryStack[] {
    return this.listStacks().filter(
      (s) => s.count >= CRAFT_COST && canCraftRarity(s.rarity),
    );
  }

  craftOnce(
    kind: PetalKind,
    rarity: RarityId,
    rng: () => number = Math.random,
    rateMult = 1,
  ): CraftAttemptResult | null {
    if (this.get(kind, rarity) < CRAFT_COST) return null;
    if (!canCraftRarity(rarity)) return null;

    const result = rollCraftAttempt(rarity, rng, rateMult);
    if (result.consumed <= 0) return null;
    if (this.get(kind, rarity) < result.consumed) return null;

    this.remove(kind, rarity, result.consumed);
    if (result.success && result.to) {
      this.add(kind, result.to, result.produced);
    }

    this.craftLog.unshift({ at: Date.now(), kind, result });
    if (this.craftLog.length > 40) this.craftLog.length = 40;

    const name = PETAL_ARCHETYPES[kind].nameZh;
    const fromZh = RARITIES[rarity].nameZh;
    if (result.success && result.to) {
      const toZh = RARITIES[result.to].nameZh;
      this.lastCraftMessage = `合成成功！获得 ${toZh} ${name}`;
    } else {
      this.lastCraftMessage = `合成失败，损失 ${result.consumed} 个${fromZh} ${name}`;
    }
    return result;
  }

  /** 连续尝试直到材料不足；maxAttempts 防止死循环 */
  craftMany(
    kind: PetalKind,
    rarity: RarityId,
    maxAttempts = 200,
    rng: () => number = Math.random,
    rateMult = 1,
  ): CraftAttemptResult[] {
    const results: CraftAttemptResult[] = [];
    for (let i = 0; i < maxAttempts; i++) {
      if (this.get(kind, rarity) < CRAFT_COST) break;
      const r = this.craftOnce(kind, rarity, rng, rateMult);
      if (!r) break;
      results.push(r);
    }
    if (results.length > 1) {
      const ok = results.filter((r) => r.success).length;
      const fail = results.length - ok;
      this.lastCraftMessage = `批量合成：成功 ${ok} · 失败 ${fail}`;
    }
    return results;
  }

  toJSON(): Record<string, number> {
    return Object.fromEntries(this.counts);
  }

  loadJSON(data: Record<string, number> | undefined): void {
    this.counts.clear();
    if (!data) return;
    for (const [k, v] of Object.entries(data)) {
      if (typeof v === "number" && v > 0 && parseInvKey(k)) {
        this.counts.set(k, Math.floor(v));
      }
    }
  }

  /** 统计某 type+rarity 在 loadout 中占用数量 */
  static countEquipped(
    primary: (LoadoutEntry | null)[],
    secondary: (LoadoutEntry | null)[],
    kind: PetalKind,
    rarity: RarityId,
  ): number {
    let n = 0;
    for (const s of primary) {
      if (s && s.kind === kind && s.rarity === rarity) n += 1;
    }
    for (const s of secondary) {
      if (s && s.kind === kind && s.rarity === rarity) n += 1;
    }
    return n;
  }
}

export function craftRateLabel(rarity: RarityId): string {
  const r = craftSuccessRate(rarity);
  if (r === null) return "—";
  if (r < 0.01) return `${(r * 100).toFixed(1)}%`;
  return `${Math.round(r * 100)}%`;
}
