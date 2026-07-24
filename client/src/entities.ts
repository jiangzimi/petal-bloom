import {
  getPetalStats,
  PETAL_ARCHETYPES,
  type LoadoutEntry,
  type PetalKind,
} from "./data/petals";
import {
  getMobStats,
  MOB_ARCHETYPES,
  type MobBehavior,
  type MobKind,
} from "./data/mobs";
import type { RarityId } from "./data/rarities";
import type { TalentBonuses } from "./data/talents";
import { xpToNextLevel } from "./data/levels";
import { flowerBodyDamage, flowerMaxHealth } from "./math";

export interface LivePetal {
  slot: number;
  kind: PetalKind;
  rarity: RarityId;
  maxHealth: number;
  health: number;
  damage: number;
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
  brokenFor: number;
  x: number;
  y: number;
  hitCooldown: Map<number, number>;
  /** projectile mode */
  projX?: number;
  projY?: number;
  projVx?: number;
  projVy?: number;
  projLife?: number;
}

export interface Flower {
  x: number;
  y: number;
  radius: number;
  level: number;
  xp: number;
  xpToLevel: number;
  health: number;
  maxHealth: number;
  baseMaxHealth: number;
  bodyDamage: number;
  baseBodyDamage: number;
  speed: number;
  baseSpeed: number;
  armor: number;
  orbitRadius: number;
  rotationSpeed: number;
  baseRotationSpeed: number;
  angle: number;
  dead: boolean;
  name: string;
  primary: (LoadoutEntry | null)[];
  secondary: (LoadoutEntry | null)[];
  petals: LivePetal[];
  kills: number;
  collected: number;
  talentPoints: number;
  moveDirX: number;
  moveDirY: number;
  moveStrength: number;
  aimDistance: number;
  controlMode: "mouse" | "keyboard" | "idle";
  slotCount: number;
  craftSuccess: number;
  pickupRange: number;
  petalHpMult: number;
  damageMult: number;
  reloadMult: number;
  vx: number;
  vy: number;
}

export interface Mob {
  id: number;
  kind: MobKind;
  rarity: RarityId;
  x: number;
  y: number;
  radius: number;
  health: number;
  maxHealth: number;
  bodyDamage: number;
  armor: number;
  xp: number;
  speed: number;
  aggressiveSpeed: number;
  behavior: MobBehavior;
  aggro: boolean;
  wanderAngle: number;
  wanderTimer: number;
  hitFlash: number;
  slowTimer: number;
  poisonTimer: number;
  poisonDps: number;
  shootTimer: number;
  ranged: boolean;
  spawner: boolean;
  spawnTimer: number;
  /** 精英：更大更肉，掉落更好 */
  elite: boolean;
}

export interface GroundDrop {
  id: number;
  kind: PetalKind;
  rarity: RarityId;
  x: number;
  y: number;
  life: number;
  radius: number;
}

export interface Projectile {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  damage: number;
  radius: number;
  life: number;
  fromMob: boolean;
  color: string;
}

export function createFlower(x: number, y: number, name: string): Flower {
  const level = 1;
  const maxHealth = flowerMaxHealth(level);
  return {
    x,
    y,
    radius: 22,
    level,
    xp: 0,
    xpToLevel: xpToNextLevel(1),
    health: maxHealth,
    maxHealth,
    baseMaxHealth: maxHealth,
    bodyDamage: flowerBodyDamage(level),
    baseBodyDamage: flowerBodyDamage(level),
    speed: 210,
    baseSpeed: 210,
    armor: 0,
    orbitRadius: 55,
    rotationSpeed: 2.4,
    baseRotationSpeed: 2.4,
    angle: 0,
    dead: false,
    name,
    primary: [],
    secondary: [],
    petals: [],
    kills: 0,
    collected: 0,
    talentPoints: 0,
    moveDirX: 1,
    moveDirY: 0,
    moveStrength: 0,
    aimDistance: 0,
    controlMode: "idle",
    slotCount: 5,
    craftSuccess: 1,
    pickupRange: 40,
    petalHpMult: 1,
    damageMult: 1,
    reloadMult: 1,
    vx: 0,
    vy: 0,
  };
}

export function rebuildPetals(flower: Flower, bonuses?: TalentBonuses): void {
  if (bonuses) {
    flower.petalHpMult = bonuses.petalHpMult;
    flower.damageMult = bonuses.damageMult;
    flower.reloadMult = bonuses.reloadMult;
    flower.craftSuccess = bonuses.craftMult;
    flower.pickupRange = 40 + bonuses.magnetBonus;
    flower.speed = flower.baseSpeed * bonuses.speedMult;
    flower.slotCount = 5 + bonuses.extraSlots;
  }

  // pad slots to slotCount
  while (flower.primary.length < flower.slotCount) flower.primary.push(null);
  while (flower.secondary.length < flower.slotCount) flower.secondary.push(null);
  flower.primary = flower.primary.slice(0, flower.slotCount);
  flower.secondary = flower.secondary.slice(0, flower.slotCount);

  const next: LivePetal[] = [];
  let maxHpBonus = 0;
  let bodyBonus = 0;
  let magnet = flower.pickupRange;
  let armor = 0;

  flower.primary.forEach((entry, slot) => {
    if (!entry) return;
    const stats = getPetalStats(entry.kind, entry.rarity);
    const prev = flower.petals.find(
      (p) => p.slot === slot && p.kind === entry.kind && p.rarity === entry.rarity,
    );
    const maxH = stats.health * flower.petalHpMult;
    const dmg = stats.damage * flower.damageMult;
    next.push({
      slot,
      kind: entry.kind,
      rarity: entry.rarity,
      maxHealth: maxH,
      health: prev && prev.brokenFor <= 0 ? Math.min(prev.health, maxH) : maxH,
      damage: dmg,
      respawn: stats.respawn * flower.reloadMult,
      radius: stats.radius,
      healPerSec: stats.healPerSec,
      rotationBonus: stats.rotationBonus,
      maxHpBonus: stats.maxHpBonus,
      bodyDamageBonus: stats.bodyDamageBonus,
      magnetBonus: stats.magnetBonus,
      poisonDps: stats.poisonDps,
      slowFactor: stats.slowFactor,
      reflectRatio: stats.reflectRatio,
      armorBonus: stats.armorBonus,
      dashForce: stats.dashForce,
      isProjectile: stats.isProjectile,
      brokenFor: prev?.brokenFor ?? 0,
      x: flower.x,
      y: flower.y,
      hitCooldown: prev?.hitCooldown ?? new Map(),
    });
    maxHpBonus += stats.maxHpBonus;
    bodyBonus += stats.bodyDamageBonus;
    magnet += stats.magnetBonus;
    armor += stats.armorBonus;
  });

  flower.petals = next;
  const bonus = next.reduce((s, p) => s + (p.brokenFor <= 0 ? p.rotationBonus : 0), 0);
  flower.rotationSpeed = flower.baseRotationSpeed * (1 + bonus);
  flower.pickupRange = magnet;
  flower.armor = armor;

  if (bonuses) {
    flower.baseMaxHealth = flowerMaxHealth(flower.level) * bonuses.maxHpMult;
  }
  flower.maxHealth = flower.baseMaxHealth + maxHpBonus;
  flower.bodyDamage = flower.baseBodyDamage + bodyBonus;
  if (flower.health > flower.maxHealth) flower.health = flower.maxHealth;
}

export function createMob(
  id: number,
  kind: MobKind,
  rarity: RarityId,
  x: number,
  y: number,
  elite = false,
): Mob {
  const stats = getMobStats(kind, rarity);
  const arch = MOB_ARCHETYPES[kind];
  const mult = elite ? 2.2 : 1;
  const rMult = elite ? 1.25 : 1;
  return {
    id,
    kind,
    rarity,
    x,
    y,
    radius: stats.radius * rMult,
    health: stats.health * mult,
    maxHealth: stats.health * mult,
    bodyDamage: stats.bodyDamage * (elite ? 1.4 : 1),
    armor: stats.armor + (elite ? 2 : 0),
    xp: Math.round(stats.xp * (elite ? 3 : 1)),
    speed: stats.speed,
    aggressiveSpeed: stats.aggressiveSpeed * (elite ? 1.1 : 1),
    behavior: arch.behavior,
    aggro: arch.behavior === "aggressive",
    wanderAngle: Math.random() * Math.PI * 2,
    wanderTimer: 1 + Math.random() * 2,
    hitFlash: 0,
    slowTimer: 0,
    poisonTimer: 0,
    poisonDps: 0,
    shootTimer: 1 + Math.random(),
    ranged: !!arch.ranged,
    spawner: !!arch.spawner,
    spawnTimer: 2 + Math.random() * 2,
    elite,
  };
}

export function applyArmor(damage: number, armor: number): number {
  if (damage <= armor) return 0;
  return damage - armor;
}

export function petalColor(kind: PetalKind): { fill: string; stroke: string } {
  const a = PETAL_ARCHETYPES[kind];
  return { fill: a.color, stroke: a.stroke };
}
