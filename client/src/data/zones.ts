import type { RarityId } from "./rarities";

export type ZoneId = "training" | "garden" | "desert" | "ocean";

export interface PortalDef {
  id: string;
  x: number;
  y: number;
  radius: number;
  targetZone: ZoneId;
  label: string;
}

export interface ZoneDef {
  id: ZoneId;
  name: string;
  nameZh: string;
  mapW: number;
  mapH: number;
  bg: string;
  bgAccent: string;
  spawnX: number;
  spawnY: number;
  /** 刷怪稀有度权重 */
  rarityWeights: { rarity: RarityId; weight: number }[];
  mobCount: number;
  portals: PortalDef[];
  danger: number;
}

export const ZONES: Record<ZoneId, ZoneDef> = {
  training: {
    id: "training",
    name: "Training Grounds",
    nameZh: "训练场",
    mapW: 2400,
    mapH: 1800,
    bg: "#1ea761",
    bgAccent: "rgba(255,255,255,0.08)",
    spawnX: 1200,
    spawnY: 900,
    // 前期友好：多数 Common，少量 Unusual，极低 Rare 惊喜
    rarityWeights: [
      { rarity: "common", weight: 70 },
      { rarity: "unusual", weight: 28 },
      { rarity: "rare", weight: 2 },
    ],
    mobCount: 32,
    portals: [
      {
        id: "to-garden",
        x: 2200,
        y: 900,
        radius: 48,
        targetZone: "garden",
        label: "花园 →",
      },
    ],
    danger: 1,
  },
  garden: {
    id: "garden",
    name: "Garden",
    nameZh: "花园",
    mapW: 3600,
    mapH: 2800,
    bg: "#2e8b57",
    bgAccent: "rgba(200,255,180,0.07)",
    spawnX: 400,
    spawnY: 1400,
    rarityWeights: [
      { rarity: "common", weight: 40 },
      { rarity: "unusual", weight: 35 },
      { rarity: "rare", weight: 18 },
      { rarity: "epic", weight: 7 },
    ],
    mobCount: 50,
    portals: [
      {
        id: "to-training",
        x: 200,
        y: 1400,
        radius: 48,
        targetZone: "training",
        label: "← 训练场",
      },
      {
        id: "to-desert",
        x: 3400,
        y: 600,
        radius: 48,
        targetZone: "desert",
        label: "沙漠 →",
      },
      {
        id: "to-ocean",
        x: 3400,
        y: 2200,
        radius: 48,
        targetZone: "ocean",
        label: "海洋 →",
      },
    ],
    danger: 2,
  },
  desert: {
    id: "desert",
    name: "Desert",
    nameZh: "沙漠",
    mapW: 3200,
    mapH: 2600,
    bg: "#d4a84b",
    bgAccent: "rgba(255,240,200,0.1)",
    spawnX: 300,
    spawnY: 1300,
    rarityWeights: [
      { rarity: "unusual", weight: 25 },
      { rarity: "rare", weight: 42 },
      { rarity: "epic", weight: 25 },
      { rarity: "legendary", weight: 8 },
    ],
    mobCount: 46,
    portals: [
      {
        id: "back-garden",
        x: 180,
        y: 1300,
        radius: 48,
        targetZone: "garden",
        label: "← 花园",
      },
    ],
    danger: 3,
  },
  ocean: {
    id: "ocean",
    name: "Ocean",
    nameZh: "海洋",
    mapW: 3400,
    mapH: 2400,
    bg: "#1a6b8a",
    bgAccent: "rgba(120,220,255,0.08)",
    spawnX: 300,
    spawnY: 1200,
    rarityWeights: [
      { rarity: "unusual", weight: 22 },
      { rarity: "rare", weight: 40 },
      { rarity: "epic", weight: 28 },
      { rarity: "legendary", weight: 10 },
    ],
    mobCount: 44,
    portals: [
      {
        id: "back-garden-o",
        x: 180,
        y: 1200,
        radius: 48,
        targetZone: "garden",
        label: "← 花园",
      },
    ],
    danger: 3,
  },
};

export function pickZoneRarity(zone: ZoneDef): RarityId {
  const total = zone.rarityWeights.reduce((s, w) => s + w.weight, 0);
  let r = Math.random() * total;
  for (const w of zone.rarityWeights) {
    r -= w.weight;
    if (r <= 0) return w.rarity;
  }
  return "common";
}
