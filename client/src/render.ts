import { MOB_ARCHETYPES } from "./data/mobs";
import { PETAL_ARCHETYPES } from "./data/petals";
import { RARITIES } from "./data/rarities";
import { petalColor, type Flower, type GroundDrop, type Mob } from "./entities";
import { drawMobShape, drawPetalShape } from "./shapes";
import type { World } from "./world";

export class Renderer {
  constructor(private ctx: CanvasRenderingContext2D) {}

  draw(world: World, viewW: number, viewH: number): void {
    const cam = world.camera;
    this.ctx.clearRect(0, 0, viewW, viewH);
    this.drawBackground(world, viewW, viewH, cam.x, cam.y);
    this.drawPortals(world, cam.x, cam.y);
    for (const d of world.drops) this.drawDrop(d, cam.x, cam.y);
    for (const m of world.mobs) this.drawMob(m, cam.x, cam.y);
    for (const p of world.projectiles) this.drawProjectile(p, cam.x, cam.y);
    this.drawMoveArrow(world.flower, cam.x, cam.y);
    this.drawFlower(world.flower, cam.x, cam.y);
    world.effects.draw(this.ctx, cam.x, cam.y);
    this.drawMinimap(world, viewW, viewH);
    if (world.portalHold > 0) this.drawPortalProgress(world, viewW);
    if (world.phase === "paused") this.drawPauseOverlay(viewW, viewH);
    if (world.killStreak >= 3 && world.phase === "playing") {
      this.drawKillStreak(world, viewW);
    }
  }

  private drawPauseOverlay(viewW: number, viewH: number): void {
    const ctx = this.ctx;
    ctx.fillStyle = "rgba(0,0,0,0.4)";
    ctx.fillRect(0, 0, viewW, viewH);
    ctx.fillStyle = "#fff";
    ctx.font = "bold 28px system-ui,sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("已暂停", viewW / 2, viewH / 2 - 10);
    ctx.font = "14px system-ui,sans-serif";
    ctx.fillStyle = "rgba(255,255,255,0.8)";
    ctx.fillText("按 P 或 Esc 继续", viewW / 2, viewH / 2 + 22);
  }

  private drawKillStreak(world: World, viewW: number): void {
    const ctx = this.ctx;
    const t = Math.min(1, world.killStreakTimer / 3.5);
    ctx.save();
    ctx.globalAlpha = 0.55 + t * 0.45;
    ctx.fillStyle = "#ff8a65";
    ctx.font = "bold 18px system-ui,sans-serif";
    ctx.textAlign = "center";
    ctx.strokeStyle = "rgba(0,0,0,0.4)";
    ctx.lineWidth = 4;
    const text = `${world.killStreak} 连杀`;
    ctx.strokeText(text, viewW / 2, 56);
    ctx.fillText(text, viewW / 2, 56);
    ctx.restore();
  }

  private drawBackground(
    world: World,
    viewW: number,
    viewH: number,
    camX: number,
    camY: number,
  ): void {
    const ctx = this.ctx;
    const z = world.zone;
    ctx.fillStyle = z.bg;
    ctx.fillRect(0, 0, viewW, viewH);
    ctx.save();
    ctx.translate(-camX, -camY);
    ctx.fillStyle = z.bgAccent;
    const step = 90;
    for (let x = 0; x < world.mapW; x += step) {
      for (let y = 0; y < world.mapH; y += step) {
        const h = ((x * 13 + y * 7) % 50) / 50;
        if (h > 0.55) {
          ctx.beginPath();
          ctx.arc(x + 20, y + 20, 6 + h * 8, 0, Math.PI * 2);
          ctx.fill();
        } else if (h < 0.22) {
          ctx.beginPath();
          ctx.moveTo(x + 10, y + 30);
          ctx.lineTo(x + 28, y + 10);
          ctx.lineTo(x + 40, y + 32);
          ctx.closePath();
          ctx.fill();
        }
      }
    }
    ctx.strokeStyle = "rgba(0,0,0,0.22)";
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, world.mapW - 8, world.mapH - 8);
    ctx.restore();
  }

  private drawPortals(world: World, camX: number, camY: number): void {
    const ctx = this.ctx;
    for (const p of world.zone.portals) {
      const x = p.x - camX;
      const y = p.y - camY;
      ctx.beginPath();
      ctx.strokeStyle = "rgba(255,255,255,0.75)";
      ctx.fillStyle = "rgba(100,180,255,0.25)";
      ctx.lineWidth = 3;
      ctx.arc(x, y, p.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // swirl
      ctx.beginPath();
      ctx.strokeStyle = "rgba(180,220,255,0.7)";
      ctx.arc(x, y, p.radius * 0.55, 0, Math.PI * 1.4);
      ctx.stroke();
      ctx.fillStyle = "#fff";
      ctx.font = "bold 12px system-ui,sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(p.label, x, y + p.radius + 16);
      ctx.fillText("站立传送", x, y + p.radius + 30);
    }
  }

  private drawPortalProgress(world: World, viewW: number): void {
    const ctx = this.ctx;
    const t = Math.min(1, world.portalHold);
    const w = 160;
    const x = viewW / 2 - w / 2;
    const y = 70;
    ctx.fillStyle = "rgba(0,0,0,0.45)";
    ctx.fillRect(x, y, w, 12);
    ctx.fillStyle = "#7ecbff";
    ctx.fillRect(x, y, w * t, 12);
    ctx.fillStyle = "#fff";
    ctx.font = "12px system-ui";
    ctx.textAlign = "center";
    ctx.fillText("传送中…", viewW / 2, y - 6);
  }

  private drawMoveArrow(f: Flower, camX: number, camY: number): void {
    if (f.dead || f.moveStrength < 0.04) return;
    const ctx = this.ctx;
    const x = f.x - camX;
    const y = f.y - camY;
    const ang = Math.atan2(f.moveDirY, f.moveDirX);
    const start = f.radius + 14;
    let len: number;
    if (f.controlMode === "mouse") {
      const towardCursor = Math.max(0, f.aimDistance - start - 8);
      len = Math.min(110, Math.max(36, towardCursor * 0.55 + 28 * f.moveStrength));
    } else {
      len = 52 + f.moveStrength * 40;
    }
    const alpha = 0.32 + f.moveStrength * 0.4;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = "#6ee07a";
    ctx.fillStyle = "#6ee07a";
    ctx.lineWidth = 11 + f.moveStrength * 4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(start, 0);
    ctx.lineTo(start + len - 16, 0);
    ctx.stroke();
    const tip = start + len + 4;
    const head = 16 + f.moveStrength * 4;
    ctx.beginPath();
    ctx.moveTo(tip, 0);
    ctx.lineTo(tip - head - 8, -head * 0.95);
    ctx.lineTo(tip - head - 8, head * 0.95);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  private drawDrop(d: GroundDrop, camX: number, camY: number): void {
    const ctx = this.ctx;
    const x = d.x - camX;
    const y = d.y - camY;
    const arch = PETAL_ARCHETYPES[d.kind];
    const rarity = RARITIES[d.rarity];
    // 稀有度底圈
    ctx.beginPath();
    ctx.fillStyle = rarity.bg;
    ctx.globalAlpha = 0.55;
    ctx.arc(x, y, d.radius + 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.save();
    ctx.translate(x, y);
    drawPetalShape(ctx, d.kind, d.radius, arch.color, arch.stroke);
    ctx.restore();
  }

  private drawProjectile(
    p: { x: number; y: number; vx?: number; vy?: number; radius: number; color: string },
    camX: number,
    camY: number,
  ): void {
    const ctx = this.ctx;
    const x = p.x - camX;
    const y = p.y - camY;
    const ang = Math.atan2(p.vy ?? 0, p.vx ?? 1);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    // florr 导弹剪影
    ctx.fillStyle = p.color;
    ctx.strokeStyle = "rgba(40,40,40,0.85)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(p.radius * 1.4, 0);
    ctx.lineTo(-p.radius * 0.8, -p.radius * 0.7);
    ctx.lineTo(-p.radius * 0.8, p.radius * 0.7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  private drawMob(m: Mob, camX: number, camY: number): void {
    const ctx = this.ctx;
    const x = m.x - camX;
    const y = m.y - camY;
    const arch = MOB_ARCHETYPES[m.kind];
    const flash = m.hitFlash > 0;
    ctx.save();
    ctx.translate(x, y);
    if (m.elite) {
      // 精英金环
      ctx.beginPath();
      ctx.strokeStyle = "rgba(255, 213, 79, 0.85)";
      ctx.lineWidth = 3.5;
      ctx.arc(0, 0, m.radius + 6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
      ctx.lineWidth = 1.5;
      ctx.arc(0, 0, m.radius + 9, 0, Math.PI * 2);
      ctx.stroke();
    }
    drawMobShape(ctx, m.kind, m.radius, arch.color, arch.accent, flash);
    ctx.restore();

    const rarity = RARITIES[m.rarity];
    ctx.fillStyle = "rgba(0,0,0,0.45)";
    ctx.font = "11px system-ui,sans-serif";
    ctx.textAlign = "center";
    const eliteTag = m.elite ? "★精英 " : "";
    ctx.fillText(`${eliteTag}${arch.nameZh} · ${rarity.nameZh}`, x, y + m.radius + 16);
    const barW = 36;
    const hpRatio = Math.max(0, m.health / m.maxHealth);
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.fillRect(x - barW / 2, y + m.radius + 20, barW, 5);
    ctx.fillStyle = "#7dffa0";
    ctx.fillRect(x - barW / 2, y + m.radius + 20, barW * hpRatio, 5);
  }

  private drawFlower(f: Flower, camX: number, camY: number): void {
    const ctx = this.ctx;
    const x = f.x - camX;
    const y = f.y - camY;

    // 花瓣：尖端朝外（florr 风格）
    for (const p of f.petals) {
      if (p.brokenFor > 0) continue;
      const px = p.x - camX;
      const py = p.y - camY;
      const c = petalColor(p.kind);
      const rarity = RARITIES[p.rarity];
      // 朝向：从花心指向花瓣
      let ang = Math.atan2(p.y - f.y, p.x - f.x);
      if (p.isProjectile && (p.projLife ?? 0) > 0) {
        ang = Math.atan2(p.projVy ?? 0, p.projVx ?? 1);
      }
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(ang);
      // 稀有度微光环
      ctx.beginPath();
      ctx.strokeStyle = rarity.color;
      ctx.globalAlpha = 0.35;
      ctx.lineWidth = 3;
      ctx.arc(0, 0, p.radius + 3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
      drawPetalShape(ctx, p.kind, p.radius, c.fill, c.stroke);
      ctx.restore();
    }

    // florr 花体：亮黄圆 + 白描边 + 笑脸
    ctx.beginPath();
    ctx.fillStyle = "#ffe14a";
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 3.5;
    ctx.arc(x, y, f.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // 外圈浅灰（更像 florr）
    ctx.beginPath();
    ctx.strokeStyle = "rgba(60,60,60,0.25)";
    ctx.lineWidth = 1.5;
    ctx.arc(x, y, f.radius + 1.5, 0, Math.PI * 2);
    ctx.stroke();

    // 眼睛
    ctx.fillStyle = "#2b2b2b";
    ctx.beginPath();
    ctx.arc(x - 7, y - 3, 2.6, 0, Math.PI * 2);
    ctx.arc(x + 7, y - 3, 2.6, 0, Math.PI * 2);
    ctx.fill();
    // 高光
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(x - 6.2, y - 3.8, 0.9, 0, Math.PI * 2);
    ctx.arc(x + 7.8, y - 3.8, 0.9, 0, Math.PI * 2);
    ctx.fill();
    // 微笑
    ctx.strokeStyle = "#2b2b2b";
    ctx.lineWidth = 2.2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(x, y + 3, 7.5, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();

    ctx.fillStyle = "rgba(0,0,0,0.5)";
    ctx.font = "bold 12px system-ui,sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(f.name, x, y + f.radius + 16);
    const barW = 50;
    const ratio = Math.max(0, f.health / f.maxHealth);
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.fillRect(x - barW / 2, y + f.radius + 20, barW, 6);
    ctx.fillStyle = ratio > 0.3 ? "#5fd36a" : "#ff6b6b";
    ctx.fillRect(x - barW / 2, y + f.radius + 20, barW * ratio, 6);
  }

  private drawMinimap(world: World, viewW: number, _viewH: number): void {
    const ctx = this.ctx;
    const mw = 140;
    const mh = 100;
    const ox = viewW - mw - 14;
    const oy = 48;
    const scaleX = mw / world.mapW;
    const scaleY = mh / world.mapH;
    ctx.fillStyle = "rgba(0,0,0,0.4)";
    ctx.fillRect(ox - 4, oy - 4, mw + 8, mh + 8);
    ctx.fillStyle = world.zone.bg;
    ctx.globalAlpha = 0.85;
    ctx.fillRect(ox, oy, mw, mh);
    ctx.globalAlpha = 1;
    // portals
    ctx.fillStyle = "#9ad4ff";
    for (const p of world.zone.portals) {
      ctx.beginPath();
      ctx.arc(ox + p.x * scaleX, oy + p.y * scaleY, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    // mobs
    ctx.fillStyle = "rgba(255,80,80,0.7)";
    for (const m of world.mobs) {
      ctx.fillRect(ox + m.x * scaleX - 1, oy + m.y * scaleY - 1, 2, 2);
    }
    // player
    ctx.fillStyle = "#ffe566";
    ctx.beginPath();
    ctx.arc(
      ox + world.flower.x * scaleX,
      oy + world.flower.y * scaleY,
      3.5,
      0,
      Math.PI * 2,
    );
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.5)";
    ctx.strokeRect(ox, oy, mw, mh);
    ctx.fillStyle = "#fff";
    ctx.font = "11px system-ui";
    ctx.textAlign = "right";
    ctx.fillText(world.zone.nameZh, ox + mw, oy - 8);
  }
}
