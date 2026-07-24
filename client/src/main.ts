import { audio } from "./audio";
import { Hud } from "./hud";
import { Input } from "./input";
import { Panels } from "./panels";
import { Renderer } from "./render";
import { World } from "./world";

const canvasEl = document.querySelector<HTMLCanvasElement>("#game");
if (!canvasEl) throw new Error("canvas missing");
const canvas: HTMLCanvasElement = canvasEl;
const ctxEl = canvas.getContext("2d");
if (!ctxEl) throw new Error("2d context missing");
const ctx: CanvasRenderingContext2D = ctxEl;

const world = new World();
const input = new Input(canvas);
const renderer = new Renderer(ctx);
const hud = new Hud(() => {
  world.respawn();
  world.sessionKills = 0;
  world.sessionCollected = 0;
  world.saveProgress();
  audio.ui();
});
const panels = new Panels(world);
panels.bindLoadoutClicks(hud.getPrimaryRow(), hud.getSecondaryRow());

// 标题页
const titleEl = document.querySelector<HTMLElement>("#title-screen");
const btnContinue = document.querySelector<HTMLButtonElement>("#btn-continue");
const btnNew = document.querySelector<HTMLButtonElement>("#btn-new-game");
const touchDefend = document.querySelector<HTMLButtonElement>("#touch-defend");
const fpsEl = document.querySelector<HTMLElement>("#fps-label");

function syncTitle(): void {
  if (!titleEl) return;
  titleEl.classList.toggle("show", world.phase === "title");
  if (btnContinue) {
    btnContinue.style.display = world.hasSave() ? "inline-block" : "none";
  }
}

btnContinue?.addEventListener("click", () => {
  world.startGame(false);
  syncTitle();
});
btnNew?.addEventListener("click", () => {
  if (world.hasSave() && !confirm("开始新游戏将覆盖本地存档，确定？")) return;
  world.startGame(true);
  syncTitle();
});

touchDefend?.addEventListener("touchstart", (e) => {
  e.preventDefault();
  input.setTouchDefend(true);
});
touchDefend?.addEventListener("touchend", (e) => {
  e.preventDefault();
  input.setTouchDefend(false);
});
touchDefend?.addEventListener("mousedown", () => input.setTouchDefend(true));
touchDefend?.addEventListener("mouseup", () => input.setTouchDefend(false));

function resize(): void {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = window.innerWidth;
  const h = window.innerHeight;
  canvas.width = Math.floor(w * dpr);
  canvas.height = Math.floor(h * dpr);
  canvas.style.width = `${w}px`;
  canvas.style.height = `${h}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

window.addEventListener("resize", resize);
resize();
window.addEventListener("beforeunload", () => world.saveProgress());
syncTitle();

let last = performance.now();
let frames = 0;
let fpsT = 0;
let fps = 0;

function frame(now: number): void {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  frames += 1;
  fpsT += dt;
  if (fpsT >= 0.5) {
    fps = Math.round(frames / fpsT);
    frames = 0;
    fpsT = 0;
  }

  world.update(dt, input, window.innerWidth, window.innerHeight);
  if (world.phase !== "title") {
    renderer.draw(world, window.innerWidth, window.innerHeight);
  }
  hud.render(world);
  panels.render();
  syncTitle();

  if (fpsEl) {
    fpsEl.style.display = world.showFps ? "block" : "none";
    fpsEl.textContent = `${fps} FPS`;
  }

  // 触控防守按钮显隐
  const isTouch =
    window.matchMedia("(pointer: coarse)").matches ||
    "ontouchstart" in window;
  if (touchDefend) {
    touchDefend.style.display =
      isTouch && world.phase === "playing" ? "flex" : "none";
  }

  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

console.info(
  "[Petal Bloom] 标题开始 · P暂停 · Z/C/X/B/H 面板 · 触控左摇杆右攻击",
);
