// Skeleton demo: one small room and the four heroes. No game rules yet.
// The art is from Shattered Pixel Dungeon (GPLv3), see CREDITS.md.
import { mulberry32 } from './dice';

const TILE = 16;
const HERO_W = 12;
const HERO_H = 15;
// Hero sheets have one row per armour look; column 0 is the first standing frame.
// Row 6 is the class armour, where the four heroes differ the most.
const HERO_ROW = 6;

// Source positions (pixels) in environment/tiles_sewers.png, named as in SPD's DungeonTileSheet.
const FLOOR = { x: 0, y: 0 };
const FLOOR_ALT = { x: 96, y: 0 };
const WALL = { x: 0, y: 48 };
const WALL_ALT = { x: 64, y: 48 };
const DOOR = { x: 128, y: 48 };

const ROOM = [
  '###########',
  '#.........#',
  '#.........#',
  '#.........+',
  '#.........#',
  '#.........#',
  '###########',
];
const HEADER = 16;
const WIDTH = ROOM[0].length * TILE;
const HEIGHT = HEADER + ROOM.length * TILE;
const FONT = 'SpdPixel';

const asset = (path: string) => `${import.meta.env.BASE_URL}assets/${path}`;

function loadImage(path: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Could not load ${path}`));
    img.src = asset(path);
  });
}

async function loadFont(): Promise<void> {
  const font = new FontFace(FONT, `url(${asset('fonts/pixel_font.ttf')})`);
  document.fonts.add(await font.load());
}

async function start(): Promise<void> {
  const canvas = document.querySelector<HTMLCanvasElement>('#game')!;
  const ctx = canvas.getContext('2d')!;
  const [tiles, ...heroes] = await Promise.all(
    ['environment/tiles_sewers.png', ...['warrior', 'duelist', 'huntress', 'mage'].map((n) => `sprites/${n}.png`)].map(
      loadImage,
    ),
  );
  await loadFont().catch(() => undefined); // the label falls back to a system font

  function draw(): void {
    // integer zoom in real screen pixels, so every art pixel stays square and sharp
    const dpr = window.devicePixelRatio || 1;
    const zoom = Math.max(1, Math.floor(Math.min((innerWidth * dpr) / WIDTH, (innerHeight * dpr) / HEIGHT)));
    canvas.width = WIDTH * zoom;
    canvas.height = HEIGHT * zoom;
    canvas.style.width = `${canvas.width / dpr}px`;
    canvas.style.height = `${canvas.height / dpr}px`;
    ctx.setTransform(zoom, 0, 0, zoom, 0, 0);
    ctx.imageSmoothingEnabled = false;

    const rng = mulberry32(7); // fixed seed: the same floor after every resize
    ROOM.forEach((line, row) => {
      [...line].forEach((cell, col) => {
        const plain = rng() < 0.75;
        const src = cell === '#' ? (plain ? WALL : WALL_ALT) : cell === '+' ? DOOR : plain ? FLOOR : FLOOR_ALT;
        ctx.drawImage(tiles, src.x, src.y, TILE, TILE, col * TILE, HEADER + row * TILE, TILE, TILE);
      });
    });

    heroes.forEach((hero, i) => {
      const x = (2 + i * 2) * TILE + (TILE - HERO_W) / 2;
      const y = HEADER + 3 * TILE;
      ctx.drawImage(hero, 0, HERO_ROW * HERO_H, HERO_W, HERO_H, x, y, HERO_W, HERO_H);
    });

    ctx.fillStyle = '#ffff44';
    ctx.font = `8px ${FONT}, monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('AdventurerQuest - skeleton', WIDTH / 2, HEADER / 2);
  }

  addEventListener('resize', draw);
  draw();
}

start().catch((error: unknown) => {
  document.body.textContent = error instanceof Error ? error.message : String(error);
});
