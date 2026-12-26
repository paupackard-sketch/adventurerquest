// Furniture on the board. Pieces SPD has a tile for use it; the rest are simple placeholder drawings
// in the same pixel style until real art is made (see PLAN.md, Art).
import type { Furniture } from '../engine/game';

const TILE = 16;
// positions in an SPD tiles_*.png sheet
const SPD_TILE: Partial<Record<Furniture['kind'], { x: number; y: number }>> = {
  bookcase: { x: 32, y: 48 },
  statue: { x: 128, y: 64 },
  bench: { x: 0, y: 64 }, // alchemy pot
  well: { x: 32, y: 16 },
  altar: { x: 64, y: 16 }, // pedestal
};

function px(ctx: CanvasRenderingContext2D, color: string, x: number, y: number, w: number, h: number): void {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

export function drawFurniture(ctx: CanvasRenderingContext2D, tiles: HTMLImageElement, f: Furniture): void {
  const w = f.w ?? 1;
  const h = f.h ?? 1;
  const X = f.x * TILE;
  const Y = f.y * TILE;
  const W = w * TILE;
  const H = h * TILE;
  const spd = SPD_TILE[f.kind];
  if (spd) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      ctx.drawImage(tiles, spd.x, spd.y, TILE, TILE, X + i * TILE, Y + j * TILE, TILE, TILE);
    }
    return;
  }
  const outline = '#1a120b';
  switch (f.kind) {
    case 'table':
      px(ctx, outline, X + 1, Y + 2, W - 2, H - 3);
      px(ctx, '#8a5a2b', X + 2, Y + 3, W - 4, H - 6);
      px(ctx, '#a8733a', X + 2, Y + 3, W - 4, 2);
      px(ctx, '#5c3a1a', X + 3, Y + H - 3, 2, 2);
      px(ctx, '#5c3a1a', X + W - 5, Y + H - 3, 2, 2);
      break;
    case 'rack':
      px(ctx, outline, X + 1, Y + 1, W - 2, H - 2);
      px(ctx, '#6b4423', X + 2, Y + 2, W - 4, H - 4);
      for (let i = X + 4; i < X + W - 3; i += 4) {
        px(ctx, '#c8c8d0', i, Y + 3, 1, H - 7); // blades
        px(ctx, '#8a6a3a', i - 1, Y + H - 5, 3, 2); // hilts
      }
      break;
    case 'tomb':
      px(ctx, outline, X + 1, Y + 1, W - 2, H - 2);
      px(ctx, '#7a7a80', X + 2, Y + 2, W - 4, H - 4);
      px(ctx, '#9a9aa2', X + 2, Y + 2, W - 4, 2);
      px(ctx, '#5a5a60', X + W / 2 - 1, Y + 4, 2, H - 8);
      px(ctx, '#5a5a60', X + W / 2 - 3, Y + 6, 6, 2);
      break;
    case 'throne':
      px(ctx, outline, X + 2, Y + 1, W - 4, H - 2);
      px(ctx, '#c9a227', X + 3, Y + 2, W - 6, H - 4);
      px(ctx, '#8b1a1a', X + 5, Y + 6, W - 10, H - 9);
      px(ctx, '#f0d060', X + 3, Y + 2, W - 6, 2);
      break;
    case 'cupboard':
      px(ctx, outline, X + 2, Y + 1, W - 4, H - 2);
      px(ctx, '#7a4e26', X + 3, Y + 2, W - 6, H - 4);
      px(ctx, '#4a2e14', X + W / 2, Y + 3, 1, H - 6);
      px(ctx, '#d0b060', X + W / 2 - 2, Y + H / 2, 1, 2);
      px(ctx, '#d0b060', X + W / 2 + 2, Y + H / 2, 1, 2);
      break;
    case 'fireplace':
      px(ctx, outline, X + 1, Y + 1, W - 2, H - 2);
      px(ctx, '#6a4a3a', X + 2, Y + 2, W - 4, H - 4);
      px(ctx, '#1a0e08', X + 4, Y + 6, W - 8, H - 8);
      px(ctx, '#e06010', X + 5, Y + H - 5, W - 10, 3);
      px(ctx, '#ffc030', X + 6, Y + H - 6, W - 12, 2);
      break;
    case 'forge':
      px(ctx, outline, X + 1, Y + 1, W - 2, H - 2);
      px(ctx, '#4a4a52', X + 2, Y + 2, W - 4, H - 4);
      px(ctx, '#2a1a10', X + 4, Y + 4, W - 8, H - 8);
      px(ctx, '#e04010', X + 5, Y + 5, W - 10, H - 10);
      px(ctx, '#ffb020', X + 6, Y + H / 2, W - 12, 2);
      px(ctx, '#ffe080', X + W / 2 - 1, Y + 6, 2, 2);
      break;
    default:
      px(ctx, '#555', X + 3, Y + 3, W - 6, H - 6);
  }
}
