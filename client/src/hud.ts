import { PETAL_ARCHETYPES, type PetalKind } from "./data/petals";
import { RARITIES, type RarityId } from "./data/rarities";
import { petalIconDataUrl } from "./icon";
import type { World } from "./world";

export class Hud {
  private nameEl = el<HTMLElement>("#player-name");
  private hpFill = el<HTMLElement>("#hp-fill");
  private xpFill = el<HTMLElement>("#xp-fill");
  private primaryRow = el<HTMLElement>("#primary-slots");
  private secondaryRow = el<HTMLElement>("#secondary-slots");
  private hint = el<HTMLElement>("#hint");
  private death = el<HTMLElement>("#death");
  private deathStats = el<HTMLElement>("#death-stats");
  private respawnBtn = el<HTMLButtonElement>("#respawn-btn");
  private lastSlotSig = "";

  constructor(private onRespawn: () => void) {
    this.respawnBtn.addEventListener("click", () => this.onRespawn());
  }

  getPrimaryRow(): HTMLElement {
    return this.primaryRow;
  }
  getSecondaryRow(): HTMLElement {
    return this.secondaryRow;
  }

  render(world: World): void {
    const f = world.flower;
    this.nameEl.innerHTML = `${escapeHtml(f.name)} · Lv <span id="level">${f.level}</span>`;
    this.hpFill.style.transform = `scaleX(${Math.max(0, f.health / f.maxHealth)})`;
    this.xpFill.style.transform = `scaleX(${Math.max(0, f.xp / f.xpToLevel)})`;
    this.hint.classList.toggle("hidden", world.hintTimer <= 0);
    this.death.classList.toggle("show", f.dead && world.phase === "playing");
    if (f.dead) {
      this.deathStats.textContent =
        `本局击杀 ${world.sessionKills} · 拾取 ${world.sessionCollected} · 总击杀 ${f.kills}\n` +
        `最长连杀 ${world.bestKillStreak} · 时长 ${world.formatPlayTime()}\n` +
        `最高稀有 ${world.highestRaritySeen} · 背包已保存`;
    }

    const n = f.slotCount;
    const sig =
      n +
      "|" +
      f.primary
        .slice(0, n)
        .map((s) => (s ? `${s.kind}:${s.rarity}` : "-"))
        .join(",") +
      "|" +
      f.secondary
        .slice(0, n)
        .map((s) => (s ? `${s.kind}:${s.rarity}` : "-"))
        .join(",") +
      "|" +
      f.petals.map((p) => `${p.slot}:${p.brokenFor > 0 ? 1 : 0}`).join(",");

    if (sig !== this.lastSlotSig) {
      this.lastSlotSig = sig;
      this.renderSlots(this.primaryRow, f.primary, f.petals, false, n);
      this.renderSlots(this.secondaryRow, f.secondary, f.petals, true, n);
    } else {
      this.updateCooldowns(f.petals);
    }
  }

  private updateCooldowns(
    live: { slot: number; brokenFor: number; respawn: number }[],
  ): void {
    for (const p of live) {
      const node = this.primaryRow.querySelector(
        `[data-slot="${p.slot}"] .cd`,
      ) as HTMLElement | null;
      if (!node) continue;
      node.style.transform =
        p.brokenFor > 0 ? `scaleY(${p.brokenFor / p.respawn})` : "scaleY(0)";
    }
  }

  private renderSlots(
    row: HTMLElement,
    slots: ({ kind: string; rarity: string } | null)[],
    live: { slot: number; brokenFor: number; respawn: number }[],
    secondary: boolean,
    count: number,
  ): void {
    row.innerHTML = "";
    for (let i = 0; i < count; i++) {
      const entry = slots[i] ?? null;
      const div = document.createElement("div");
      div.className = secondary ? "slot secondary" : "slot";
      div.dataset.slot = String(i);
      div.style.pointerEvents = "auto";
      if (entry) {
        const kind = entry.kind as PetalKind;
        const rarity = entry.rarity as RarityId;
        const arch = PETAL_ARCHETYPES[kind];
        const rar = RARITIES[rarity];
        div.style.borderColor = rar.color;
        const img = document.createElement("img");
        img.className = "slot-icon";
        img.src = petalIconDataUrl(kind, rarity, secondary ? 32 : 40);
        img.alt = arch.nameZh;
        div.appendChild(img);
        const label = document.createElement("div");
        label.textContent = arch.nameZh;
        div.appendChild(label);
        const rarEl = document.createElement("div");
        rarEl.className = "slot-rarity";
        rarEl.textContent = rar.nameZh;
        rarEl.style.color = rar.color;
        div.appendChild(rarEl);
        if (!secondary) {
          const cd = document.createElement("div");
          cd.className = "cd";
          const petal = live.find((p) => p.slot === i);
          if (petal && petal.brokenFor > 0) {
            cd.style.transform = `scaleY(${petal.brokenFor / petal.respawn})`;
          }
          div.appendChild(cd);
        }
      } else {
        div.innerHTML = `<span class="slot-empty">${i + 1}</span>`;
        div.style.opacity = "0.55";
      }
      row.appendChild(div);
    }
  }
}

function el<T extends HTMLElement>(sel: string): T {
  const node = document.querySelector(sel);
  if (!node) throw new Error(`Missing ${sel}`);
  return node as T;
}

function escapeHtml(s: string): string {
  return s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
