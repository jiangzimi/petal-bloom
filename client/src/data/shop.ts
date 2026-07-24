import type { PetalKind } from "./petals";
import type { RarityId } from "./rarities";

export interface ShopOffer {
  id: string;
  kind: PetalKind;
  rarity: RarityId;
  price: number;
}

export interface ChallengeDef {
  id: string;
  mobLabel: string;
  /** simple counter key */
  targetKills: number;
  stars: number;
  /** zone hint */
  zoneHint: string;
}

/** 基础标价（GAME_RULES） */
export function basePrice(rarity: RarityId): number {
  switch (rarity) {
    case "legendary":
      return 20;
    case "mythic":
      return 400;
    case "ultra":
      return 12000;
    case "super":
      return 600000;
    case "epic":
      return 5;
    case "rare":
      return 2;
    case "unusual":
      return 1;
    default:
      return 1;
  }
}

const SHOP_POOL: { kind: PetalKind; rarity: RarityId }[] = [
  { kind: "stinger", rarity: "unusual" },
  { kind: "faster", rarity: "unusual" },
  { kind: "rose", rarity: "rare" },
  { kind: "leaf", rarity: "rare" },
  { kind: "wing", rarity: "rare" },
  { kind: "missile", rarity: "epic" },
  { kind: "magnet", rarity: "epic" },
  { kind: "bone", rarity: "epic" },
  { kind: "cactus", rarity: "legendary" },
  { kind: "shell", rarity: "legendary" },
  { kind: "corn", rarity: "mythic" },
  { kind: "iris", rarity: "mythic" },
];

export function rollShopOffers(seed: number): ShopOffer[] {
  // deterministic-ish from day seed
  let s = seed || 1;
  const rand = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0xffffffff;
  };
  const picks: ShopOffer[] = [];
  const used = new Set<string>();
  while (picks.length < 6 && used.size < SHOP_POOL.length) {
    const item = SHOP_POOL[Math.floor(rand() * SHOP_POOL.length)]!;
    const key = `${item.kind}:${item.rarity}`;
    if (used.has(key)) continue;
    used.add(key);
    picks.push({
      id: key,
      kind: item.kind,
      rarity: item.rarity,
      price: basePrice(item.rarity),
    });
  }
  return picks;
}

export function dailyChallenges(seed: number): ChallengeDef[] {
  const variants: ChallengeDef[] = [
    {
      id: "kill_bee",
      mobLabel: "蜜蜂",
      targetKills: 15,
      stars: 8,
      zoneHint: "训练场/花园",
    },
    {
      id: "kill_spider",
      mobLabel: "蜘蛛",
      targetKills: 8,
      stars: 15,
      zoneHint: "花园",
    },
    {
      id: "kill_scorpion",
      mobLabel: "蝎子",
      targetKills: 5,
      stars: 25,
      zoneHint: "沙漠",
    },
    {
      id: "kill_crab",
      mobLabel: "螃蟹",
      targetKills: 6,
      stars: 22,
      zoneHint: "海洋",
    },
    {
      id: "kill_any",
      mobLabel: "任意怪物",
      targetKills: 40,
      stars: 12,
      zoneHint: "任意区域",
    },
  ];
  let s = seed;
  const out: ChallengeDef[] = [];
  const pool = [...variants];
  for (let i = 0; i < 3 && pool.length; i++) {
    s = (s * 1103515245 + 12345) >>> 0;
    const idx = s % pool.length;
    out.push(pool.splice(idx, 1)[0]!);
  }
  return out;
}

export function daySeed(): number {
  const d = new Date();
  return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
}
