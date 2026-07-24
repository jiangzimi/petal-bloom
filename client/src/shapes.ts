/**
 * florr.io 风格外形：扁平色块 + 深色描边 + 简洁几何剪影。
 * 坐标原点在实体中心；花瓣默认「尖端朝 +X」（外扩方向）。
 */
import type { PetalKind } from "./data/petals";
import type { MobKind } from "./data/mobs";

const OUTLINE = "rgba(40,40,40,0.85)";

function strokeFill(
  ctx: CanvasRenderingContext2D,
  lineWidth = 2.2,
): void {
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.lineWidth = lineWidth;
  ctx.strokeStyle = OUTLINE;
  ctx.fill();
  ctx.stroke();
}

/** 花瓣：已平移到 (x,y)，并旋转使 +X 指向外侧 */
export function drawPetalShape(
  ctx: CanvasRenderingContext2D,
  kind: PetalKind,
  r: number,
  fill: string,
  stroke?: string,
): void {
  ctx.fillStyle = fill;
  ctx.strokeStyle = stroke ?? OUTLINE;
  ctx.lineWidth = 2.2;
  ctx.lineJoin = "round";

  switch (kind) {
    case "basic":
      // 白色圆瓣
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      strokeFill(ctx);
      break;

    case "rose":
    case "dahlia":
    case "yucca": {
      // 花形：中心圆 + 5 瓣
      const petals = kind === "dahlia" ? 6 : 5;
      for (let i = 0; i < petals; i++) {
        const a = (i / petals) * Math.PI * 2;
        ctx.beginPath();
        ctx.ellipse(
          Math.cos(a) * r * 0.45,
          Math.sin(a) * r * 0.45,
          r * 0.55,
          r * 0.38,
          a,
          0,
          Math.PI * 2,
        );
        ctx.fill();
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.fillStyle = kind === "rose" ? "#ffe0ec" : fill;
      ctx.arc(0, 0, r * 0.35, 0, Math.PI * 2);
      strokeFill(ctx, 1.8);
      break;
    }

    case "stinger":
      // 黑色三角刺（尖朝外）
      ctx.beginPath();
      ctx.moveTo(r * 1.15, 0);
      ctx.lineTo(-r * 0.75, -r * 0.7);
      ctx.lineTo(-r * 0.75, r * 0.7);
      ctx.closePath();
      strokeFill(ctx, 2);
      break;

    case "light":
      // 小亮圆
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.85, 0, Math.PI * 2);
      strokeFill(ctx);
      ctx.fillStyle = "rgba(255,255,255,0.55)";
      ctx.beginPath();
      ctx.arc(-r * 0.2, -r * 0.2, r * 0.25, 0, Math.PI * 2);
      ctx.fill();
      break;

    case "faster":
      // 浅蓝三角（florr Faster）
      ctx.beginPath();
      ctx.moveTo(r * 1.1, 0);
      ctx.lineTo(-r * 0.7, -r * 0.85);
      ctx.lineTo(-r * 0.7, r * 0.85);
      ctx.closePath();
      strokeFill(ctx);
      break;

    case "heavy":
      // 大厚圆
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.15, 0, Math.PI * 2);
      strokeFill(ctx, 2.6);
      break;

    case "leaf":
      // 叶子
      ctx.beginPath();
      ctx.moveTo(r * 1.1, 0);
      ctx.quadraticCurveTo(r * 0.2, -r * 0.95, -r * 0.9, 0);
      ctx.quadraticCurveTo(r * 0.2, r * 0.95, r * 1.1, 0);
      strokeFill(ctx);
      ctx.strokeStyle = "rgba(30,80,30,0.5)";
      ctx.beginPath();
      ctx.moveTo(-r * 0.5, 0);
      ctx.lineTo(r * 0.7, 0);
      ctx.stroke();
      break;

    case "cactus":
      // 仙人掌圆 + 刺
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      strokeFill(ctx);
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * r * 0.85, Math.sin(a) * r * 0.85);
        ctx.lineTo(Math.cos(a) * r * 1.25, Math.sin(a) * r * 1.25);
        ctx.stroke();
      }
      break;

    case "rock":
      // 石瓣不规则多边形
      ctx.beginPath();
      ctx.moveTo(r * 0.9, -r * 0.3);
      ctx.lineTo(r * 0.5, -r * 0.95);
      ctx.lineTo(-r * 0.4, -r * 0.75);
      ctx.lineTo(-r * 0.95, 0.1);
      ctx.lineTo(-r * 0.35, r * 0.9);
      ctx.lineTo(r * 0.55, r * 0.7);
      ctx.closePath();
      strokeFill(ctx, 2.4);
      break;

    case "wing":
      // 翅：尖椭圆
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.15, r * 0.55, 0, 0, Math.PI * 2);
      strokeFill(ctx);
      ctx.strokeStyle = "rgba(80,40,100,0.35)";
      ctx.beginPath();
      ctx.moveTo(-r * 0.6, 0);
      ctx.quadraticCurveTo(0, -r * 0.3, r * 0.7, 0);
      ctx.stroke();
      break;

    case "missile":
    case "peas":
      // 导弹/豌豆：尖头弹体
      ctx.beginPath();
      ctx.moveTo(r * 1.25, 0);
      ctx.lineTo(r * 0.2, -r * 0.55);
      ctx.lineTo(-r * 0.95, -r * 0.4);
      ctx.lineTo(-r * 0.95, r * 0.4);
      ctx.lineTo(r * 0.2, r * 0.55);
      ctx.closePath();
      strokeFill(ctx);
      // 尾焰
      ctx.fillStyle = kind === "missile" ? "#ffcc80" : "#c5e1a5";
      ctx.beginPath();
      ctx.moveTo(-r * 0.95, -r * 0.25);
      ctx.lineTo(-r * 1.35, 0);
      ctx.lineTo(-r * 0.95, r * 0.25);
      ctx.fill();
      break;

    case "web":
      // 蛛网瓣：八角 + 丝
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 - Math.PI / 8;
        const rr = i % 2 === 0 ? r : r * 0.65;
        const px = Math.cos(a) * rr;
        const py = Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      strokeFill(ctx, 1.8);
      ctx.strokeStyle = "rgba(80,80,80,0.4)";
      ctx.lineWidth = 1;
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * r * 0.2, Math.sin(a) * r * 0.2);
        ctx.lineTo(Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.9);
        ctx.stroke();
      }
      break;

    case "iris":
      // 鸢尾：紫菱 + 中心
      ctx.beginPath();
      ctx.moveTo(0, -r);
      ctx.lineTo(r * 0.7, 0);
      ctx.lineTo(0, r);
      ctx.lineTo(-r * 0.7, 0);
      ctx.closePath();
      strokeFill(ctx);
      ctx.fillStyle = "#e1bee7";
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2);
      ctx.fill();
      break;

    case "magnet":
      // 磁铁 U 形
      ctx.lineWidth = r * 0.55;
      ctx.strokeStyle = fill;
      ctx.lineCap = "butt";
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.65, 0.25 * Math.PI, 0.75 * Math.PI, true);
      ctx.stroke();
      ctx.fillStyle = fill;
      ctx.fillRect(-r * 0.85, -r * 0.15, r * 0.4, r * 0.9);
      ctx.fillRect(r * 0.45, -r * 0.15, r * 0.4, r * 0.9);
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2;
      ctx.strokeRect(-r * 0.85, -r * 0.15, r * 0.4, r * 0.9);
      ctx.strokeRect(r * 0.45, -r * 0.15, r * 0.4, r * 0.9);
      // 极性色块
      ctx.fillStyle = "#1565c0";
      ctx.fillRect(-r * 0.85, r * 0.45, r * 0.4, r * 0.3);
      ctx.fillStyle = "#c62828";
      ctx.fillRect(r * 0.45, r * 0.45, r * 0.4, r * 0.3);
      break;

    case "bubble":
      // 半透明泡
      ctx.globalAlpha = 0.55;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.05, 0, Math.PI * 2);
      strokeFill(ctx, 2);
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = "rgba(255,255,255,0.55)";
      ctx.beginPath();
      ctx.arc(-r * 0.3, -r * 0.3, r * 0.28, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      break;

    case "corn":
      // 玉米粒堆叠
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.ellipse(i * r * 0.35, i * r * 0.1, r * 0.45, r * 0.7, 0.2, 0, Math.PI * 2);
        ctx.fillStyle = fill;
        strokeFill(ctx, 1.6);
      }
      break;

    case "salt":
      // 盐晶方块
      ctx.beginPath();
      ctx.moveTo(0, -r);
      ctx.lineTo(r * 0.85, -r * 0.2);
      ctx.lineTo(r * 0.5, r * 0.85);
      ctx.lineTo(-r * 0.5, r * 0.85);
      ctx.lineTo(-r * 0.85, -r * 0.2);
      ctx.closePath();
      strokeFill(ctx);
      break;

    case "bone":
      // 骨头
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.0, r * 0.32, 0, 0, Math.PI * 2);
      strokeFill(ctx);
      ctx.beginPath();
      ctx.arc(-r * 0.85, -r * 0.25, r * 0.32, 0, Math.PI * 2);
      ctx.arc(-r * 0.85, r * 0.25, r * 0.32, 0, Math.PI * 2);
      ctx.arc(r * 0.85, -r * 0.25, r * 0.32, 0, Math.PI * 2);
      ctx.arc(r * 0.85, r * 0.25, r * 0.32, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;

    case "shell":
      // 贝壳螺旋
      ctx.beginPath();
      ctx.ellipse(0, r * 0.15, r * 0.95, r * 0.75, 0, 0, Math.PI * 2);
      strokeFill(ctx);
      ctx.strokeStyle = "rgba(120,60,0,0.35)";
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.arc(-r * 0.1, r * 0.1, r * (0.25 + i * 0.18), -0.2, Math.PI * 0.9);
        ctx.stroke();
      }
      break;

    case "antennae":
      // 触角：两根弯杆 + 球
      ctx.strokeStyle = fill;
      ctx.lineWidth = r * 0.28;
      ctx.beginPath();
      ctx.moveTo(0, r * 0.4);
      ctx.quadraticCurveTo(-r * 0.5, -r * 0.2, -r * 0.9, -r * 0.85);
      ctx.moveTo(0, r * 0.4);
      ctx.quadraticCurveTo(r * 0.5, -r * 0.2, r * 0.9, -r * 0.85);
      ctx.stroke();
      ctx.fillStyle = fill;
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(-r * 0.9, -r * 0.85, r * 0.28, 0, Math.PI * 2);
      ctx.arc(r * 0.9, -r * 0.85, r * 0.28, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;

    case "pollen":
      // 花粉小团
      for (const [ox, oy, rr] of [
        [0, 0, 0.55],
        [0.45, -0.3, 0.4],
        [-0.4, -0.25, 0.38],
        [0.15, 0.4, 0.35],
      ] as const) {
        ctx.beginPath();
        ctx.arc(ox * r, oy * r, rr * r, 0, Math.PI * 2);
        ctx.fillStyle = fill;
        strokeFill(ctx, 1.4);
      }
      break;

    case "carrot":
      // 胡萝卜三角 + 叶
      ctx.beginPath();
      ctx.moveTo(r * 1.1, 0);
      ctx.lineTo(-r * 0.7, -r * 0.55);
      ctx.lineTo(-r * 0.7, r * 0.55);
      ctx.closePath();
      strokeFill(ctx);
      ctx.fillStyle = "#66bb6a";
      ctx.beginPath();
      ctx.moveTo(-r * 0.7, 0);
      ctx.lineTo(-r * 1.15, -r * 0.4);
      ctx.lineTo(-r * 1.0, 0);
      ctx.lineTo(-r * 1.15, r * 0.4);
      ctx.closePath();
      ctx.fill();
      break;

    default:
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      strokeFill(ctx);
  }
}

/** 怪物：已平移到中心，朝向默认向右可再旋转 */
export function drawMobShape(
  ctx: CanvasRenderingContext2D,
  kind: MobKind,
  radius: number,
  color: string,
  accent: string,
  flash: boolean,
): void {
  const r = radius;
  const body = flash ? "#ffffff" : color;
  const dark = flash ? "#cccccc" : accent;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  switch (kind) {
    case "ladybug": {
      // florr 瓢虫：红壳 + 黑头 + 中线 + 斑点
      ctx.fillStyle = body;
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // 头
      ctx.fillStyle = dark;
      ctx.beginPath();
      ctx.arc(0, -r * 0.55, r * 0.42, 0, Math.PI * 2);
      ctx.fill();
      // 中缝
      ctx.strokeStyle = dark;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.15);
      ctx.lineTo(0, r * 0.9);
      ctx.stroke();
      // 斑点
      ctx.fillStyle = dark;
      for (const [px, py, pr] of [
        [-0.35, 0.15, 0.18],
        [0.35, 0.15, 0.18],
        [-0.25, 0.55, 0.14],
        [0.28, 0.5, 0.14],
        [0, 0.35, 0.12],
      ] as const) {
        ctx.beginPath();
        ctx.arc(px * r, py * r, pr * r, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case "bee":
    case "hornet":
    case "firefly": {
      const isHornet = kind === "hornet";
      const isFly = kind === "firefly";
      // 翅
      ctx.fillStyle = "rgba(220,240,255,0.65)";
      ctx.strokeStyle = "rgba(80,80,100,0.35)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(-r * 0.15, -r * 0.85, r * 0.55, r * 0.35, -0.5, 0, Math.PI * 2);
      ctx.ellipse(r * 0.15, -r * 0.85, r * 0.55, r * 0.35, 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // 身体
      ctx.fillStyle = body;
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * (isHornet ? 1.2 : 1.05), r * 0.78, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // 条纹
      if (!isFly) {
        ctx.strokeStyle = dark;
        ctx.lineWidth = isHornet ? 3.2 : 2.8;
        for (const x of [-0.35, 0, 0.35]) {
          ctx.beginPath();
          ctx.moveTo(x * r, -r * 0.55);
          ctx.lineTo(x * r, r * 0.55);
          ctx.stroke();
        }
      } else {
        // 萤火光晕
        ctx.fillStyle = "rgba(255,255,150,0.35)";
        ctx.beginPath();
        ctx.arc(0, 0, r * 1.3, 0, Math.PI * 2);
        ctx.fill();
      }
      // 眼睛
      ctx.fillStyle = "#222";
      ctx.beginPath();
      ctx.arc(-r * 0.35, -r * 0.15, r * 0.12, 0, Math.PI * 2);
      ctx.arc(r * 0.35, -r * 0.15, r * 0.12, 0, Math.PI * 2);
      ctx.fill();
      if (isHornet) {
        // 尖尾
        ctx.fillStyle = body;
        ctx.beginPath();
        ctx.moveTo(r * 0.9, 0);
        ctx.lineTo(r * 1.45, -r * 0.2);
        ctx.lineTo(r * 1.45, r * 0.2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      break;
    }

    case "baby_ant":
    case "worker_ant":
    case "soldier_ant": {
      const scale = kind === "soldier_ant" ? 1.1 : kind === "worker_ant" ? 1.0 : 0.85;
      const br = r * scale;
      ctx.fillStyle = body;
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2;
      // 头-胸-腹 三节
      const parts: [number, number][] = [
        [-br * 0.65, br * 0.38],
        [0, br * 0.42],
        [br * 0.6, br * 0.48],
      ];
      for (const [cx, cr] of parts) {
        ctx.beginPath();
        ctx.arc(cx, 0, cr, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      // 触角
      ctx.strokeStyle = dark;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-br * 0.85, -br * 0.15);
      ctx.quadraticCurveTo(-br * 1.1, -br * 0.6, -br * 1.0, -br * 0.85);
      ctx.moveTo(-br * 0.7, -br * 0.2);
      ctx.quadraticCurveTo(-br * 0.75, -br * 0.7, -br * 0.55, -br * 0.9);
      ctx.stroke();
      // 腿
      ctx.lineWidth = 1.6;
      for (const side of [-1, 1]) {
        for (const lx of [-0.2, 0.15, 0.5]) {
          ctx.beginPath();
          ctx.moveTo(lx * br, side * br * 0.25);
          ctx.lineTo(lx * br + 0.15 * br, side * br * 0.95);
          ctx.stroke();
        }
      }
      break;
    }

    case "rock": {
      ctx.fillStyle = body;
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0.2 * r, -r);
      ctx.lineTo(0.95 * r, -0.35 * r);
      ctx.lineTo(0.75 * r, 0.7 * r);
      ctx.lineTo(-0.15 * r, r * 0.9);
      ctx.lineTo(-0.95 * r, 0.35 * r);
      ctx.lineTo(-0.7 * r, -0.55 * r);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = "rgba(0,0,0,0.2)";
      ctx.beginPath();
      ctx.moveTo(-0.2 * r, -0.3 * r);
      ctx.lineTo(0.3 * r, 0.2 * r);
      ctx.stroke();
      break;
    }

    case "cactus_mob": {
      ctx.fillStyle = body;
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.4;
      // 主干
      roundRect(ctx, -r * 0.45, -r * 0.95, r * 0.9, r * 1.9, r * 0.4);
      ctx.fill();
      ctx.stroke();
      // 侧枝
      roundRect(ctx, -r * 1.05, -r * 0.35, r * 0.7, r * 0.55, r * 0.25);
      ctx.fill();
      ctx.stroke();
      roundRect(ctx, r * 0.35, -r * 0.15, r * 0.7, r * 0.55, r * 0.25);
      ctx.fill();
      ctx.stroke();
      // 刺
      ctx.strokeStyle = dark;
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 10; i++) {
        const y = -r * 0.7 + i * r * 0.15;
        ctx.beginPath();
        ctx.moveTo(-r * 0.45, y);
        ctx.lineTo(-r * 0.7, y - 3);
        ctx.moveTo(r * 0.45, y);
        ctx.lineTo(r * 0.7, y + 3);
        ctx.stroke();
      }
      break;
    }

    case "spider": {
      // 腿
      ctx.strokeStyle = dark;
      ctx.lineWidth = 2.2;
      for (let i = 0; i < 4; i++) {
        const a = -0.9 + i * 0.35;
        for (const side of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(side * r * 0.25, 0);
          ctx.lineTo(side * r * 1.15, Math.sin(a) * r * 1.05);
          ctx.lineTo(side * r * 1.35, Math.sin(a) * r * 1.25 + side * 2);
          ctx.stroke();
        }
      }
      // 腹
      ctx.fillStyle = body;
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(r * 0.15, 0, r * 0.75, r * 0.65, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // 头胸
      ctx.beginPath();
      ctx.arc(-r * 0.55, 0, r * 0.42, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // 红眼
      ctx.fillStyle = "#ff1744";
      ctx.beginPath();
      ctx.arc(-r * 0.7, -r * 0.12, r * 0.1, 0, Math.PI * 2);
      ctx.arc(-r * 0.7, r * 0.12, r * 0.1, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case "centipede": {
      ctx.fillStyle = body;
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2;
      const segs = 5;
      for (let i = 0; i < segs; i++) {
        const cx = (i - (segs - 1) / 2) * r * 0.55;
        ctx.beginPath();
        ctx.arc(cx, 0, r * 0.42, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // 小腿
        ctx.strokeStyle = dark;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(cx, r * 0.3);
        ctx.lineTo(cx + 4, r * 0.75);
        ctx.moveTo(cx, -r * 0.3);
        ctx.lineTo(cx + 4, -r * 0.75);
        ctx.stroke();
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 2;
        ctx.fillStyle = body;
      }
      // 头
      ctx.fillStyle = dark;
      ctx.beginPath();
      ctx.arc(-((segs - 1) / 2) * r * 0.55 - r * 0.15, 0, r * 0.35, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case "scorpion": {
      // 钳
      ctx.fillStyle = body;
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(-r * 0.85, -r * 0.55, r * 0.45, r * 0.28, -0.6, 0, Math.PI * 2);
      ctx.ellipse(-r * 0.85, r * 0.55, r * 0.45, r * 0.28, 0.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // 身
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 0.9, r * 0.65, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // 尾刺
      ctx.beginPath();
      ctx.moveTo(r * 0.6, -r * 0.2);
      ctx.quadraticCurveTo(r * 1.1, -r * 1.0, r * 0.5, -r * 1.25);
      ctx.quadraticCurveTo(r * 0.9, -r * 0.7, r * 0.7, -r * 0.15);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = dark;
      ctx.beginPath();
      ctx.moveTo(r * 0.45, -r * 1.2);
      ctx.lineTo(r * 0.15, -r * 1.45);
      ctx.lineTo(r * 0.55, -r * 1.35);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case "crab": {
      // 腿
      ctx.strokeStyle = dark;
      ctx.lineWidth = 2.5;
      for (const side of [-1, 1]) {
        for (let i = 0; i < 3; i++) {
          const y = -0.4 + i * 0.4;
          ctx.beginPath();
          ctx.moveTo(side * r * 0.5, y * r);
          ctx.lineTo(side * r * 1.25, (y - 0.15 * side) * r);
          ctx.stroke();
        }
      }
      // 壳
      ctx.fillStyle = body;
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.3;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.05, r * 0.7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // 钳
      ctx.beginPath();
      ctx.ellipse(-r * 1.0, -r * 0.35, r * 0.4, r * 0.25, -0.4, 0, Math.PI * 2);
      ctx.ellipse(r * 1.0, -r * 0.35, r * 0.4, r * 0.25, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // 眼
      ctx.fillStyle = "#222";
      ctx.beginPath();
      ctx.arc(-r * 0.25, -r * 0.25, r * 0.12, 0, Math.PI * 2);
      ctx.arc(r * 0.25, -r * 0.25, r * 0.12, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case "jellyfish": {
      ctx.fillStyle = body;
      ctx.globalAlpha = 0.8;
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, r, Math.PI, 0);
      ctx.quadraticCurveTo(r * 0.5, r * 0.3, 0, r * 0.15);
      ctx.quadraticCurveTo(-r * 0.5, r * 0.3, -r, 0);
      ctx.fill();
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2;
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo(i * r * 0.22, r * 0.1);
        ctx.quadraticCurveTo(i * r * 0.3, r * 0.7, i * r * 0.1, r * 1.2);
        ctx.stroke();
      }
      break;
    }

    case "beetle": {
      ctx.fillStyle = body;
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(0, 0.1 * r, r * 1.0, r * 0.75, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // 甲壳中线
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.5);
      ctx.lineTo(0, r * 0.7);
      ctx.stroke();
      // 头
      ctx.fillStyle = dark;
      ctx.beginPath();
      ctx.arc(0, -r * 0.65, r * 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      break;
    }

    case "ant_hole": {
      // 蚁穴：土丘 + 黑洞
      ctx.fillStyle = body;
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(0, r * 0.15, r * 1.15, r * 0.7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#1a120e";
      ctx.beginPath();
      ctx.ellipse(0, r * 0.05, r * 0.55, r * 0.38, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = dark;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(0, r * 0.05, r * 0.55, r * 0.38, 0, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }

    default: {
      ctx.fillStyle = body;
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  rad: number,
): void {
  const r = Math.min(rad, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
