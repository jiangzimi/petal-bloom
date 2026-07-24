import { audio } from "./audio";
import { emptyAchievements, type AchievementState } from "./data/achievements";
import { applyLevelUp, xpToNextLevel } from "./data/levels";
import { mobsForZone, pickDrop } from "./data/mobs";
import {
  defaultPrimaryLoadout,
  defaultSecondaryLoadout,
  type LoadoutEntry,
  type PetalKind,
} from "./data/petals";
import type { RarityId } from "./data/rarities";
import {
  daySeed,
  dailyChallenges,
  rollShopOffers,
  type ChallengeDef,
  type ShopOffer,
} from "./data/shop";
import {
  canUnlock,
  computeBonuses,
  emptyTalents,
  talentCost,
  type TalentId,
  type TalentRanks,
} from "./data/talents";
import { pickZoneRarity, ZONES, type ZoneId } from "./data/zones";
import { Effects } from "./effects";
import {
  applyArmor,
  createFlower,
  createMob,
  rebuildPetals,
  type Flower,
  type GroundDrop,
  type Mob,
  type Projectile,
} from "./entities";
import { Input } from "./input";
import { Inventory } from "./inventory";
import {
  circlesOverlap,
  clamp,
  dist,
  flowerBodyDamage,
  flowerMaxHealth,
  lerp,
  normalize,
  sub,
  type Vec2,
} from "./math";
import {
  bumpTutorial,
  currentStep,
  emptyTutorial,
  TUTORIAL_STEPS,
  type TutorialState,
} from "./tutorial";

const DEFAULT_ORBIT = 55;
const ATTACK_ORBIT = 105;
const DEFEND_ORBIT = 28;
const DROP_LIFE = 25;
const SAVE_KEY = "petal-bloom-save-v3";

export type GamePhase = "title" | "playing" | "paused";

export class World {
  flower: Flower;
  mobs: Mob[] = [];
  drops: GroundDrop[] = [];
  projectiles: Projectile[] = [];
  effects = new Effects();
  camera: Vec2 = { x: 0, y: 0 };
  mapW = 2400;
  mapH = 1800;
  zoneId: ZoneId = "training";
  nextMobId = 1;
  nextDropId = 1;
  nextProjId = 1;
  bag = new Inventory();
  talents: TalentRanks = emptyTalents();
  achievements: AchievementState = emptyAchievements();
  stars = 0;
  shopOffers: ShopOffer[] = [];
  challenges: ChallengeDef[] = [];
  challengeProgress: Record<string, number> = {};
  challengeDone: Record<string, boolean> = {};
  visitedZones = new Set<ZoneId>(["training"]);
  craftSuccessCount = 0;
  talentSpent = 0;
  hintTimer = 12;
  playerRotationMod = 1;
  toast = "";
  toastTimer = 0;
  selectedStack: LoadoutEntry | null = null;
  panel:
    | "none"
    | "inventory"
    | "craft"
    | "talents"
    | "shop"
    | "achievements"
    | "settings"
    | "map" = "none";
  portalHold = 0;
  phase: GamePhase = "title";
  playTime = 0;
  sessionKills = 0;
  sessionCollected = 0;
  highestRaritySeen: RarityId = "common";
  sfxEnabled = true;
  showFps = false;
  killStreak = 0;
  killStreakTimer = 0;
  bestKillStreak = 0;
  tutorial: TutorialState = emptyTutorial();
  private saveTimer = 0;
  private killByKind: Record<string, number> = {};
  private lastHurtSound = 0;
  private moveAccum = 0;
  private lastPos = { x: 0, y: 0 };

  constructor() {
    const z = ZONES.training;
    const guest = `Guest#${1000 + Math.floor(Math.random() * 9000)}`;
    this.flower = createFlower(z.spawnX, z.spawnY, guest);
    this.flower.primary = defaultPrimaryLoadout();
    this.flower.secondary = defaultSecondaryLoadout();
    this.mapW = z.mapW;
    this.mapH = z.mapH;
    this.seedStarterInventory();
    this.refreshShop();
    this.loadProgress();
    this.applyTalents();
    rebuildPetals(this.flower, computeBonuses(this.talents));
    this.seedMobs();
    // 有存档则标题页显示「继续」
    if (this.hasSave()) this.phase = "title";
  }

  hasSave(): boolean {
    try {
      return !!localStorage.getItem(SAVE_KEY);
    } catch {
      return false;
    }
  }

  startGame(fresh = false): void {
    if (fresh) {
      try {
        localStorage.removeItem(SAVE_KEY);
      } catch {
        /* */
      }
      // 重置为新号
      const z = ZONES.training;
      const guest = `Guest#${1000 + Math.floor(Math.random() * 9000)}`;
      this.flower = createFlower(z.spawnX, z.spawnY, guest);
      this.flower.primary = defaultPrimaryLoadout();
      this.flower.secondary = defaultSecondaryLoadout();
      this.bag = new Inventory();
      this.talents = emptyTalents();
      this.achievements = emptyAchievements();
      this.stars = 0;
      this.zoneId = "training";
      this.mapW = z.mapW;
      this.mapH = z.mapH;
      this.visitedZones = new Set<ZoneId>(["training"]);
      this.craftSuccessCount = 0;
      this.talentSpent = 0;
      this.sessionKills = 0;
      this.sessionCollected = 0;
      this.playTime = 0;
      this.highestRaritySeen = "common";
      this.tutorial = emptyTutorial();
      this.seedStarterInventory();
      this.refreshShop();
      this.applyTalents();
      rebuildPetals(this.flower, computeBonuses(this.talents));
      this.seedMobs();
    }
    this.phase = "playing";
    this.panel = "none";
    this.flower.dead = false;
    this.flower.health = this.flower.maxHealth;
    this.lastPos = { x: this.flower.x, y: this.flower.y };
    this.moveAccum = 0;
    audio.ui();
  }

  getTutorialUI(): {
    visible: boolean;
    title: string;
    detail: string;
    progress: string;
    step: number;
    total: number;
  } {
    const step = currentStep(this.tutorial);
    if (!step) {
      return {
        visible: false,
        title: "",
        detail: "",
        progress: "",
        step: TUTORIAL_STEPS.length,
        total: TUTORIAL_STEPS.length,
      };
    }
    const cur = this.tutorial.progress[step.id] ?? 0;
    return {
      visible: true,
      title: step.title,
      detail: step.detail,
      progress: `${cur}/${step.target}`,
      step: this.tutorial.stepIndex + 1,
      total: TUTORIAL_STEPS.length,
    };
  }

  private advanceTutorial(
    id: Parameters<typeof bumpTutorial>[1],
    amount = 1,
  ): void {
    const r = bumpTutorial(this.tutorial, id, amount);
    if (r.advanced) {
      if (r.finished) {
        this.showToast("新手引导完成！可以去花园探索了");
        audio.levelUp();
      } else {
        this.showToast(`完成：${r.stepTitle}`);
        audio.ui();
      }
      this.saveProgress();
    }
  }

  togglePause(): void {
    if (this.phase === "playing") {
      this.phase = "paused";
      this.panel = "none";
      audio.ui();
    } else if (this.phase === "paused") {
      this.phase = "playing";
      audio.ui();
    }
  }

  get zone() {
    return ZONES[this.zoneId];
  }

  private seedStarterInventory(): void {
    this.bag.add("basic", "common", 15);
    this.bag.add("rose", "common", 4);
    this.bag.add("light", "common", 3);
  }

  refreshShop(): void {
    const seed = daySeed();
    this.shopOffers = rollShopOffers(seed);
    this.challenges = dailyChallenges(seed);
    for (const c of this.challenges) {
      if (this.challengeProgress[c.id] === undefined) this.challengeProgress[c.id] = 0;
      if (this.challengeDone[c.id] === undefined) this.challengeDone[c.id] = false;
    }
  }

  private seedMobs(): void {
    this.mobs = [];
    const kinds = mobsForZone(this.zoneId);
    if (kinds.length === 0) return;
    const z = this.zone;
    for (let i = 0; i < z.mobCount; i++) {
      const kind = kinds[Math.floor(Math.random() * kinds.length)]!;
      const rarity = pickZoneRarity(z);
      const x = 120 + Math.random() * (this.mapW - 240);
      const y = 120 + Math.random() * (this.mapH - 240);
      if (dist({ x, y }, this.flower) < 200) continue;
      // 高危区更高精英率
      const eliteChance = 0.03 + z.danger * 0.02;
      const elite = kind !== "ant_hole" && Math.random() < eliteChance;
      this.mobs.push(createMob(this.nextMobId++, kind, rarity, x, y, elite));
    }
  }

  rename(name: string): void {
    const n = name.trim().slice(0, 16);
    if (!n) {
      this.showToast("昵称不能为空");
      return;
    }
    this.flower.name = n;
    this.showToast(`昵称已改为 ${n}`);
    this.saveProgress();
  }

  applyTalents(): void {
    const b = computeBonuses(this.talents);
    this.flower.baseMaxHealth = flowerMaxHealth(this.flower.level) * b.maxHpMult;
    this.flower.baseBodyDamage = flowerBodyDamage(this.flower.level) * b.damageMult;
    this.flower.baseSpeed = 210 * b.speedMult;
    rebuildPetals(this.flower, b);
  }

  buyTalent(id: TalentId): boolean {
    const check = canUnlock(id, this.talents);
    if (!check.ok) {
      this.showToast(check.reason ?? "无法升级");
      return false;
    }
    const next = (this.talents[id] ?? 0) + 1;
    const cost = talentCost(id, next);
    if (cost === null || this.flower.talentPoints < cost) {
      this.showToast("天赋点不足");
      return false;
    }
    this.flower.talentPoints -= cost;
    this.talents[id] = next;
    this.talentSpent += cost;
    this.applyTalents();
    this.unlockAch("talented", this.talentSpent >= 5);
    this.showToast(`${id} 升至 ${next} 级`);
    this.saveProgress();
    return true;
  }

  buyShop(offerId: string): boolean {
    const offer = this.shopOffers.find((o) => o.id === offerId);
    if (!offer) return false;
    if (this.stars < offer.price) {
      this.showToast("星星不足");
      return false;
    }
    this.stars -= offer.price;
    this.bag.add(offer.kind, offer.rarity, 1);
    this.unlockAch("shopper", true);
    this.showToast("购买成功！");
    this.saveProgress();
    return true;
  }

  enterZone(zoneId: ZoneId): void {
    this.zoneId = zoneId;
    const z = ZONES[zoneId];
    this.mapW = z.mapW;
    this.mapH = z.mapH;
    this.flower.x = z.spawnX;
    this.flower.y = z.spawnY;
    this.drops = [];
    this.projectiles = [];
    this.visitedZones.add(zoneId);
    this.unlockAch("explorer", this.visitedZones.size >= 4);
    this.seedMobs();
    this.portalHold = 0;
    this.showToast(`进入 ${z.nameZh}`);
    audio.portal();
    if (zoneId === "garden") this.advanceTutorial("portal");
  }

  update(dt: number, input: Input, viewW: number, viewH: number): void {
    audio.enabled = this.sfxEnabled;

    if (this.hintTimer > 0) this.hintTimer -= dt;
    if (this.toastTimer > 0) {
      this.toastTimer -= dt;
      if (this.toastTimer <= 0) this.toast = "";
    }

    if (this.phase === "title") {
      this.syncCamera(viewW, viewH);
      return;
    }

    if (input.consumeKey("p") || input.consumeKey("escape")) {
      if (this.panel !== "none") this.panel = "none";
      else this.togglePause();
    }

    if (this.phase === "paused") {
      this.syncCamera(viewW, viewH);
      return;
    }

    if (input.consumeKey("z")) {
      this.togglePanel("inventory");
      if (this.panel === "inventory") this.advanceTutorial("inventory");
    }
    if (input.consumeKey("c")) this.togglePanel("craft");
    if (input.consumeKey("x")) this.togglePanel("talents");
    if (input.consumeKey("b") || input.consumeKey("v")) this.togglePanel("shop");
    if (input.consumeKey("h")) this.togglePanel("achievements");
    if (input.consumeKey("m")) this.togglePanel("map");
    if (input.consumeKey(",")) this.togglePanel("settings");

    if (input.consumeKey("r")) this.swapLoadouts();
    if (input.consumeKey("q")) {
      this.playerRotationMod = clamp(this.playerRotationMod - 0.15, 0.4, 2.5);
    }
    if (input.consumeKey("e")) {
      this.playerRotationMod = clamp(this.playerRotationMod + 0.15, 0.4, 2.5);
    }
    for (let i = 1; i <= Math.min(9, this.flower.slotCount); i++) {
      if (input.consumeKey(String(i % 10))) this.swapSlot(i - 1);
    }
    if (input.consumeKey("f")) this.tryDash();

    this.saveTimer += dt;
    if (this.saveTimer >= 4) {
      this.saveTimer = 0;
      this.saveProgress();
    }

    this.playTime += dt;
    this.effects.update(dt);
    if (this.killStreakTimer > 0) {
      this.killStreakTimer -= dt;
      if (this.killStreakTimer <= 0) this.killStreak = 0;
    }

    if (this.flower.dead) {
      this.syncCamera(viewW, viewH);
      return;
    }

    this.updateFlowerMovement(dt, input);
    // 教程：移动
    const moved = dist(this.flower, this.lastPos);
    if (moved > 0.5) {
      this.moveAccum += moved;
      this.lastPos = { x: this.flower.x, y: this.flower.y };
      if (this.moveAccum > 120) this.advanceTutorial("move");
    }
    // 教程：进攻
    if (input.isAttackHeld() && this.flower.orbitRadius > 70) {
      this.advanceTutorial("attack");
    }

    this.updateOrbit(dt, input);
    this.updatePetals(dt);
    this.updateMobs(dt);
    this.updateProjectiles(dt);
    this.resolveCombat(dt);
    this.updateDrops(dt);
    this.updatePortals(dt);
    this.syncCamera(viewW, viewH);
  }

  private tryDash(): void {
    const bubble = this.flower.petals.find(
      (p) => p.kind === "bubble" && p.brokenFor <= 0 && p.dashForce > 0,
    );
    if (!bubble) {
      this.showToast("需要装备泡泡花瓣");
      return;
    }
    const f = this.flower;
    const dx = f.moveDirX || 1;
    const dy = f.moveDirY || 0;
    f.vx += dx * bubble.dashForce;
    f.vy += dy * bubble.dashForce;
    bubble.brokenFor = bubble.respawn;
    bubble.health = 0;
  }

  togglePanel(
    which:
      | "inventory"
      | "craft"
      | "talents"
      | "shop"
      | "achievements"
      | "settings"
      | "map",
  ): void {
    this.panel = this.panel === which ? "none" : which;
    if (this.panel === "none") this.selectedStack = null;
    else {
      audio.ui();
      if (which === "inventory") this.advanceTutorial("inventory");
    }
  }

  showToast(msg: string, seconds = 2.2): void {
    this.toast = msg;
    this.toastTimer = seconds;
  }

  noteRarity(r: RarityId): void {
    const order = [
      "common",
      "unusual",
      "rare",
      "epic",
      "legendary",
      "mythic",
      "ultra",
      "super",
      "eternal",
    ] as RarityId[];
    if (order.indexOf(r) > order.indexOf(this.highestRaritySeen)) {
      this.highestRaritySeen = r;
    }
  }

  private swapLoadouts(): void {
    const f = this.flower;
    const tmp = f.primary;
    f.primary = f.secondary;
    f.secondary = tmp;
    while (f.primary.length < f.slotCount) f.primary.push(null);
    while (f.secondary.length < f.slotCount) f.secondary.push(null);
    rebuildPetals(f, computeBonuses(this.talents));
  }

  private swapSlot(index: number): void {
    if (index >= this.flower.slotCount) return;
    const f = this.flower;
    const a = f.primary[index] ?? null;
    const b = f.secondary[index] ?? null;
    f.primary[index] = b;
    f.secondary[index] = a;
    rebuildPetals(f, computeBonuses(this.talents));
  }

  private updateFlowerMovement(dt: number, input: Input): void {
    const f = this.flower;
    // momentum from dash
    f.x += f.vx * dt;
    f.y += f.vy * dt;
    f.vx *= Math.pow(0.05, dt);
    f.vy *= Math.pow(0.05, dt);

    const kb = input.getKeyboardMove();
    const worldMouse = {
      x: input.mouseX + this.camera.x,
      y: input.mouseY + this.camera.y,
    };

    if (kb) {
      f.controlMode = "keyboard";
      f.x += kb.x * f.speed * dt;
      f.y += kb.y * f.speed * dt;
      const turn = 1 - Math.pow(0.00005, dt);
      f.moveDirX = lerp(f.moveDirX, kb.x, turn);
      f.moveDirY = lerp(f.moveDirY, kb.y, turn);
      const ml = Math.hypot(f.moveDirX, f.moveDirY);
      if (ml > 1e-6) {
        f.moveDirX /= ml;
        f.moveDirY /= ml;
      }
      f.moveStrength = lerp(f.moveStrength, 1, 1 - Math.pow(0.0001, dt));
      f.aimDistance = 120;
    } else {
      const toMouse = sub(worldMouse, { x: f.x, y: f.y });
      const d = Math.hypot(toMouse.x, toMouse.y);
      f.aimDistance = d;
      const deadzone = 6;
      if (d > deadzone) {
        f.controlMode = "mouse";
        const n = normalize(toMouse);
        const speedScale = clamp((d - deadzone) / 120, 0.12, 1);
        f.x += n.x * f.speed * speedScale * dt;
        f.y += n.y * f.speed * speedScale * dt;
        if (d < 28) {
          const turn = 1 - Math.pow(0.01, dt);
          f.moveDirX = lerp(f.moveDirX, n.x, turn);
          f.moveDirY = lerp(f.moveDirY, n.y, turn);
          const ml = Math.hypot(f.moveDirX, f.moveDirY);
          if (ml > 1e-6) {
            f.moveDirX /= ml;
            f.moveDirY /= ml;
          }
        } else {
          f.moveDirX = n.x;
          f.moveDirY = n.y;
        }
        f.moveStrength = lerp(
          f.moveStrength,
          clamp((d - deadzone) / 90, 0.2, 1),
          1 - Math.pow(0.0002, dt),
        );
      } else {
        f.controlMode = "idle";
        if (d > 0.5) {
          const n = normalize(toMouse);
          f.moveDirX = n.x;
          f.moveDirY = n.y;
        }
        f.moveStrength = lerp(f.moveStrength, 0, 1 - Math.pow(0.00005, dt));
      }
    }

    f.x = clamp(f.x, f.radius, this.mapW - f.radius);
    f.y = clamp(f.y, f.radius, this.mapH - f.radius);

    let heal = 0;
    for (const p of f.petals) {
      if (p.brokenFor <= 0) heal += p.healPerSec;
    }
    if (heal > 0) f.health = Math.min(f.maxHealth, f.health + heal * dt);
    f.health = Math.min(f.maxHealth, f.health + (f.maxHealth / 240) * dt);
  }

  private updateOrbit(dt: number, input: Input): void {
    const f = this.flower;
    let target = DEFAULT_ORBIT;
    const attack = input.isAttackHeld();
    const defend = input.isDefendHeld();
    if (attack && !defend) target = ATTACK_ORBIT;
    else if (defend && !attack) target = DEFEND_ORBIT;
    f.orbitRadius = lerp(f.orbitRadius, target, 1 - Math.pow(0.001, dt));

    const bonus = f.petals.reduce(
      (s, p) => s + (p.brokenFor <= 0 ? p.rotationBonus : 0),
      0,
    );
    f.rotationSpeed =
      f.baseRotationSpeed * (1 + bonus) * this.playerRotationMod;
    f.angle += f.rotationSpeed * dt;
  }

  private updatePetals(dt: number): void {
    const f = this.flower;
    const alive = f.petals.filter((p) => p.brokenFor <= 0 && !p.isProjectile);
    const n = Math.max(alive.length, 1);
    let aliveIndex = 0;

    for (const p of f.petals) {
      for (const [id, t] of p.hitCooldown) {
        const nt = t - dt;
        if (nt <= 0) p.hitCooldown.delete(id);
        else p.hitCooldown.set(id, nt);
      }

      if (p.brokenFor > 0) {
        p.brokenFor -= dt;
        if (p.brokenFor <= 0) {
          p.brokenFor = 0;
          p.health = p.maxHealth;
          p.projLife = 0;
        }
        continue;
      }

      if (p.isProjectile) {
        // orbit until attack mode expands — then launch toward move dir
        if ((p.projLife ?? 0) <= 0) {
          const ang = f.angle + (aliveIndex / Math.max(f.petals.length, 1)) * Math.PI * 2;
          p.x = f.x + Math.cos(ang) * f.orbitRadius;
          p.y = f.y + Math.sin(ang) * f.orbitRadius;
          if (f.orbitRadius > 80) {
            p.projLife = 1.2;
            p.projVx = f.moveDirX * 420;
            p.projVy = f.moveDirY * 420;
          }
        } else {
          p.projLife! -= dt;
          p.x += (p.projVx ?? 0) * dt;
          p.y += (p.projVy ?? 0) * dt;
          if (p.projLife! <= 0) {
            p.brokenFor = p.respawn;
            p.health = 0;
          }
        }
        continue;
      }

      const ang = f.angle + (aliveIndex / n) * Math.PI * 2;
      aliveIndex += 1;
      p.x = f.x + Math.cos(ang) * f.orbitRadius;
      p.y = f.y + Math.sin(ang) * f.orbitRadius;
    }
  }

  private updateMobs(dt: number): void {
    const f = this.flower;
    for (const m of this.mobs) {
      if (m.hitFlash > 0) m.hitFlash -= dt;
      if (m.slowTimer > 0) m.slowTimer -= dt;
      if (m.poisonTimer > 0) {
        m.poisonTimer -= dt;
        m.health -= m.poisonDps * dt;
      }

      const toPlayer = dist(m, f);
      if (m.behavior === "aggressive" && toPlayer < 480) m.aggro = true;
      if (m.behavior === "neutral" && m.health < m.maxHealth) m.aggro = true;
      if ((m.kind === "bee" || m.kind === "jellyfish") && m.health < m.maxHealth) {
        m.aggro = true;
      }

      // 蚁穴：定时刷出蚂蚁
      if (m.spawner) {
        m.spawnTimer -= dt;
        if (m.spawnTimer <= 0 && this.mobs.length < this.zone.mobCount + 12) {
          m.spawnTimer = 2.8 + Math.random() * 1.5;
          const kinds = ["baby_ant", "worker_ant", "soldier_ant"] as const;
          const kind = kinds[Math.floor(Math.random() * kinds.length)]!;
          const ang = Math.random() * Math.PI * 2;
          const child = createMob(
            this.nextMobId++,
            kind,
            m.rarity === "common" ? "common" : m.rarity,
            m.x + Math.cos(ang) * (m.radius + 20),
            m.y + Math.sin(ang) * (m.radius + 20),
          );
          child.aggro = true;
          this.mobs.push(child);
        }
      }

      if (m.ranged && m.aggro && toPlayer < 500) {
        m.shootTimer -= dt;
        // keep distance
        const n = normalize(sub(f, m));
        const slow = m.slowTimer > 0 ? 0.5 : 1;
        if (toPlayer < 220) {
          m.x -= n.x * m.aggressiveSpeed * 0.6 * slow * dt;
          m.y -= n.y * m.aggressiveSpeed * 0.6 * slow * dt;
        } else if (toPlayer > 320) {
          m.x += n.x * m.speed * slow * dt;
          m.y += n.y * m.speed * slow * dt;
        }
        if (m.shootTimer <= 0) {
          m.shootTimer = 1.4 + Math.random() * 0.6;
          this.projectiles.push({
            id: this.nextProjId++,
            x: m.x,
            y: m.y,
            vx: n.x * 260,
            vy: n.y * 260,
            damage: m.bodyDamage * 0.7,
            radius: 7,
            life: 2.5,
            fromMob: true,
            color: m.kind === "hornet" ? "#ff9800" : "#e91e63",
          });
        }
      } else if (m.speed > 0) {
        const slow = m.slowTimer > 0 ? 0.5 : 1;
        if (m.aggro) {
          const n = normalize(sub(f, m));
          m.x += n.x * m.aggressiveSpeed * slow * dt;
          m.y += n.y * m.aggressiveSpeed * slow * dt;
        } else {
          m.wanderTimer -= dt;
          if (m.wanderTimer <= 0) {
            m.wanderAngle = Math.random() * Math.PI * 2;
            m.wanderTimer = 1.2 + Math.random() * 2.5;
          }
          m.x += Math.cos(m.wanderAngle) * m.speed * slow * dt;
          m.y += Math.sin(m.wanderAngle) * m.speed * slow * dt;
        }
      }

      m.x = clamp(m.x, m.radius, this.mapW - m.radius);
      m.y = clamp(m.y, m.radius, this.mapH - m.radius);
    }
    this.mobs = this.mobs.filter((m) => m.health > 0);
  }

  private updateProjectiles(dt: number): void {
    const f = this.flower;
    const remain: Projectile[] = [];
    for (const p of this.projectiles) {
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.life <= 0) continue;
      if (p.fromMob) {
        if (circlesOverlap(p.x, p.y, p.radius, f.x, f.y, f.radius)) {
          const dmg = applyArmor(p.damage, f.armor);
          f.health -= dmg;
          this.effects.damage(f.x, f.y - 10, dmg);
          this.effects.burst(f.x, f.y, "#ff8a80", 5);
          if (this.playTime - this.lastHurtSound > 0.15) {
            audio.hurt();
            this.lastHurtSound = this.playTime;
          }
          continue;
        }
      }
      remain.push(p);
    }
    this.projectiles = remain;
  }

  private resolveCombat(_dt: number): void {
    const f = this.flower;
    const deadMobs: Mob[] = [];

    for (const m of this.mobs) {
      if (circlesOverlap(f.x, f.y, f.radius * 0.75, m.x, m.y, m.radius * 0.85)) {
        const toFlower = applyArmor(m.bodyDamage, f.armor) * 0.045;
        f.health -= toFlower;
        if (toFlower > 0.5 && this.playTime - this.lastHurtSound > 0.2) {
          audio.hurt();
          this.lastHurtSound = this.playTime;
        }
        // salt reflect
        let reflect = 0;
        for (const p of f.petals) {
          if (p.brokenFor <= 0) reflect += p.reflectRatio;
        }
        if (reflect > 0) {
          const rd = m.bodyDamage * Math.min(1.2, reflect) * 0.04;
          m.health -= rd;
          this.effects.damage(m.x, m.y, rd);
        }
        const bodyDmg = applyArmor(f.bodyDamage, m.armor) * 0.03;
        m.health -= bodyDmg;
        m.hitFlash = 0.08;
        if (m.behavior !== "passive" || m.kind === "bee") m.aggro = true;
      }

      for (const p of f.petals) {
        if (p.brokenFor > 0) continue;
        if (!circlesOverlap(p.x, p.y, p.radius, m.x, m.y, m.radius)) continue;
        const cd = p.hitCooldown.get(m.id) ?? 0;
        if (cd > 0) continue;

        const dmg = applyArmor(p.damage, m.armor);
        const ratio = clamp(p.health / p.maxHealth, 0.15, 1);
        const dealt = dmg * ratio;
        m.health -= dealt;
        m.hitFlash = 0.1;
        m.aggro = true;
        this.effects.damage(m.x, m.y - m.radius * 0.3, dealt, dealt > dmg * 0.9);
        this.effects.burst(p.x, p.y, "#fff59d", 4);
        audio.hit();
        if (p.poisonDps > 0) {
          m.poisonTimer = Math.max(m.poisonTimer, 2.5);
          m.poisonDps = Math.max(m.poisonDps, p.poisonDps);
        }
        if (p.slowFactor > 0) m.slowTimer = Math.max(m.slowTimer, 1.8);

        const reflect = applyArmor(m.bodyDamage, p.armorBonus);
        p.health -= reflect;
        p.hitCooldown.set(m.id, 0.12);
        if (p.health <= 0) {
          p.health = 0;
          p.brokenFor = p.respawn;
          this.effects.burst(p.x, p.y, "#b0bec5", 8);
        }
      }

      if (m.health <= 0) deadMobs.push(m);
    }

    for (const m of deadMobs) this.onMobKilled(m);
    this.mobs = this.mobs.filter((m) => m.health > 0);

    if (f.health <= 0) {
      f.health = 0;
      f.dead = true;
      audio.death();
      this.effects.label(f.x, f.y - 30, "倒下了", "#ff8a80");
      this.saveProgress();
    }

    if (this.mobs.length < this.zone.mobCount * 0.55) {
      this.spawnWave(10);
    }
  }

  private onMobKilled(m: Mob): void {
    const f = this.flower;
    f.kills += 1;
    this.sessionKills += 1;
    this.killByKind[m.kind] = (this.killByKind[m.kind] ?? 0) + 1;
    this.noteRarity(m.rarity);
    this.advanceTutorial("kill");
    this.effects.burst(m.x, m.y, m.elite ? "#ffd54f" : "#ffecb3", m.elite ? 18 : 12);
    this.effects.label(m.x, m.y - m.radius, `+${m.xp} XP`, "#81d4fa");
    if (m.elite) this.effects.label(m.x, m.y - m.radius - 18, "精英!", "#ffd54f");
    audio.kill();
    this.killStreak += 1;
    this.killStreakTimer = 3.5;
    if (this.killStreak > this.bestKillStreak) this.bestKillStreak = this.killStreak;
    if (this.killStreak >= 5 && this.killStreak % 5 === 0) {
      this.effects.label(f.x, f.y - 50, `${this.killStreak} 连杀!`, "#ff8a65");
      this.showToast(`${this.killStreak} 连杀！`);
    }
    this.unlockAch("first_blood", true);
    this.unlockAch("hunter_10", f.kills >= 10);
    this.unlockAch("hunter_100", f.kills >= 100);

    // challenges
    for (const c of this.challenges) {
      if (this.challengeDone[c.id]) continue;
      let hit = false;
      if (c.id === "kill_any") hit = true;
      if (c.id === "kill_bee" && m.kind === "bee") hit = true;
      if (c.id === "kill_spider" && m.kind === "spider") hit = true;
      if (c.id === "kill_scorpion" && m.kind === "scorpion") hit = true;
      if (c.id === "kill_crab" && m.kind === "crab") hit = true;
      if (hit) {
        this.challengeProgress[c.id] = (this.challengeProgress[c.id] ?? 0) + 1;
        if (this.challengeProgress[c.id]! >= c.targetKills) {
          this.challengeDone[c.id] = true;
          this.stars += c.stars;
          this.unlockAch("challenger", true);
          this.showToast(`挑战完成！+${c.stars} 星星`);
        }
      }
    }

    f.xp += m.xp;
    while (f.xp >= f.xpToLevel) {
      f.xp -= f.xpToLevel;
      const up = applyLevelUp(f.level);
      f.level = up.level;
      f.baseMaxHealth = flowerMaxHealth(f.level) * computeBonuses(this.talents).maxHpMult;
      f.baseBodyDamage =
        flowerBodyDamage(f.level) * computeBonuses(this.talents).damageMult;
      f.xpToLevel = up.xpToLevel;
      f.talentPoints += up.talentPointsGained;
      rebuildPetals(f, computeBonuses(this.talents));
      f.health = f.maxHealth;
      this.unlockAch("level_5", f.level >= 5);
      this.unlockAch("level_15", f.level >= 15);
      this.showToast(`升级！Lv ${f.level}`);
      audio.levelUp();
      this.effects.label(f.x, f.y - 40, `Lv ${f.level}!`, "#ffe566");
    }

    // 精英多掉 1–2 个
    // 掉落率略提高，对齐 PROGRESSION 前期友好
    const dropCount = m.elite
      ? 1 + (Math.random() < 0.75 ? 1 : 0) + (Math.random() < 0.4 ? 1 : 0)
      : Math.random() < 0.86
        ? 1
        : 0;
    for (let i = 0; i < dropCount; i++) {
      let rarity = m.rarity;
      // 精英有概率掉更高一档
      if (m.elite && Math.random() < 0.25) {
        const order: RarityId[] = [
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
        const idx = order.indexOf(rarity);
        if (idx >= 0 && idx < order.length - 1) rarity = order[idx + 1]!;
      }
      this.drops.push({
        id: this.nextDropId++,
        kind: pickDrop(m.kind),
        rarity,
        x: m.x + (Math.random() - 0.5) * 28,
        y: m.y + (Math.random() - 0.5) * 28,
        life: DROP_LIFE + RARITY_LIFE[rarity],
        radius: 10,
      });
    }
  }

  private updateDrops(dt: number): void {
    const f = this.flower;
    const remain: GroundDrop[] = [];
    for (const d of this.drops) {
      d.life -= dt;
      if (d.life <= 0) continue;
      const range = f.pickupRange + f.radius;
      const dd = dist(d, f);
      if (dd <= range) {
        // magnet pull
        if (dd > 18) {
          const n = normalize(sub(f, d));
          d.x += n.x * 220 * dt;
          d.y += n.y * 220 * dt;
        }
        if (dist(d, f) <= f.radius + 14) {
          this.collectDrop(d);
          continue;
        }
      }
      remain.push(d);
    }
    this.drops = remain;
  }

  private collectDrop(d: GroundDrop): void {
    this.bag.add(d.kind, d.rarity, 1);
    this.flower.collected += 1;
    this.sessionCollected += 1;
    this.noteRarity(d.rarity);
    audio.pickup();
    this.effects.burst(d.x, d.y, "#ce93d8", 6);
    this.unlockAch("collector", this.flower.collected >= 20);
    const entry: LoadoutEntry = { kind: d.kind, rarity: d.rarity };
    const emptyPri = this.flower.primary.findIndex((s) => s === null);
    if (emptyPri >= 0 && emptyPri < this.flower.slotCount) {
      this.flower.primary[emptyPri] = entry;
      rebuildPetals(this.flower, computeBonuses(this.talents));
      return;
    }
    const emptySec = this.flower.secondary.findIndex((s) => s === null);
    if (emptySec >= 0 && emptySec < this.flower.slotCount) {
      this.flower.secondary[emptySec] = entry;
    }
  }

  private updatePortals(dt: number): void {
    const f = this.flower;
    let onPortal = false;
    for (const p of this.zone.portals) {
      if (dist(f, p) < p.radius + f.radius) {
        onPortal = true;
        this.portalHold += dt;
        if (this.portalHold >= 1.0) {
          this.enterZone(p.targetZone);
        }
        return;
      }
    }
    if (!onPortal) this.portalHold = 0;
  }

  private spawnWave(count: number): void {
    const kinds = mobsForZone(this.zoneId);
    if (!kinds.length) return;
    for (let i = 0; i < count; i++) {
      const kind = kinds[Math.floor(Math.random() * kinds.length)]!;
      const rarity = pickZoneRarity(this.zone);
      const angle = Math.random() * Math.PI * 2;
      const distAway = 380 + Math.random() * 500;
      const x = clamp(
        this.flower.x + Math.cos(angle) * distAway,
        80,
        this.mapW - 80,
      );
      const y = clamp(
        this.flower.y + Math.sin(angle) * distAway,
        80,
        this.mapH - 80,
      );
      const elite =
        kind !== "ant_hole" && Math.random() < 0.04 + this.zone.danger * 0.015;
      this.mobs.push(createMob(this.nextMobId++, kind, rarity, x, y, elite));
    }
  }

  private syncCamera(viewW: number, viewH: number): void {
    const f = this.flower;
    this.camera.x = clamp(f.x - viewW / 2, 0, Math.max(0, this.mapW - viewW));
    this.camera.y = clamp(f.y - viewH / 2, 0, Math.max(0, this.mapH - viewH));
  }

  equipToSlot(
    row: "primary" | "secondary",
    index: number,
    entry: LoadoutEntry,
  ): boolean {
    if (index >= this.flower.slotCount) return false;
    if (this.bag.get(entry.kind, entry.rarity) <= 0) {
      this.showToast("库存不足");
      return false;
    }
    const slots = row === "primary" ? this.flower.primary : this.flower.secondary;
    while (slots.length < this.flower.slotCount) slots.push(null);
    slots[index] = { ...entry };
    if (row === "primary") rebuildPetals(this.flower, computeBonuses(this.talents));
    this.selectedStack = null;
    return true;
  }

  unequipSlot(row: "primary" | "secondary", index: number): void {
    const slots = row === "primary" ? this.flower.primary : this.flower.secondary;
    slots[index] = null;
    if (row === "primary") rebuildPetals(this.flower, computeBonuses(this.talents));
  }

  equipSelectedToFirstEmpty(): boolean {
    if (!this.selectedStack) return false;
    const idx = this.flower.primary.findIndex((s) => s === null);
    if (idx < 0 || idx >= this.flower.slotCount) {
      this.showToast("主栏已满");
      return false;
    }
    return this.equipToSlot("primary", idx, this.selectedStack);
  }

  craft(kind: PetalKind, rarity: RarityId, many = false): void {
    const mult = computeBonuses(this.talents).craftMult;
    if (many) {
      const results = this.bag.craftMany(kind, rarity, 200, Math.random, mult);
      if (!results.length) {
        this.showToast("材料不足（需要至少 5 个）");
        return;
      }
      const ok = results.filter((r) => r.success).length;
      this.craftSuccessCount += ok;
      if (ok > 0) audio.craftOk();
      else audio.craftFail();
    } else {
      const r = this.bag.craftOnce(kind, rarity, Math.random, mult);
      if (!r) {
        this.showToast("材料不足（需要至少 5 个）");
        return;
      }
      if (r.success) {
        this.craftSuccessCount += 1;
        audio.craftOk();
        if (r.to) this.noteRarity(r.to);
      } else audio.craftFail();
    }
    this.unlockAch("crafter", this.craftSuccessCount >= 1);
    this.unlockAch("lucky", this.craftSuccessCount >= 5);
    this.reconcileLoadoutWithBag();
    this.showToast(this.bag.lastCraftMessage, 3);
    this.saveProgress();
  }

  reconcileLoadoutWithBag(): void {
    const f = this.flower;
    const unequipOne = (kind: PetalKind, rarity: RarityId): boolean => {
      for (let i = f.secondary.length - 1; i >= 0; i--) {
        const s = f.secondary[i];
        if (s && s.kind === kind && s.rarity === rarity) {
          f.secondary[i] = null;
          return true;
        }
      }
      for (let i = f.primary.length - 1; i >= 0; i--) {
        const s = f.primary[i];
        if (s && s.kind === kind && s.rarity === rarity) {
          f.primary[i] = null;
          return true;
        }
      }
      return false;
    };
    for (let guard = 0; guard < 40; guard++) {
      let changed = false;
      for (const s of [...f.primary, ...f.secondary]) {
        if (!s) continue;
        const have = this.bag.get(s.kind, s.rarity);
        const need = Inventory.countEquipped(f.primary, f.secondary, s.kind, s.rarity);
        if (need > have) {
          unequipOne(s.kind, s.rarity);
          changed = true;
          break;
        }
      }
      if (!changed) break;
    }
    rebuildPetals(f, computeBonuses(this.talents));
  }

  respawn(): void {
    const f = this.flower;
    f.dead = false;
    f.health = f.maxHealth;
    f.x = this.zone.spawnX;
    f.y = this.zone.spawnY;
    f.vx = 0;
    f.vy = 0;
    for (const p of f.petals) {
      p.brokenFor = 0;
      p.health = p.maxHealth;
      p.hitCooldown.clear();
    }
  }

  unlockAch(id: string, cond: boolean): void {
    if (!cond || this.achievements[id]) return;
    this.achievements[id] = true;
    this.showToast(`成就解锁！`);
  }

  saveProgress(): void {
    try {
      const data = {
        name: this.flower.name,
        level: this.flower.level,
        xp: this.flower.xp,
        talentPoints: this.flower.talentPoints,
        kills: this.flower.kills,
        collected: this.flower.collected,
        primary: this.flower.primary,
        secondary: this.flower.secondary,
        bag: this.bag.toJSON(),
        talents: this.talents,
        achievements: this.achievements,
        stars: this.stars,
        zoneId: this.zoneId,
        visitedZones: [...this.visitedZones],
        craftSuccessCount: this.craftSuccessCount,
        talentSpent: this.talentSpent,
        challengeProgress: this.challengeProgress,
        challengeDone: this.challengeDone,
        playTime: this.playTime,
        highestRaritySeen: this.highestRaritySeen,
        sfxEnabled: this.sfxEnabled,
        bestKillStreak: this.bestKillStreak,
        tutorial: this.tutorial,
        day: daySeed(),
      };
      localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    } catch {
      /* ignore */
    }
  }

  private loadProgress(): void {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return;
      const data = JSON.parse(raw) as Record<string, unknown>;
      if (typeof data.name === "string") this.flower.name = data.name;
      if (typeof data.level === "number" && data.level >= 1) {
        this.flower.level = data.level;
        this.flower.xpToLevel = xpToNextLevel(data.level);
        this.flower.baseMaxHealth = flowerMaxHealth(data.level);
        this.flower.baseBodyDamage = flowerBodyDamage(data.level);
      }
      if (typeof data.xp === "number") this.flower.xp = data.xp;
      if (typeof data.talentPoints === "number") this.flower.talentPoints = data.talentPoints;
      if (typeof data.kills === "number") this.flower.kills = data.kills;
      if (typeof data.collected === "number") this.flower.collected = data.collected;
      if (Array.isArray(data.primary)) this.flower.primary = padSlots(data.primary as (LoadoutEntry | null)[], 10);
      if (Array.isArray(data.secondary)) this.flower.secondary = padSlots(data.secondary as (LoadoutEntry | null)[], 10);
      if (data.bag && typeof data.bag === "object") this.bag.loadJSON(data.bag as Record<string, number>);
      if (data.talents && typeof data.talents === "object") {
        this.talents = { ...emptyTalents(), ...(data.talents as TalentRanks) };
      }
      if (data.achievements && typeof data.achievements === "object") {
        this.achievements = { ...emptyAchievements(), ...(data.achievements as AchievementState) };
      }
      if (typeof data.stars === "number") this.stars = data.stars;
      if (typeof data.zoneId === "string" && data.zoneId in ZONES) {
        this.zoneId = data.zoneId as ZoneId;
        const z = ZONES[this.zoneId];
        this.mapW = z.mapW;
        this.mapH = z.mapH;
        this.flower.x = z.spawnX;
        this.flower.y = z.spawnY;
      }
      if (Array.isArray(data.visitedZones)) {
        this.visitedZones = new Set(data.visitedZones as ZoneId[]);
      }
      if (typeof data.craftSuccessCount === "number") this.craftSuccessCount = data.craftSuccessCount;
      if (typeof data.talentSpent === "number") this.talentSpent = data.talentSpent;
      if (typeof data.playTime === "number") this.playTime = data.playTime;
      if (typeof data.highestRaritySeen === "string") {
        this.highestRaritySeen = data.highestRaritySeen as RarityId;
      }
      if (typeof data.sfxEnabled === "boolean") this.sfxEnabled = data.sfxEnabled;
      if (typeof data.bestKillStreak === "number") this.bestKillStreak = data.bestKillStreak;
      if (data.tutorial && typeof data.tutorial === "object") {
        this.tutorial = {
          ...emptyTutorial(),
          ...(data.tutorial as TutorialState),
          progress: {
            ...emptyTutorial().progress,
            ...((data.tutorial as TutorialState).progress ?? {}),
          },
        };
      }
      if (data.challengeProgress && typeof data.challengeProgress === "object") {
        this.challengeProgress = data.challengeProgress as Record<string, number>;
      }
      if (data.challengeDone && typeof data.challengeDone === "object") {
        this.challengeDone = data.challengeDone as Record<string, boolean>;
      }
      // refresh shop if new day
      if (data.day !== daySeed()) {
        this.challengeProgress = {};
        this.challengeDone = {};
        this.refreshShop();
      }
      this.reconcileLoadoutWithBag();
    } catch {
      /* corrupt */
    }
  }

  formatPlayTime(): string {
    const s = Math.floor(this.playTime);
    const m = Math.floor(s / 60);
    const h = Math.floor(m / 60);
    if (h > 0) return `${h}时${m % 60}分`;
    return `${m}分${s % 60}秒`;
  }
}

const RARITY_LIFE: Record<RarityId, number> = {
  common: 0,
  unusual: 5,
  rare: 10,
  epic: 15,
  legendary: 20,
  mythic: 25,
  ultra: 30,
  super: 40,
  eternal: 50,
};

function padSlots(
  slots: (LoadoutEntry | null)[],
  max: number,
): (LoadoutEntry | null)[] {
  const out = slots.slice(0, max);
  while (out.length < 5) out.push(null);
  return out;
}
