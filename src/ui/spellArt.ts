// Small pictures for the 12 spell cards (12x12 pixels, drawn big). Our own simple drawings.
import type { SpellGroup, SpellId } from '../engine/data';

// Legend: . clear, o outline, r/R red, y/Y yellow, b/B blue, w white, g/G green, k/K brown, p pink, s skin, c cyan
const PAL: Record<string, string> = {
  o: '#1a1208', r: '#e8401c', R: '#a02010', y: '#ffd640', Y: '#e89a20', b: '#4a8ae8', B: '#2a4aa0', w: '#f4f4f4',
  g: '#58b85a', G: '#2e7a34', k: '#9a6a3a', K: '#5e3e1e', p: '#f08ab0', s: '#f0c8a0', c: '#9ae8f8', a: '#9a9aa8', A: '#5a5a68',
};

const ART: Record<SpellId, string[]> = {
  spark: [
    '.....o......',
    '....oyo.....',
    '...oyYyo....',
    '..oyYrYyo...',
    '.oyYrrrYyo..',
    '..oyYrYyo...',
    '...oyYyo....',
    '....oyo.....',
    '.....o......',
    '............',
    '............',
    '............',
  ],
  braveheart: [
    '............',
    '..oo...oo...',
    '.orro.orro..',
    'orrrrorrrro.',
    'orrrrrrrrro.',
    'orrrrrrrrro.',
    '.orrrrrrro..',
    '..orrrrro...',
    '...orrro....',
    '....oro.....',
    '.....o......',
    '............',
  ],
  fireburst: [
    '....o..o....',
    '...oyooyo...',
    '..oyYyyYyo..',
    '.oyYrrrrYyo.',
    'oyYrRRRRrYyo',
    'oyrRRwwRRryo',
    'oyrRRwwRRryo',
    'oyYrRRRRrYyo',
    '.oyYrrrrYyo.',
    '..oyYyyYyo..',
    '...oyyyyo...',
    '....oooo....',
  ],
  tailwind: [
    '............',
    '.ooooooo....',
    'owwwwwwwo...',
    '.ooooooowo..',
    '.......owo..',
    '.ooooooo....',
    'occcccccco..',
    '.oooooooco..',
    '.oooooo.oco.',
    'owwwwwwo.o..',
    '.oooooo.....',
    '............',
  ],
  gust: [
    '...oooooo...',
    '..owwwwwwo..',
    '.owoooooowo.',
    'owo.oooo.owo',
    'owo.owwo.owo',
    'owo..owo.owo',
    '.owo.owo.wo.',
    '..owoowo.o..',
    '...owwo.....',
    '....oo......',
    '............',
    '............',
  ],
  skyfriend: [
    '...oooooo...',
    '..owwwwwwo..',
    '.owwwwwwwwo.',
    '.owobwwbowo.',
    '.owwwwwwwwo.',
    '.owwwoowwwo.',
    '.owwwwwwwwo.',
    '.owwwwwwwwo.',
    '.owowwowwo..',
    '.oo.oo.oo...',
    '............',
    '............',
  ],
  coolspring: [
    '.....oo.....',
    '....obbo....',
    '...obcbbo...',
    '..obcbbbbo..',
    '..obbbbbbo..',
    '.obbbbbbbbo.',
    '.obbbbbbBbo.',
    '.obbbbbbBbo.',
    '..obbbbBbo..',
    '...obbBbo...',
    '....oooo....',
    '............',
  ],
  slumber: [
    '......ooooo.',
    '......owwwo.',
    '.......owo..',
    '......owo...',
    '...oooowwwo.',
    '...owwooooo.',
    '....owo.....',
    '...owo......',
    'oooowwo.....',
    'owwwo.......',
    '.owo........',
    'owwwo.......',
  ],
  fogcloak: [
    '............',
    '..oooo..oo..',
    '.owwwwooaao.',
    'owwaawwwwwo.',
    'oaaaaaaaaaao',
    '.oooooooooo.',
    '..ooooooo...',
    '.owwwwwwwo..',
    'owaaawwaaawo',
    '.ooooooooo..',
    '............',
    '............',
  ],
  mend: [
    '....oooo....',
    '....oggo....',
    '....oggo....',
    'oooooggooooo',
    'oggggggggggo',
    'oggggggggggo',
    'oooooggooooo',
    '....oggo....',
    '....oggo....',
    '....oGGo....',
    '....oooo....',
    '............',
  ],
  stonehide: [
    '..oooooooo..',
    '.oaaaaaaaao.',
    'oaAaaaaaaAao',
    'oaaaaAaaaaao',
    'oaaaaaaaaaao',
    'oaAaaaaaAaao',
    '.oaaaaaaaao.',
    '.oaaaAaaaao.',
    '..oaaaaaao..',
    '...oaaaao...',
    '....oaao....',
    '.....oo.....',
  ],
  rockwalk: [
    'oooooooooooo',
    'okKkoKkkoKko',
    'oooooooooooo',
    'oKkko..oKkko',
    'ooooo..ooooo',
    'okKo....oKko',
    'oooo.oo.oooo',
    'oKko.ss.oKko',
    'oooo.ss.oooo',
    'okKo.oo.oKko',
    'oooooooooooo',
    'oKkkoKkkoKko',
  ],
};

export const GROUP_COLOURS: Record<SpellGroup, string> = { fire: '#c84a1c', air: '#7ab0d8', water: '#3a6ac8', earth: '#5a9a3a' };

/** The spell's picture as a canvas (12x12; show it at 4x with image-rendering: pixelated). */
export function spellPicture(id: SpellId): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 12;
  c.height = 12;
  const ctx = c.getContext('2d')!;
  ART[id].forEach((row, y) => [...row].forEach((ch, x) => {
    if (!PAL[ch]) return;
    ctx.fillStyle = PAL[ch];
    ctx.fillRect(x, y, 1, 1);
  }));
  return c;
}

export const SPELL_ART = ART;
