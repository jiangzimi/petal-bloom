/** Rarity ladder — GAME_RULES §4.6（完整阶梯，含 Eternal） */
export type RarityId =
  | "common"
  | "unusual"
  | "rare"
  | "epic"
  | "legendary"
  | "mythic"
  | "ultra"
  | "super"
  | "eternal";

export interface RarityDef {
  id: RarityId;
  name: string;
  nameZh: string;
  /** Multiplier vs Common for most petal damage/health */
  scale: number;
  color: string;
  bg: string;
}

export const RARITY_ORDER: RarityId[] = [
  "common",
  "unusual",
  "rare",
  "epic",
  "legendary",
  "mythic",
  "ultra",
  "super",
  "eternal",
];

export const NEXT_RARITY: Partial<Record<RarityId, RarityId>> = {
  common: "unusual",
  unusual: "rare",
  rare: "epic",
  epic: "legendary",
  legendary: "mythic",
  mythic: "ultra",
  ultra: "super",
  super: "eternal",
};

export const RARITIES: Record<RarityId, RarityDef> = {
  common: {
    id: "common",
    name: "Common",
    nameZh: "普通",
    scale: 1,
    color: "#e8e8e8",
    bg: "#8a8a8a",
  },
  unusual: {
    id: "unusual",
    name: "Unusual",
    nameZh: "罕见",
    scale: 3,
    color: "#c6f26d",
    bg: "#6a9a2a",
  },
  rare: {
    id: "rare",
    name: "Rare",
    nameZh: "稀有",
    scale: 9,
    color: "#6db3ff",
    bg: "#2a6aaa",
  },
  epic: {
    id: "epic",
    name: "Epic",
    nameZh: "史诗",
    scale: 27,
    color: "#c08cff",
    bg: "#6a3aaa",
  },
  legendary: {
    id: "legendary",
    name: "Legendary",
    nameZh: "传说",
    scale: 81,
    color: "#ffb84d",
    bg: "#b06a10",
  },
  mythic: {
    id: "mythic",
    name: "Mythic",
    nameZh: "神话",
    scale: 243,
    color: "#ff6b9d",
    bg: "#aa2050",
  },
  ultra: {
    id: "ultra",
    name: "Ultra",
    nameZh: "究极",
    scale: 729,
    color: "#ff4444",
    bg: "#7a1010",
  },
  super: {
    id: "super",
    name: "Super",
    nameZh: "超级",
    scale: 2187,
    color: "#fff36b",
    bg: "#8a8010",
  },
  eternal: {
    id: "eternal",
    name: "Eternal",
    nameZh: "永恒",
    scale: 6561,
    color: "#e0d4ff",
    bg: "#5a40a0",
  },
};

export function scaleStat(base: number, rarity: RarityId): number {
  return base * RARITIES[rarity].scale;
}

export function isRarityId(s: string): s is RarityId {
  return s in RARITIES;
}
