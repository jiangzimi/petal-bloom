import type { RarityId } from "./rarities";
import { scaleStat } from "./rarities";

export type PetalKind =
  | "basic"
  | "rose"
  | "stinger"
  | "light"
  | "faster"
  | "heavy"
  | "leaf"
  | "cactus"
  | "rock"
  | "wing"
  | "missile"
  | "web"
  | "iris"
  | "dahlia"
  | "magnet"
  | "bubble"
  | "corn"
  | "salt"
  | "bone"
  | "shell"
  | "antennae"
  | "pollen"
  | "peas"
  | "carrot"
  | "yucca";

export type PetalEffect =
  | "none"
  | "heal"
  | "rotation"
  | "maxHp"
  | "bodyDamage"
  | "magnet"
  | "poison"
  | "slow"
  | "projectile"
  | "dash"
  | "reflect"
  | "armor";

export interface PetalArchetype {
  kind: PetalKind;
  name: string;
  nameZh: string;
  baseDamage: number;
  baseHealth: number;
  respawn: number;
  radius: number;
  color: string;
  stroke: string;
  healPerSec?: number;
  rotationBonus?: number;
  maxHpBonus?: number;
  bodyDamageBonus?: number;
  magnetBonus?: number;
  poisonDps?: number;
  slowFactor?: number;
  reflectRatio?: number;
  armorBonus?: number;
  dashForce?: number;
  isProjectile?: boolean;
  effect: PetalEffect;
}

export const PETAL_ARCHETYPES: Record<PetalKind, PetalArchetype> = {
  basic: {
    kind: "basic",
    name: "Basic",
    nameZh: "基本",
    baseDamage: 10,
    baseHealth: 10,
    respawn: 2.5,
    radius: 11,
    // florr 近似配色
    color: "#ffffff",
    stroke: "#c8c8c8",
    effect: "none",
  },
  rose: {
    kind: "rose",
    name: "Rose",
    nameZh: "玫瑰",
    baseDamage: 5,
    baseHealth: 5,
    respawn: 3.5,
    radius: 10,
    color: "#ff5a8a",
    stroke: "#c2185b",
    healPerSec: 8,
    effect: "heal",
  },
  stinger: {
    kind: "stinger",
    name: "Stinger",
    nameZh: "刺",
    baseDamage: 35,
    baseHealth: 2,
    respawn: 4.5,
    radius: 9,
    color: "#333333",
    stroke: "#111111",
    effect: "none",
  },
  light: {
    kind: "light",
    name: "Light",
    nameZh: "轻",
    baseDamage: 8,
    baseHealth: 5,
    respawn: 1.5,
    radius: 9,
    color: "#fff3a0",
    stroke: "#e0c060",
    effect: "none",
  },
  faster: {
    kind: "faster",
    name: "Faster",
    nameZh: "疾",
    baseDamage: 8,
    baseHealth: 8,
    respawn: 2.0,
    radius: 9,
    color: "#7ecbff",
    stroke: "#3a8ec8",
    rotationBonus: 0.35,
    effect: "rotation",
  },
  heavy: {
    kind: "heavy",
    name: "Heavy",
    nameZh: "重",
    baseDamage: 18,
    baseHealth: 28,
    respawn: 4.0,
    radius: 13,
    color: "#8a8a96",
    stroke: "#4a4a55",
    effect: "none",
  },
  leaf: {
    kind: "leaf",
    name: "Leaf",
    nameZh: "叶",
    baseDamage: 7,
    baseHealth: 8,
    respawn: 2.2,
    radius: 10,
    color: "#5dce4a",
    stroke: "#2e8a22",
    healPerSec: 4,
    effect: "heal",
  },
  cactus: {
    kind: "cactus",
    name: "Cactus",
    nameZh: "仙人掌",
    baseDamage: 6,
    baseHealth: 12,
    respawn: 3.0,
    radius: 11,
    color: "#4caf50",
    stroke: "#2e7d32",
    maxHpBonus: 40,
    effect: "maxHp",
  },
  rock: {
    kind: "rock",
    name: "Rock",
    nameZh: "石",
    baseDamage: 12,
    baseHealth: 40,
    respawn: 5.0,
    radius: 12,
    color: "#a0a0a0",
    stroke: "#666666",
    armorBonus: 4,
    effect: "armor",
  },
  wing: {
    kind: "wing",
    name: "Wing",
    nameZh: "翼",
    baseDamage: 14,
    baseHealth: 9,
    respawn: 2.0,
    radius: 10,
    color: "#d4a0e8",
    stroke: "#8e24aa",
    rotationBonus: 0.15,
    effect: "rotation",
  },
  missile: {
    kind: "missile",
    name: "Missile",
    nameZh: "导弹",
    baseDamage: 22,
    baseHealth: 6,
    respawn: 3.2,
    radius: 8,
    color: "#ff8a3d",
    stroke: "#e64a19",
    isProjectile: true,
    effect: "projectile",
  },
  web: {
    kind: "web",
    name: "Web",
    nameZh: "蛛网",
    baseDamage: 4,
    baseHealth: 10,
    respawn: 3.5,
    radius: 12,
    color: "#f5f5f5",
    stroke: "#9e9e9e",
    slowFactor: 0.45,
    effect: "slow",
  },
  iris: {
    kind: "iris",
    name: "Iris",
    nameZh: "鸢尾",
    baseDamage: 8,
    baseHealth: 7,
    respawn: 2.8,
    radius: 10,
    color: "#b04dcc",
    stroke: "#6a1b9a",
    poisonDps: 6,
    effect: "poison",
  },
  dahlia: {
    kind: "dahlia",
    name: "Dahlia",
    nameZh: "大理花",
    baseDamage: 4,
    baseHealth: 6,
    respawn: 2.0,
    radius: 9,
    color: "#ff7aa8",
    stroke: "#c2185b",
    healPerSec: 5,
    effect: "heal",
  },
  magnet: {
    kind: "magnet",
    name: "Magnet",
    nameZh: "磁铁",
    baseDamage: 3,
    baseHealth: 15,
    respawn: 4.0,
    radius: 10,
    color: "#e53935",
    stroke: "#b71c1c",
    magnetBonus: 55,
    effect: "magnet",
  },
  bubble: {
    kind: "bubble",
    name: "Bubble",
    nameZh: "泡泡",
    baseDamage: 2,
    baseHealth: 4,
    respawn: 5.5,
    radius: 11,
    color: "#80d8ff",
    stroke: "#0288d1",
    dashForce: 280,
    effect: "dash",
  },
  corn: {
    kind: "corn",
    name: "Corn",
    nameZh: "玉米",
    baseDamage: 16,
    baseHealth: 50,
    respawn: 6.0,
    radius: 12,
    color: "#ffeb3b",
    stroke: "#f9a825",
    effect: "none",
  },
  salt: {
    kind: "salt",
    name: "Salt",
    nameZh: "盐",
    baseDamage: 5,
    baseHealth: 10,
    respawn: 3.0,
    radius: 10,
    color: "#fafafa",
    stroke: "#bdbdbd",
    reflectRatio: 0.35,
    effect: "reflect",
  },
  bone: {
    kind: "bone",
    name: "Bone",
    nameZh: "骨",
    baseDamage: 20,
    baseHealth: 18,
    respawn: 2.4,
    radius: 10,
    color: "#f5f0e6",
    stroke: "#8d6e63",
    effect: "none",
  },
  shell: {
    kind: "shell",
    name: "Shell",
    nameZh: "贝壳",
    baseDamage: 6,
    baseHealth: 22,
    respawn: 3.5,
    radius: 11,
    color: "#ffb74d",
    stroke: "#ef6c00",
    armorBonus: 6,
    maxHpBonus: 20,
    effect: "armor",
  },
  antennae: {
    kind: "antennae",
    name: "Antennae",
    nameZh: "触角",
    baseDamage: 9,
    baseHealth: 8,
    respawn: 2.5,
    radius: 9,
    color: "#aed581",
    stroke: "#558b2f",
    magnetBonus: 25,
    effect: "magnet",
  },
  pollen: {
    kind: "pollen",
    name: "Pollen",
    nameZh: "花粉",
    baseDamage: 6,
    baseHealth: 4,
    respawn: 1.8,
    radius: 8,
    color: "#fff59d",
    stroke: "#fbc02d",
    poisonDps: 3,
    effect: "poison",
  },
  peas: {
    kind: "peas",
    name: "Peas",
    nameZh: "豌豆",
    baseDamage: 11,
    baseHealth: 6,
    respawn: 2.2,
    radius: 8,
    color: "#8bc34a",
    stroke: "#558b2f",
    isProjectile: true,
    effect: "projectile",
  },
  carrot: {
    kind: "carrot",
    name: "Carrot",
    nameZh: "胡萝卜",
    baseDamage: 10,
    baseHealth: 9,
    respawn: 2.6,
    radius: 9,
    color: "#ff7043",
    stroke: "#d84315",
    bodyDamageBonus: 8,
    effect: "bodyDamage",
  },
  yucca: {
    kind: "yucca",
    name: "Yucca",
    nameZh: "丝兰",
    baseDamage: 5,
    baseHealth: 7,
    respawn: 2.4,
    radius: 10,
    color: "#c5e1a5",
    stroke: "#7cb342",
    healPerSec: 6,
    effect: "heal",
  },
};

export interface PetalStats {
  damage: number;
  health: number;
  respawn: number;
  radius: number;
  healPerSec: number;
  rotationBonus: number;
  maxHpBonus: number;
  bodyDamageBonus: number;
  magnetBonus: number;
  poisonDps: number;
  slowFactor: number;
  reflectRatio: number;
  armorBonus: number;
  dashForce: number;
  isProjectile: boolean;
}

export function getPetalStats(kind: PetalKind, rarity: RarityId): PetalStats {
  const a = PETAL_ARCHETYPES[kind];
  const sc = (v: number | undefined) => (v ? scaleStat(v, rarity) : 0);
  return {
    damage: scaleStat(a.baseDamage, rarity),
    health: scaleStat(a.baseHealth, rarity),
    respawn: a.respawn,
    radius: a.radius,
    healPerSec: sc(a.healPerSec),
    rotationBonus: a.rotationBonus ?? 0,
    maxHpBonus: sc(a.maxHpBonus),
    bodyDamageBonus: sc(a.bodyDamageBonus),
    magnetBonus: a.magnetBonus ? a.magnetBonus + RARITY_FLAT[rarity] : 0,
    poisonDps: sc(a.poisonDps),
    slowFactor: a.slowFactor ?? 0,
    reflectRatio: a.reflectRatio ?? 0,
    armorBonus: sc(a.armorBonus),
    dashForce: a.dashForce ? a.dashForce * (1 + RARITY_FLAT[rarity] * 0.05) : 0,
    isProjectile: !!a.isProjectile,
  };
}

const RARITY_FLAT: Record<RarityId, number> = {
  common: 0,
  unusual: 4,
  rare: 8,
  epic: 12,
  legendary: 18,
  mythic: 24,
  ultra: 32,
  super: 40,
  eternal: 50,
};

export interface LoadoutEntry {
  kind: PetalKind;
  rarity: RarityId;
}

export function defaultPrimaryLoadout(): (LoadoutEntry | null)[] {
  return [
    { kind: "basic", rarity: "common" },
    { kind: "basic", rarity: "common" },
    { kind: "basic", rarity: "common" },
    { kind: "basic", rarity: "common" },
    { kind: "rose", rarity: "common" },
  ];
}

export function defaultSecondaryLoadout(): (LoadoutEntry | null)[] {
  return [null, null, null, null, { kind: "basic", rarity: "common" }];
}

export const ALL_PETAL_KINDS = Object.keys(PETAL_ARCHETYPES) as PetalKind[];
