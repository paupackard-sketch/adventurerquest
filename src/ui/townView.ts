// Walking around town: the leader goes where you tap (or with the arrow keys), and the party follows in a line.
import type { Campaign } from '../engine/campaign';
import type { Pos } from '../engine/game';
import { doorAt, DOORS, route, spotsIn, walkable, ZONES, type Deed, type Spot, type ZoneId } from '../town';
import { drawActor, paintMap, paintMoving, TILE } from './stage';
import { monsterSprite } from './monsterArt';
import { storySprite } from './storyArt';

const STEP = 0.16; // seconds a square
const KEYS: Record<string, [number, number]> = {
  ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0],
};

const figure = (who: string) => storySprite(who) ?? monsterSprite(who);

export interface TownArt { tiles: CanvasImageSource; items: CanvasImageSource; hero: (who: Spot['hero'] | number) => HTMLCanvasElement }
export interface TownSetup {
  canvas: HTMLCanvasElement;
  bar: HTMLElement; // the strip with the hint and buttons
  campaign: () => Campaign | null;
  art: () => TownArt;
  busy: () => boolean; // a window is open: nobody walks
  does: (deed: Deed, spot?: Spot) => void;
}

export function makeTown(o: TownSetup) {
  let on = false;
  let zone: ZoneId = 'village';
  let trail: Pos[] = []; // where the leader is, then every square before that
  let old: Pos[] = []; // the same, one step ago
  let left = false;
  let path: Pos[] = [];
  let then: Spot | null = null; // who to turn to at the end of the walk
  let since = 1; // how far into the step (1: standing still)
  let last = 0;
  let talk: Spot | null = null;
  let map: { zone: ZoneId; pic: HTMLCanvasElement } | null = null;
  let camera = { x: 0, y: 0, zoom: 1 };
  const held: string[] = [];

  const party = (): (HTMLCanvasElement | null)[] => {
    const c = o.campaign()!;
    return [...c.kits.map((_, i) => o.art().hero(i)), ...(c.helpers ?? []).filter((h) => h.paid).map((h) => storySprite(h.id))];
  };
  const place = (z: ZoneId, at: Pos) => {
    zone = z;
    trail = [at];
    old = [at];
    path = [];
    then = talk = null;
    since = 1;
  };
  const spots = () => spotsIn(zone, o.campaign()!);
  const near = (): Spot | undefined => spots().find((s) => s.from.some((p) => p.x === trail[0].x && p.y === trail[0].y));

  const use = (s: Spot) => {
    path = [];
    if (s.does) o.does(s.does, s);
    else talk = s;
    bar();
  };

  const step = (to: Pos) => {
    if (!walkable(zone, spots(), to)) { path = []; return; }
    talk = null;
    if (to.x !== trail[0].x) left = to.x < trail[0].x;
    old = trail.slice();
    trail = [to, ...trail].slice(0, 12);
    since = 0;
  };

  /** At the end of each step: through a door, on along the path, or on with the key that is held down. */
  const next = () => {
    const door = doorAt(zone, trail[0]);
    if (door) {
      if (door.to) place(door.to, door.at);
      else { place(zone, door.at); o.does('quests'); }
      bar();
      return;
    }
    if (o.busy()) { held.length = 0; path = []; return; }
    if (held.length) {
      const [dx, dy] = KEYS[held[held.length - 1]];
      path = [];
      then = null;
      step({ x: trail[0].x + dx, y: trail[0].y + dy });
    } else if (path.length) step(path.shift()!);
    else if (then) { const s = then; then = null; use(s); }
  };

  let shown = '';
  const bar = () => {
    if (!on) return;
    const s = near();
    const label = ZONES[zone].label ?? 'Millbrook';
    const key = [zone, talk?.name, s?.name, s?.hint, talk?.says].join('|');
    if (key === shown) return;
    shown = key;
    o.bar.replaceChildren();
    const text = document.createElement('div');
    text.className = 'townText';
    const b = document.createElement('b');
    b.textContent = talk ? talk.name : label;
    text.append(b, document.createTextNode(talk ? `: ${talk.says}` : s ? `. ${s.hint ?? `Talk to ${s.name}?`}` : '. Tap where you want to go, or use the arrow keys.'));
    o.bar.append(text);
    const button = (t: string, f: () => void, cls = '') => {
      const e = document.createElement('button');
      e.textContent = t;
      e.className = cls;
      e.onclick = f;
      o.bar.append(e);
    };
    if (s && !talk) button(s.does ? 'Go ahead' : s.who ? 'Talk' : 'Look', () => use(s), 'main');
    button('Quest list', () => o.does('quests'));
  };

  const draw = (t: number) => {
    const { canvas } = o;
    const wrap = canvas.parentElement!;
    const dpr = devicePixelRatio || 1;
    const art = o.art();
    if (map?.zone !== zone) map = { zone, pic: paintMap(ZONES[zone].map, art.tiles, art.items, zone === 'village') };
    const W = map.pic.width, H = map.pic.height;
    const w = Math.max(1, Math.round(wrap.clientWidth * dpr)), h = Math.max(1, Math.round(wrap.clientHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    canvas.style.width = `${w / dpr}px`;
    canvas.style.height = `${h / dpr}px`;
    const free = Math.max(h / 2, h - (o.bar.offsetHeight + 14) * dpr); // the part above the bar, which must not hide a door
    // as large as fits, but never so small that a square is hard to tap: then the view follows the leader
    const zoom = Math.max(Math.ceil(2 * dpr), Math.min(Math.round(Math.min(w / W, free / H)), Math.ceil(5 * dpr)));
    const k = Math.min(1, since);
    const at = (i: number): Pos => {
      const a = old[Math.min(i, old.length - 1)], b = trail[Math.min(i, trail.length - 1)];
      return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
    };
    const lead = at(0);
    const hold = (c: number, size: number, view: number) => (size <= view ? Math.round((size - view) / 2) : Math.round(Math.max(0, Math.min(size - view, c - view / 2))));
    camera = { x: hold(lead.x * TILE + 8, W, w / zoom), y: hold(lead.y * TILE + 8, H, free / zoom), zoom };
    canvas.dataset.town = `${zone} ${trail[0].x} ${trail[0].y} ${camera.x} ${camera.y} ${zoom / dpr}`; // for playtest bots: where the leader and the view are
    const ctx = canvas.getContext('2d')!;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = zone === 'village' ? '#24451f' : '#0d0b09';
    ctx.fillRect(0, 0, w, h);
    ctx.setTransform(zoom, 0, 0, zoom, -camera.x * zoom, -camera.y * zoom);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(map.pic, 0, 0);
    paintMoving(ctx, ZONES[zone].map, t);
    const figures: { y: number; go: () => void }[] = [];
    const s = near();
    for (const p of spots()) {
      const pic = p.hero ? art.hero(p.hero) : p.who ? figure(p.who) : null;
      const mark = !talk && s === p ? '!' : undefined;
      if (pic) figures.push({ y: p.y, go: () => drawActor(ctx, pic, { who: '', path: [[p.x, p.y]], say: mark, sayAt: t - 0.1 }, t) });
    }
    if (talk) { const p = talk; if (p.who) figures.push({ y: 99, go: () => drawActor(ctx, figure(p.who!)!, { who: '', path: [[p.x, p.y]], say: '...', sayAt: t - 0.1 }, t) }); }
    party().forEach((pic, i) => {
      if (!pic) return;
      const p = at(i), n = trail[Math.min(i, trail.length - 1)], b = old[Math.min(i, old.length - 1)];
      const back = i === 0 ? left : n.x === b.x ? left : n.x < b.x;
      const hop = k < 1 && (n.x !== b.x || n.y !== b.y) ? (Math.floor(t * 10 + i) % 2) / TILE : 0;
      // the last bit of path only says which way the figure faces
      figures.push({ y: p.y - i * 0.01, go: () => drawActor(ctx, pic, { who: '', path: [[p.x + (back ? 0.001 : -0.001), p.y - hop], [p.x, p.y - hop]], at: -9 }, t) });
    });
    figures.sort((a, b) => a.y - b.y).forEach((f) => f.go());
    ctx.font = '8px SpdPixel, monospace';
    ctx.textAlign = 'center';
    for (const d of DOORS) if (d.zone === zone && d.sign) {
      const x = d.to ? d.x * TILE + 8 : (d.x + 1) * TILE, y = d.to ? (d.y - 1) * TILE + 9 : TILE * 1.6;
      const wide = d.sign.length * 5 + 6;
      ctx.fillStyle = '#3a220e';
      ctx.fillRect(x - wide / 2, y - 7, wide, 10);
      ctx.fillStyle = '#ffe066';
      ctx.fillText(d.sign, x, y);
    }
    ctx.textAlign = 'left';
  };

  const frame = (ms: number) => {
    if (!on) return;
    const dt = Math.min(0.1, (ms - last) / 1000);
    last = ms;
    if (since < 1) since += dt / STEP;
    if (since >= 1) {
      next();
      bar();
    }
    if (on) draw(ms / 1000);
    requestAnimationFrame(frame);
  };

  const tapped = (e: MouseEvent) => {
    if (!on || o.busy()) return;
    const r = o.canvas.getBoundingClientRect(), dpr = devicePixelRatio || 1;
    const p = {
      x: Math.floor((((e.clientX - r.left) * dpr) / camera.zoom + camera.x) / TILE),
      y: Math.floor((((e.clientY - r.top) * dpr) / camera.zoom + camera.y) / TILE),
    };
    talk = null;
    const all = spots();
    const s = all.find((q) => q.x === p.x && q.y === p.y);
    const door = DOORS.find((d) => d.zone === zone && d.x === p.x && Math.abs(d.y - p.y) <= (d.sign && d.to ? 1 : 0)); // the sign counts too
    const way = route(zone, all, trail[0], s ? s.from : [door ?? p]);
    if (!way) return;
    path = way;
    then = s ?? null;
  };
  o.canvas.addEventListener('click', tapped);
  addEventListener('keydown', (e) => {
    if (!on || o.busy() || e.ctrlKey || e.metaKey || e.altKey) return;
    if (KEYS[e.key]) {
      e.preventDefault();
      if (!held.includes(e.key)) held.push(e.key);
    } else if ((e.key === 'Enter' || e.key === ' ') && !e.repeat && !(e.target instanceof HTMLButtonElement)) {
      e.preventDefault();
      const s = near();
      if (talk) talk = null;
      else if (s) use(s);
      bar();
    }
  });
  addEventListener('keyup', (e) => { const i = held.indexOf(e.key); if (i >= 0) held.splice(i, 1); });
  addEventListener('blur', () => { held.length = 0; });

  return {
    isOn: () => on,
    start(): void {
      if (on) return;
      on = true;
      shown = '';
      if (!trail.length) place('village', ZONES.village.start);
      o.bar.style.display = '';
      bar();
      last = performance.now();
      requestAnimationFrame(frame);
    },
    stop(): void {
      on = false;
      held.length = 0;
      trail = []; // the next visit starts at the well again
      o.bar.style.display = 'none';
    },
  };
}
