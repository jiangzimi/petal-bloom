import type { PetalKind } from "./petals";
import type { RarityId } from "./rarities";
import { scaleStat } from "./rarities";

export type MobKind =
  | "ladybug"
  | "bee"
  | "baby_ant"
  | "rock"
  | "spider"
  | "hornet"
  | "worker_ant"
  | "soldier_ant"
  | "centipede"
  | "scorpion"
  | "crab"
  | "jellyfish"
  | "cactus_mob"
  | "beetle"
  | "firefly"
  | "ant_hole";

export type MobBehavior = "passive" | "neutral" | "aggressive";

export interface MobArchetype {
  kind: MobKind;
  name: string;
  nameZh: string;
  baseHealth: number;
  baseBodyDamage: number;
  baseArmor: number;
  baseXp: number;
  radius: number;
  speed: number;
  aggressiveSpeed: number;
  behavior: MobBehavior;
  color: string;
  accent: string;
  drops: { kind: PetalKind; weight: number }[];
  /** zones that spawn this mob */
  zones: string[];
  ranged?: boolean;
  segment?: boolean;
  /** 静态窝：受击/定时刷出子怪 */
  spawner?: boolean;
}

export const MOB_ARCHETYPES: Record<MobKind, MobArchetype> = {
  ladybug: {
    kind: "ladybug",
    name: "Ladybug",
    nameZh: "瓢虫",
    baseHealth: 25,
    baseBodyDamage: 10,
    baseArmor: 0,
    baseXp: 5,
    radius: 18,
    speed: 55,
    aggressiveSpeed: 95,
    behavior: "neutral",
    color: "#e23d3d",
    accent: "#1a1a1a",
    drops: [
      { kind: "rose", weight: 3 },
      { kind: "light", weight: 2 },
      { kind: "dahlia", weight: 1 },
      { kind: "basic", weight: 1 },
    ],
    zones: ["training", "garden"],
  },
  bee: {
    kind: "bee",
    name: "Bee",
    nameZh: "蜜蜂",
    baseHealth: 20,
    baseBodyDamage: 30,
    baseArmor: 0,
    baseXp: 6,
    radius: 16,
    speed: 70,
    aggressiveSpeed: 130,
    behavior: "passive",
    color: "#f5d547",
    accent: "#222",
    drops: [
      { kind: "stinger", weight: 3 },
      { kind: "pollen", weight: 2 },
      { kind: "basic", weight: 1 },
    ],
    zones: ["training", "garden"],
  },
  baby_ant: {
    kind: "baby_ant",
    name: "Baby Ant",
    nameZh: "幼蚁",
    baseHealth: 15,
    baseBodyDamage: 10,
    baseArmor: 0,
    baseXp: 3,
    radius: 12,
    speed: 60,
    aggressiveSpeed: 90,
    behavior: "passive",
    color: "#4a3a32",
    accent: "#2a2018",
    drops: [
      { kind: "light", weight: 2 },
      { kind: "leaf", weight: 2 },
      { kind: "basic", weight: 2 },
    ],
    zones: ["training", "garden"],
  },
  rock: {
    kind: "rock",
    name: "Rock",
    nameZh: "岩石",
    baseHealth: 40,
    baseBodyDamage: 10,
    baseArmor: 1,
    baseXp: 4,
    radius: 20,
    speed: 0,
    aggressiveSpeed: 0,
    behavior: "passive",
    color: "#9a9a9a",
    accent: "#6a6a6a",
    drops: [
      { kind: "rock", weight: 3 },
      { kind: "heavy", weight: 2 },
      { kind: "basic", weight: 1 },
    ],
    zones: ["training", "garden", "desert"],
  },
  spider: {
    kind: "spider",
    name: "Spider",
    nameZh: "蜘蛛",
    baseHealth: 28,
    baseBodyDamage: 18,
    baseArmor: 0,
    baseXp: 7,
    radius: 17,
    speed: 50,
    aggressiveSpeed: 160,
    behavior: "aggressive",
    color: "#4a148c",
    accent: "#1a0033",
    drops: [
      { kind: "web", weight: 3 },
      { kind: "faster", weight: 2 },
      { kind: "antennae", weight: 1 },
    ],
    zones: ["garden"],
  },
  hornet: {
    kind: "hornet",
    name: "Hornet",
    nameZh: "大黄蜂",
    baseHealth: 35,
    baseBodyDamage: 12,
    baseArmor: 0,
    baseXp: 8,
    radius: 18,
    speed: 65,
    aggressiveSpeed: 100,
    behavior: "aggressive",
    color: "#ffb300",
    accent: "#e65100",
    drops: [
      { kind: "missile", weight: 3 },
      { kind: "antennae", weight: 2 },
      { kind: "stinger", weight: 1 },
    ],
    zones: ["garden"],
    ranged: true,
  },
  worker_ant: {
    kind: "worker_ant",
    name: "Worker Ant",
    nameZh: "工蚁",
    baseHealth: 22,
    baseBodyDamage: 12,
    baseArmor: 0,
    baseXp: 4,
    radius: 14,
    speed: 70,
    aggressiveSpeed: 110,
    behavior: "neutral",
    color: "#5d4037",
    accent: "#3e2723",
    drops: [
      { kind: "leaf", weight: 2 },
      { kind: "corn", weight: 2 },
      { kind: "basic", weight: 1 },
    ],
    zones: ["garden"],
  },
  soldier_ant: {
    kind: "soldier_ant",
    name: "Soldier Ant",
    nameZh: "兵蚁",
    baseHealth: 40,
    baseBodyDamage: 20,
    baseArmor: 1,
    baseXp: 9,
    radius: 16,
    speed: 55,
    aggressiveSpeed: 125,
    behavior: "aggressive",
    color: "#3e2723",
    accent: "#1b0000",
    drops: [
      { kind: "bone", weight: 2 },
      { kind: "heavy", weight: 2 },
      { kind: "cactus", weight: 1 },
    ],
    zones: ["garden", "desert"],
  },
  centipede: {
    kind: "centipede",
    name: "Centipede",
    nameZh: "蜈蚣",
    baseHealth: 55,
    baseBodyDamage: 14,
    baseArmor: 0,
    baseXp: 10,
    radius: 15,
    speed: 80,
    aggressiveSpeed: 100,
    behavior: "neutral",
    color: "#8d6e63",
    accent: "#4e342e",
    drops: [
      { kind: "peas", weight: 3 },
      { kind: "leaf", weight: 2 },
      { kind: "salt", weight: 1 },
    ],
    zones: ["garden", "desert"],
    segment: true,
  },
  scorpion: {
    kind: "scorpion",
    name: "Scorpion",
    nameZh: "蝎子",
    baseHealth: 50,
    baseBodyDamage: 22,
    baseArmor: 2,
    baseXp: 12,
    radius: 19,
    speed: 45,
    aggressiveSpeed: 95,
    behavior: "aggressive",
    color: "#bf360c",
    accent: "#3e2723",
    drops: [
      { kind: "iris", weight: 2 },
      { kind: "stinger", weight: 2 },
      { kind: "bone", weight: 2 },
    ],
    zones: ["desert"],
    ranged: true,
  },
  crab: {
    kind: "crab",
    name: "Crab",
    nameZh: "螃蟹",
    baseHealth: 45,
    baseBodyDamage: 16,
    baseArmor: 3,
    baseXp: 9,
    radius: 18,
    speed: 40,
    aggressiveSpeed: 85,
    behavior: "neutral",
    color: "#ef5350",
    accent: "#b71c1c",
    drops: [
      { kind: "shell", weight: 3 },
      { kind: "salt", weight: 2 },
      { kind: "bubble", weight: 1 },
    ],
    zones: ["ocean"],
  },
  jellyfish: {
    kind: "jellyfish",
    name: "Jellyfish",
    nameZh: "水母",
    baseHealth: 30,
    baseBodyDamage: 18,
    baseArmor: 0,
    baseXp: 8,
    radius: 17,
    speed: 35,
    aggressiveSpeed: 70,
    behavior: "passive",
    color: "#81d4fa",
    accent: "#4fc3f7",
    drops: [
      { kind: "bubble", weight: 3 },
      { kind: "iris", weight: 2 },
      { kind: "yucca", weight: 1 },
    ],
    zones: ["ocean"],
  },
  cactus_mob: {
    kind: "cactus_mob",
    name: "Cactus",
    nameZh: "仙人掌怪",
    baseHealth: 60,
    baseBodyDamage: 15,
    baseArmor: 2,
    baseXp: 8,
    radius: 20,
    speed: 0,
    aggressiveSpeed: 0,
    behavior: "passive",
    color: "#66bb6a",
    accent: "#2e7d32",
    drops: [
      { kind: "cactus", weight: 4 },
      { kind: "leaf", weight: 1 },
    ],
    zones: ["desert"],
  },
  beetle: {
    kind: "beetle",
    name: "Beetle",
    nameZh: "甲虫",
    baseHealth: 48,
    baseBodyDamage: 20,
    baseArmor: 4,
    baseXp: 11,
    radius: 18,
    speed: 50,
    aggressiveSpeed: 100,
    behavior: "aggressive",
    color: "#37474f",
    accent: "#102027",
    drops: [
      { kind: "wing", weight: 2 },
      { kind: "heavy", weight: 2 },
      { kind: "magnet", weight: 1 },
    ],
    zones: ["desert", "garden"],
  },
  firefly: {
    kind: "firefly",
    name: "Firefly",
    nameZh: "萤火虫",
    baseHealth: 18,
    baseBodyDamage: 8,
    baseArmor: 0,
    baseXp: 6,
    radius: 12,
    speed: 90,
    aggressiveSpeed: 120,
    behavior: "passive",
    color: "#ffee58",
    accent: "#fdd835",
    drops: [
      { kind: "light", weight: 3 },
      { kind: "wing", weight: 1 },
      { kind: "carrot", weight: 1 },
    ],
    zones: ["garden", "ocean"],
  },
  ant_hole: {
    kind: "ant_hole",
    name: "Ant Hole",
    nameZh: "蚁穴",
    baseHealth: 80,
    baseBodyDamage: 5,
    baseArmor: 2,
    baseXp: 12,
    radius: 28,
    speed: 0,
    aggressiveSpeed: 0,
    behavior: "passive",
    color: "#5d4037",
    accent: "#3e2723",
    drops: [
      { kind: "leaf", weight: 2 },
      { kind: "corn", weight: 2 },
      { kind: "heavy", weight: 1 },
      { kind: "basic", weight: 2 },
    ],
    zones: ["garden", "training"],
    spawner: true,
  },
};

export interface MobStats {
  health: number;
  bodyDamage: number;
  armor: number;
  xp: number;
  radius: number;
  speed: number;
  aggressiveSpeed: number;
}

export function getMobStats(kind: MobKind, rarity: RarityId): MobStats {
  const a = MOB_ARCHETYPES[kind];
  return {
    health: scaleStat(a.baseHealth, rarity),
    bodyDamage: scaleStat(a.baseBodyDamage, rarity),
    armor: a.baseArmor * (1 + RARITY_ORDER_INDEX[rarity] * 0.5),
    xp: Math.max(1, Math.round(scaleStat(a.baseXp, rarity) * 0.55)),
    radius: a.radius + RARITY_ORDER_INDEX[rarity] * 1.5,
    speed: a.speed,
    aggressiveSpeed: a.aggressiveSpeed,
  };
}

const RARITY_ORDER_INDEX: Record<RarityId, number> = {
  common: 0,
  unusual: 1,
  rare: 2,
  epic: 3,
  legendary: 4,
  mythic: 5,
  ultra: 6,
  super: 7,
  eternal: 8,
};

export function pickDrop(kind: MobKind): PetalKind {
  const drops = MOB_ARCHETYPES[kind].drops;
  const total = drops.reduce((s, d) => s + d.weight, 0);
  let r = Math.random() * total;
  for (const d of drops) {
    r -= d.weight;
    if (r <= 0) return d.kind;
  }
  return drops[0]!.kind;
}

export function mobsForZone(zoneId: string): MobKind[] {
  return (Object.keys(MOB_ARCHETYPES) as MobKind[]).filter((k) =>
    MOB_ARCHETYPES[k].zones.includes(zoneId),
  );
}
