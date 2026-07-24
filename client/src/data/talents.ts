export type TalentId =
  | "loadout"
  | "health"
  | "petal_health"
  | "speed"
  | "magnetism"
  | "reload"
  | "damage"
  | "crafting";

export interface TalentNode {
  id: TalentId;
  name: string;
  nameZh: string;
  description: string;
  maxRank: number;
  /** cost for rank r (1-based) */
  costs: number[];
  requires?: { id: TalentId; rank: number }[];
}

export const TALENT_TREE: TalentNode[] = [
  {
    id: "loadout",
    name: "Loadout",
    nameZh: "装备栏",
    description: "增加主/副花瓣槽位（最多 10）",
    maxRank: 5,
    costs: [1, 2, 3, 4, 5],
  },
  {
    id: "health",
    name: "Health",
    nameZh: "生命",
    description: "提高花的最大生命",
    maxRank: 5,
    costs: [1, 2, 3, 4, 5],
  },
  {
    id: "petal_health",
    name: "Petal Health",
    nameZh: "花瓣生命",
    description: "花瓣更耐打",
    maxRank: 5,
    costs: [1, 2, 3, 4, 5],
    requires: [{ id: "health", rank: 1 }],
  },
  {
    id: "speed",
    name: "Speed",
    nameZh: "移速",
    description: "提高移动速度",
    maxRank: 5,
    costs: [1, 2, 2, 3, 3],
  },
  {
    id: "magnetism",
    name: "Magnetism",
    nameZh: "磁力",
    description: "扩大拾取范围",
    maxRank: 4,
    costs: [1, 2, 3, 4],
    requires: [{ id: "speed", rank: 1 }],
  },
  {
    id: "reload",
    name: "Reload",
    nameZh: "装填",
    description: "缩短花瓣重生时间",
    maxRank: 4,
    costs: [2, 2, 3, 4],
    requires: [{ id: "petal_health", rank: 1 }],
  },
  {
    id: "damage",
    name: "Damage",
    nameZh: "伤害",
    description: "提高花瓣与体伤",
    maxRank: 5,
    costs: [2, 2, 3, 4, 5],
    requires: [{ id: "loadout", rank: 1 }],
  },
  {
    id: "crafting",
    name: "Crafting",
    nameZh: "合成运",
    description: "提高合成成功率（乘算）",
    maxRank: 3,
    costs: [3, 4, 5],
    requires: [{ id: "damage", rank: 1 }],
  },
];

export type TalentRanks = Record<TalentId, number>;

export function emptyTalents(): TalentRanks {
  return {
    loadout: 0,
    health: 0,
    petal_health: 0,
    speed: 0,
    magnetism: 0,
    reload: 0,
    damage: 0,
    crafting: 0,
  };
}

export function talentCost(id: TalentId, nextRank: number): number | null {
  const node = TALENT_TREE.find((t) => t.id === id);
  if (!node || nextRank < 1 || nextRank > node.maxRank) return null;
  return node.costs[nextRank - 1] ?? null;
}

export function canUnlock(
  id: TalentId,
  ranks: TalentRanks,
): { ok: boolean; reason?: string } {
  const node = TALENT_TREE.find((t) => t.id === id);
  if (!node) return { ok: false, reason: "未知天赋" };
  const cur = ranks[id] ?? 0;
  if (cur >= node.maxRank) return { ok: false, reason: "已满级" };
  if (node.requires) {
    for (const req of node.requires) {
      if ((ranks[req.id] ?? 0) < req.rank) {
        return { ok: false, reason: "前置天赋不足" };
      }
    }
  }
  return { ok: true };
}

/** 生效加成汇总 */
export interface TalentBonuses {
  extraSlots: number;
  maxHpMult: number;
  petalHpMult: number;
  speedMult: number;
  magnetBonus: number;
  reloadMult: number;
  damageMult: number;
  craftMult: number;
}

export function computeBonuses(ranks: TalentRanks): TalentBonuses {
  return {
    extraSlots: ranks.loadout, // +1 slot per rank (base 5 → max 10)
    maxHpMult: 1 + ranks.health * 0.12,
    petalHpMult: 1 + ranks.petal_health * 0.1,
    speedMult: 1 + ranks.speed * 0.06,
    magnetBonus: ranks.magnetism * 28,
    reloadMult: Math.max(0.55, 1 - ranks.reload * 0.08),
    damageMult: 1 + ranks.damage * 0.08,
    craftMult: 1 + ranks.crafting * 0.08,
  };
}
