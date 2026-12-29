// Shows a scene in a window: the pixel stage on top, the story typing itself out below it.
import { PLACES, STAGE_H, STAGE_W, type Shot } from '../scenes';
import { drawActor, drawFx, paintMap, paintMoving, poseAt, TILE } from './stage';
import { storySprite } from './storyArt';
import { monsterSprite } from './monsterArt';

const LETTERS_A_SECOND = 45;
const FADE = 0.4;

export interface SceneArt { tiles: CanvasImageSource; items: CanvasImageSource; party: HTMLCanvasElement[] }

/** Everything in a shot that moves, `t` seconds in. */
export function drawShot(ctx: CanvasRenderingContext2D, shot: Shot, t: number, pic: (who: string) => HTMLCanvasElement | null): void {
  paintMoving(ctx, [...PLACES[shot.place]], t);
  for (const a of [...shot.actors].sort((a, b) => poseAt(a, t).y - poseAt(b, t).y)) {
    const img = pic(a.who);
    if (img) drawActor(ctx, img, a, t);
  }
  for (const f of shot.fx ?? []) drawFx(ctx, f, t, STAGE_W * TILE, STAGE_H * TILE);
}

/** Adds the stage and the text to `box`. A tap (or a key, see `finish`) shows everything at once. */
export function mountScene(box: HTMLElement, shots: Shot[], text: string, art: SceneArt): { finish: () => boolean } {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canvas = document.createElement('canvas');
  canvas.className = 'stage';
  canvas.title = 'Tap to show the whole text';
  const p = document.createElement('p');
  p.className = 'story';
  const shown = document.createElement('span');
  const rest = document.createElement('span'); // keeps its room, so the buttons never move
  rest.className = 'unread';
  p.append(shown, rest);
  box.append(canvas, p);

  const w = STAGE_W * TILE, h = STAGE_H * TILE;
  const dpr = devicePixelRatio || 1;
  const room = Math.min(p.clientWidth || w, (innerHeight * 0.42 * w) / h); // leaves space for the text and buttons
  const zoom = Math.max(1, Math.floor((room * dpr) / w));
  canvas.width = w * zoom;
  canvas.height = h * zoom;
  canvas.style.width = `${canvas.width / dpr}px`;
  const ctx = canvas.getContext('2d')!;

  const maps = shots.map((s) => paintMap([...PLACES[s.place]], art.tiles, art.items));
  const pic = (who: string) => (/^h\d$/.test(who) ? art.party[+who[1]] : storySprite(who) ?? monsterSprite(who));
  let letters = calm ? text.length : 0;
  let start = -1;

  const draw = (now: number) => {
    let t = now, i = 0;
    while (i < shots.length - 1 && t >= (shots[i].secs ?? 4)) { t -= shots[i].secs ?? 4; i++; }
    const shot = shots[i];
    ctx.setTransform(zoom, 0, 0, zoom, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(maps[i], 0, 0);
    drawShot(ctx, shot, t, pic);
    const end = i < shots.length - 1 ? (shot.secs ?? 4) - t : Infinity;
    const veil = Math.max(1 - t / FADE, 1 - end / FADE);
    if (veil > 0) {
      ctx.fillStyle = `rgba(0,0,0,${veil})`;
      ctx.fillRect(0, 0, w, h);
    }
  };
  const write = () => {
    shown.textContent = text.slice(0, letters);
    rest.textContent = text.slice(letters);
  };
  const frame = (ms: number) => {
    if (!canvas.isConnected || !canvas.getClientRects().length) return; // the window was closed
    if (start < 0) start = ms;
    const t = (ms - start) / 1000;
    draw(t);
    if (letters < text.length) {
      letters = Math.min(text.length, Math.max(letters, Math.floor(t * LETTERS_A_SECOND)));
      write();
    }
    requestAnimationFrame(frame);
  };
  write();
  if (calm) draw(1000);
  else {
    draw(0);
    requestAnimationFrame(frame);
  }
  /** Shows all the text; false when it was all there already. */
  const finish = () => {
    if (letters >= text.length) return false;
    letters = text.length;
    write();
    return true;
  };
  canvas.onclick = p.onclick = () => void finish();
  return { finish };
}
