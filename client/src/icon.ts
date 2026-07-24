import { PETAL_ARCHETYPES, type PetalKind } from "./data/petals";
import type { RarityId } from "./data/rarities";
import { RARITIES } from "./data/rarities";
import { drawPetalShape } from "./shapes";

/** 生成花瓣小图标 dataURL，供 HUD/背包使用 */
const cache = new Map<string, string>();

export function petalIconDataUrl(
  kind: PetalKind,
  rarity: RarityId,
  size = 36,
): string {
  const key = `${kind}:${rarity}:${size}`;
  const hit = cache.get(key);
  if (hit) return hit;

  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  const arch = PETAL_ARCHETYPES[kind];
  const rar = RARITIES[rarity];

  // 稀有度底
  ctx.fillStyle = rar.bg;
  ctx.globalAlpha = 0.35;
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size * 0.46, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  ctx.save();
  ctx.translate(size / 2, size / 2);
  // 图标统一朝右上一点，便于辨认
  ctx.rotate(-0.4);
  drawPetalShape(ctx, kind, size * 0.28, arch.color, arch.stroke);
  ctx.restore();

  const url = canvas.toDataURL("image/png");
  cache.set(key, url);
  return url;
}
