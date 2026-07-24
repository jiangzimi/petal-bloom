import { ACHIEVEMENTS } from "./data/achievements";
import type { LoadoutEntry, PetalKind } from "./data/petals";
import { PETAL_ARCHETYPES } from "./data/petals";
import { NEXT_RARITY, RARITIES, type RarityId } from "./data/rarities";
import {
  canUnlock,
  TALENT_TREE,
  talentCost,
  type TalentId,
} from "./data/talents";
import { ZONES, type ZoneId } from "./data/zones";
import { petalIconDataUrl } from "./icon";
import { craftRateLabel } from "./inventory";
import type { World } from "./world";

export class Panels {
  private invPanel = el("#panel-inventory");
  private craftPanel = el("#panel-craft");
  private talentPanel = el("#panel-talents");
  private shopPanel = el("#panel-shop");
  private achPanel = el("#panel-achievements");
  private mapPanel = el("#panel-map");
  private invGrid = el("#inv-grid");
  private craftList = el("#craft-list");
  private craftLog = el("#craft-log");
  private talentList = el("#talent-list");
  private shopList = el("#shop-list");
  private challengeList = el("#challenge-list");
  private achList = el("#ach-list");
  private mapList = el("#map-list");
  private settingsPanel = el("#panel-settings");
  private toastEl = el("#toast");
  private overlay = el("#panel-overlay");
  private xpLabel = el("#xp-label");
  private tpLabel = el("#tp-label");
  private starsLabel = el("#stars-label");
  private zoneLabel = el("#zone-label");
  private sfxCheck = document.querySelector<HTMLInputElement>("#opt-sfx");
  private fpsCheck = document.querySelector<HTMLInputElement>("#opt-fps");
  private nickInput = document.querySelector<HTMLInputElement>("#opt-nick");

  private lastInvKey = "";
  private lastCraftKey = "";
  private lastTalentKey = "";
  private lastShopKey = "";
  private lastAchKey = "";
  private lastMapKey = "";

  constructor(private world: World) {
    for (const btn of [
      "#btn-inv-close",
      "#btn-craft-close",
      "#btn-talent-close",
      "#btn-shop-close",
      "#btn-ach-close",
      "#btn-settings-close",
      "#btn-map-close",
    ]) {
      el(btn).addEventListener("click", () => {
        this.world.panel = "none";
      });
    }
    el("#btn-open-inv").addEventListener("click", () =>
      this.world.togglePanel("inventory"),
    );
    el("#btn-open-craft").addEventListener("click", () =>
      this.world.togglePanel("craft"),
    );
    el("#btn-open-talent").addEventListener("click", () =>
      this.world.togglePanel("talents"),
    );
    el("#btn-open-shop").addEventListener("click", () =>
      this.world.togglePanel("shop"),
    );
    el("#btn-open-ach").addEventListener("click", () =>
      this.world.togglePanel("achievements"),
    );
    el("#btn-open-settings").addEventListener("click", () =>
      this.world.togglePanel("settings"),
    );
    el("#btn-open-map").addEventListener("click", () =>
      this.world.togglePanel("map"),
    );
    this.overlay.addEventListener("click", () => {
      this.world.panel = "none";
    });
    this.sfxCheck?.addEventListener("change", () => {
      this.world.sfxEnabled = !!this.sfxCheck?.checked;
      this.world.saveProgress();
    });
    this.fpsCheck?.addEventListener("change", () => {
      this.world.showFps = !!this.fpsCheck?.checked;
    });
    document.querySelector("#btn-rename")?.addEventListener("click", () => {
      if (this.nickInput) this.world.rename(this.nickInput.value);
    });
  }

  render(): void {
    const w = this.world;
    const f = w.flower;
    this.xpLabel.textContent = `XP ${Math.floor(f.xp)}/${f.xpToLevel}`;
    this.tpLabel.textContent = `天赋 ${f.talentPoints}`;
    this.starsLabel.textContent = `★ ${w.stars}`;
    this.zoneLabel.textContent = `${w.zone.nameZh} · ${w.zone.name}`;

    if (w.toast) {
      this.toastEl.textContent = w.toast;
      this.toastEl.classList.add("show");
    } else this.toastEl.classList.remove("show");

    const p = w.panel;
    const showPanel = p !== "none" && w.phase === "playing";
    this.overlay.classList.toggle("show", showPanel);
    this.invPanel.classList.toggle("show", p === "inventory" && showPanel);
    this.craftPanel.classList.toggle("show", p === "craft" && showPanel);
    this.talentPanel.classList.toggle("show", p === "talents" && showPanel);
    this.shopPanel.classList.toggle("show", p === "shop" && showPanel);
    this.achPanel.classList.toggle("show", p === "achievements" && showPanel);
    this.settingsPanel.classList.toggle("show", p === "settings" && showPanel);
    this.mapPanel.classList.toggle("show", p === "map" && showPanel);

    if (this.sfxCheck) this.sfxCheck.checked = w.sfxEnabled;
    if (this.fpsCheck) this.fpsCheck.checked = w.showFps;
    if (this.nickInput && document.activeElement !== this.nickInput) {
      this.nickInput.value = f.name;
    }

    if (p === "inventory") this.renderInventory();
    if (p === "craft") this.renderCraft();
    if (p === "talents") this.renderTalents();
    if (p === "shop") this.renderShop();
    if (p === "achievements") this.renderAchievements();
    if (p === "map") this.renderMap();
  }

  private renderInventory(): void {
    const stacks = this.world.bag.listStacks();
    const key =
      stacks.map((s) => `${s.kind}:${s.rarity}:${s.count}`).join("|") +
      "|" +
      (this.world.selectedStack
        ? `${this.world.selectedStack.kind}:${this.world.selectedStack.rarity}`
        : "");
    if (key === this.lastInvKey) return;
    this.lastInvKey = key;
    this.invGrid.innerHTML = "";
    if (!stacks.length) {
      this.invGrid.innerHTML = `<div class="empty-hint">背包空空，去打怪掉落</div>`;
      return;
    }
    for (const s of stacks) {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "inv-card";
      const rarity = RARITIES[s.rarity];
      const arch = PETAL_ARCHETYPES[s.kind];
      card.style.borderColor = rarity.color;
      if (
        this.world.selectedStack?.kind === s.kind &&
        this.world.selectedStack?.rarity === s.rarity
      ) {
        card.classList.add("selected");
      }
      const icon = petalIconDataUrl(s.kind as PetalKind, s.rarity as RarityId, 44);
      card.innerHTML = `
        <img class="inv-icon" src="${icon}" alt="" />
        <span class="inv-name">${arch.nameZh}</span>
        <span class="inv-rarity" style="color:${rarity.color}">${rarity.nameZh}</span>
        <span class="inv-count">×${s.count}</span>`;
      card.addEventListener("click", () => {
        this.world.selectedStack = { kind: s.kind, rarity: s.rarity };
        this.lastInvKey = "";
      });
      card.addEventListener("dblclick", () => {
        this.world.selectedStack = { kind: s.kind, rarity: s.rarity };
        this.world.equipSelectedToFirstEmpty();
        this.lastInvKey = "";
      });
      this.invGrid.appendChild(card);
    }
    const actions = document.createElement("div");
    actions.className = "inv-actions";
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = "装到主栏空位";
    btn.disabled = !this.world.selectedStack;
    btn.addEventListener("click", () => {
      this.world.equipSelectedToFirstEmpty();
      this.lastInvKey = "";
    });
    actions.appendChild(btn);
    this.invGrid.appendChild(actions);
  }

  private renderCraft(): void {
    const craftable = this.world.bag.listCraftable();
    const key =
      craftable.map((s) => `${s.kind}:${s.rarity}:${s.count}`).join("|") +
      this.world.bag.craftLog[0]?.at;
    if (key === this.lastCraftKey) return;
    this.lastCraftKey = String(key);
    this.craftList.innerHTML = "";
    if (!craftable.length) {
      this.craftList.innerHTML =
        `<div class="empty-hint">需要同种同稀有度 ≥ 5 个<br/>天赋「合成运」可提高成功率</div>`;
    } else {
      for (const s of craftable) {
        const arch = PETAL_ARCHETYPES[s.kind];
        const rarity = RARITIES[s.rarity];
        const next = NEXT_RARITY[s.rarity];
        const nextZh = next ? RARITIES[next].nameZh : "?";
        const row = document.createElement("div");
        row.className = "craft-row";
        row.innerHTML = `
          <div class="craft-info">
            <strong style="color:${rarity.color}">${rarity.nameZh} ${arch.nameZh}</strong>
            <span>×${s.count} → ${nextZh} · 基础 ${craftRateLabel(s.rarity)}</span>
          </div>
          <div class="craft-btns">
            <button type="button" data-act="one">合成</button>
            <button type="button" data-act="many" class="secondary">全部</button>
          </div>`;
        row.querySelector('[data-act="one"]')!.addEventListener("click", () => {
          this.world.craft(s.kind, s.rarity, false);
          this.lastCraftKey = "";
          this.lastInvKey = "";
        });
        row.querySelector('[data-act="many"]')!.addEventListener("click", () => {
          this.world.craft(s.kind, s.rarity, true);
          this.lastCraftKey = "";
          this.lastInvKey = "";
        });
        this.craftList.appendChild(row);
      }
    }
    this.craftLog.innerHTML = this.world.bag.craftLog
      .slice(0, 8)
      .map((e) => {
        const name = PETAL_ARCHETYPES[e.kind].nameZh;
        const from = RARITIES[e.result.from].nameZh;
        if (e.result.success && e.result.to) {
          return `<div class="log ok">✓ ${from}${name} → ${RARITIES[e.result.to].nameZh}${name}</div>`;
        }
        return `<div class="log fail">✗ ${from}${name} −${e.result.consumed}</div>`;
      })
      .join("");
  }

  private renderTalents(): void {
    const key = JSON.stringify(this.world.talents) + this.world.flower.talentPoints;
    if (key === this.lastTalentKey) return;
    this.lastTalentKey = key;
    this.talentList.innerHTML = "";
    for (const node of TALENT_TREE) {
      const rank = this.world.talents[node.id] ?? 0;
      const next = rank + 1;
      const cost = talentCost(node.id, next);
      const check = canUnlock(node.id, this.world.talents);
      const row = document.createElement("div");
      row.className = "talent-row";
      row.innerHTML = `
        <div>
          <strong>${node.nameZh}</strong>
          <span class="muted"> ${rank}/${node.maxRank}</span>
          <div class="muted">${node.description}</div>
        </div>
        <button type="button" ${!check.ok || cost === null || this.world.flower.talentPoints < (cost ?? 99) ? "disabled" : ""}>
          ${rank >= node.maxRank ? "已满" : `升级 ${cost}TP`}
        </button>`;
      row.querySelector("button")!.addEventListener("click", () => {
        this.world.buyTalent(node.id as TalentId);
        this.lastTalentKey = "";
      });
      this.talentList.appendChild(row);
    }
  }

  private renderShop(): void {
    const key =
      this.world.stars +
      this.world.shopOffers.map((o) => o.id).join() +
      JSON.stringify(this.world.challengeProgress);
    if (key === this.lastShopKey) return;
    this.lastShopKey = key;
    this.shopList.innerHTML = "";
    for (const o of this.world.shopOffers) {
      const arch = PETAL_ARCHETYPES[o.kind];
      const rarity = RARITIES[o.rarity];
      const row = document.createElement("div");
      row.className = "craft-row";
      row.innerHTML = `
        <div class="craft-info">
          <strong style="color:${rarity.color}">${rarity.nameZh} ${arch.nameZh}</strong>
          <span>价格 ★${o.price}</span>
        </div>
        <button type="button" ${this.world.stars < o.price ? "disabled" : ""}>购买</button>`;
      row.querySelector("button")!.addEventListener("click", () => {
        this.world.buyShop(o.id);
        this.lastShopKey = "";
        this.lastInvKey = "";
      });
      this.shopList.appendChild(row);
    }
    this.challengeList.innerHTML = this.world.challenges
      .map((c) => {
        const prog = this.world.challengeProgress[c.id] ?? 0;
        const done = this.world.challengeDone[c.id];
        return `<div class="challenge ${done ? "done" : ""}">
          ${done ? "✓" : "○"} 击杀${c.mobLabel} ${prog}/${c.targetKills}
          · 奖励 ★${c.stars} <span class="muted">(${c.zoneHint})</span>
        </div>`;
      })
      .join("");
  }

  private renderAchievements(): void {
    const key = JSON.stringify(this.world.achievements);
    if (key === this.lastAchKey) return;
    this.lastAchKey = key;
    this.achList.innerHTML = ACHIEVEMENTS.map((a) => {
      const done = this.world.achievements[a.id];
      return `<div class="challenge ${done ? "done" : ""}">
        ${done ? "✓" : "○"} <strong>${a.name}</strong> — ${a.description}
      </div>`;
    }).join("");
  }

  private renderMap(): void {
    const key =
      this.world.zoneId +
      [...this.world.visitedZones].join(",") +
      this.world.flower.level;
    if (key === this.lastMapKey) return;
    this.lastMapKey = key;
    this.mapList.innerHTML = "";
    const ids = Object.keys(ZONES) as ZoneId[];
    for (const id of ids) {
      const z = ZONES[id];
      const visited = this.world.visitedZones.has(id);
      const here = this.world.zoneId === id;
      const row = document.createElement("div");
      row.className = "craft-row";
      const danger = "★".repeat(z.danger) + "☆".repeat(Math.max(0, 4 - z.danger));
      row.innerHTML = `
        <div class="craft-info">
          <strong style="color:${here ? "#ffe566" : "#fff"}">${z.nameZh} ${here ? "（当前）" : ""}</strong>
          <span class="muted">${z.name} · 危险 ${danger}</span>
          <span class="muted">${visited ? "已探索" : "未抵达（需经传送门）"}</span>
        </div>
        <button type="button" ${!visited || here ? "disabled" : ""}>
          ${here ? "所在" : visited ? "传送" : "锁定"}
        </button>`;
      const btn = row.querySelector("button")!;
      if (visited && !here) {
        btn.addEventListener("click", () => {
          this.world.enterZone(id);
          this.world.panel = "none";
          this.lastMapKey = "";
        });
      }
      this.mapList.appendChild(row);
    }
  }

  bindLoadoutClicks(primaryRow: HTMLElement, secondaryRow: HTMLElement): void {
    const click = (row: "primary" | "secondary") => (e: Event) => {
      const t = (e.target as HTMLElement).closest("[data-slot]") as HTMLElement | null;
      if (!t) return;
      const i = Number(t.dataset.slot);
      if (this.world.selectedStack) {
        this.world.equipToSlot(row, i, this.world.selectedStack as LoadoutEntry);
        this.lastInvKey = "";
      }
    };
    const ctx = (row: "primary" | "secondary") => (e: MouseEvent) => {
      e.preventDefault();
      const t = (e.target as HTMLElement).closest("[data-slot]") as HTMLElement | null;
      if (!t) return;
      this.world.unequipSlot(row, Number(t.dataset.slot));
      this.lastInvKey = "";
    };
    primaryRow.addEventListener("click", click("primary"));
    secondaryRow.addEventListener("click", click("secondary"));
    primaryRow.addEventListener("contextmenu", ctx("primary"));
    secondaryRow.addEventListener("contextmenu", ctx("secondary"));
  }
}

function el(sel: string): HTMLElement {
  const n = document.querySelector(sel);
  if (!n) throw new Error(`Missing ${sel}`);
  return n as HTMLElement;
}
