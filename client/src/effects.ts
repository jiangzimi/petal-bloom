export interface FloatText {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  vy: number;
  scale: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

export class Effects {
  floats: FloatText[] = [];
  particles: Particle[] = [];

  damage(x: number, y: number, amount: number, crit = false): void {
    const n = Math.max(1, Math.round(amount));
    this.floats.push({
      x: x + (Math.random() - 0.5) * 12,
      y: y - 8,
      text: `-${n}`,
      color: crit ? "#ffeb3b" : "#fff",
      life: 0.7,
      maxLife: 0.7,
      vy: -42 - Math.random() * 20,
      scale: crit ? 1.25 : 1,
    });
  }

  heal(x: number, y: number, amount: number): void {
    this.floats.push({
      x,
      y: y - 10,
      text: `+${Math.round(amount)}`,
      color: "#69f0ae",
      life: 0.8,
      maxLife: 0.8,
      vy: -30,
      scale: 1,
    });
  }

  label(x: number, y: number, text: string, color = "#fff"): void {
    this.floats.push({
      x,
      y,
      text,
      color,
      life: 1.0,
      maxLife: 1.0,
      vy: -28,
      scale: 1.1,
    });
  }

  burst(x: number, y: number, color: string, n = 8): void {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 40 + Math.random() * 120;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        life: 0.35 + Math.random() * 0.25,
        maxLife: 0.5,
        color,
        size: 2 + Math.random() * 3,
      });
    }
  }

  update(dt: number): void {
    for (const f of this.floats) {
      f.life -= dt;
      f.y += f.vy * dt;
      f.vy *= 0.96;
    }
    this.floats = this.floats.filter((f) => f.life > 0);

    for (const p of this.particles) {
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.92;
      p.vy *= 0.92;
    }
    this.particles = this.particles.filter((p) => p.life > 0);
  }

  draw(ctx: CanvasRenderingContext2D, camX: number, camY: number): void {
    for (const p of this.particles) {
      const a = Math.max(0, p.life / p.maxLife);
      ctx.globalAlpha = a;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x - camX, p.y - camY, p.size * a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    ctx.textAlign = "center";
    ctx.font = "bold 14px system-ui,sans-serif";
    for (const f of this.floats) {
      const a = Math.max(0, f.life / f.maxLife);
      ctx.globalAlpha = a;
      ctx.fillStyle = f.color;
      ctx.strokeStyle = "rgba(0,0,0,0.45)";
      ctx.lineWidth = 3;
      const x = f.x - camX;
      const y = f.y - camY;
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(f.scale, f.scale);
      ctx.strokeText(f.text, 0, 0);
      ctx.fillText(f.text, 0, 0);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }
}
