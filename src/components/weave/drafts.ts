/**
 * Weaving drafts. A draft decides, for every crossing, which thread is on top and what colour
 * each thread is. Each public repo has a cloth that says something true about it.
 */
export const DYE = {
  undyed: '#ECEAF0',
  ink: '#1B1830',
  indigo: '#2C3E9E',
  sky: '#8FA3E8',
  madder: '#D3304F',
  rose: '#F2A3B0',
  teal: '#0E8577',
  mint: '#94D3C6',
  marigold: '#F0A31C',
  straw: '#FBDD94',
} as const;
export type Dye = keyof typeof DYE;

export type Crossing = {
  /** True when the weft (horizontal) thread passes over the warp. */
  over: boolean;
  /** null: the thread is missing here. */
  warp: Dye | null;
  weft: Dye | null;
};
export type Draft = {
  note: string;
  cell: (x: number, y: number, cols: number, rows: number) => Crossing;
};

const mod = (value: number, by: number) => ((value % by) + by) % by;
const plain = (x: number, y: number) => mod(x + y, 2) === 0;
const twill = (x: number, y: number) => mod(x + y, 4) < 2;
const herringbone = (x: number, y: number) => {
  const m = mod(x, 16);
  return mod((m < 8 ? m : 15 - m) + y, 4) < 2;
};
/** Mostly weft on top, so a picture can be woven in weft colour. */
const tapestry = (x: number, y: number) => mod(x * 2 + y, 5) !== 0;
/** Stable pseudo-random number in 0..1 for a thread or cell. */
export const noise = (a: number, b = 0) => {
  const value = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return value - Math.floor(value);
};

const both = (color: Dye, over: boolean, other: Dye = color): Crossing => ({ over, warp: other, weft: color });

const drafts: Record<string, Draft> = {
  wonderkit: {
    note: 'Herringbone in four colours, one for each agent in the runtime.',
    cell: (x, y) => both((['madder', 'marigold', 'teal', 'indigo'] as const)[mod(Math.floor(y / 6), 4)], herringbone(x, y), 'undyed'),
  },
  vigil: {
    note: 'Houndstooth. Every tooth faces outward.',
    cell: (x, y) => ({ over: twill(x, y), warp: mod(x, 8) < 4 ? 'ink' : 'marigold', weft: mod(y, 8) < 4 ? 'ink' : 'marigold' }),
  },
  'ny-municipal-monitor': {
    note: 'Sixty windows, one per county site. Three have changed since the last run.',
    cell: (x, y, cols, rows) => {
      const w = cols / 6;
      const h = rows / 10;
      const cx = Math.floor(x / w);
      const cy = Math.floor(y / h);
      const line = x - cx * w < 1.5 || y - cy * h < 1.5;
      const changed = ['1,2', '4,5', '2,8'].includes(`${cx},${cy}`);
      return line ? both('undyed', tapestry(x, y)) : both(changed ? 'marigold' : 'teal', tapestry(x, y), changed ? 'marigold' : 'teal');
    },
  },
  'maps-lead-engine': {
    note: 'A street-grid plaid, for a scraper that works through a map block by block.',
    cell: (x, y) => {
      const sett = (i: number): Dye => {
        const m = mod(i, 22);
        return m < 9 ? 'mint' : m < 11 ? 'undyed' : m < 17 ? 'teal' : m < 18 ? 'marigold' : 'teal';
      };
      return { over: twill(x, y), warp: sett(x), weft: sett(y + 6) };
    },
  },
  mynecraft: {
    note: 'A tapestry landscape in blocks, generated the way the game does it.',
    cell: (x, y, _cols, rows) => {
      const bx = Math.floor(x / 4);
      const by = Math.floor(y / 4);
      const ground = Math.round(rows / 4 * 0.52 + Math.sin(bx * 0.75) * 2 + Math.sin(bx * 1.9) * 1.1);
      const color: Dye = by < ground
        ? (by === 2 && bx > 4 && bx < 8 ? 'undyed' : 'sky')
        : by === ground ? 'mint' : by < ground + 3 ? 'teal' : noise(bx, by) > 0.86 ? 'marigold' : 'indigo';
      return both(color, tapestry(x, y));
    },
  },
  'legal-intelligence': {
    note: 'Pinstripe suiting. The second stripe checks the first.',
    cell: (x, y) => {
      const m = mod(x, 12);
      return { over: mod(x + y, 4) === 0, warp: m === 3 ? 'undyed' : m === 5 ? 'madder' : 'ink', weft: 'ink' };
    },
  },
  'transcription-analyzer': {
    note: 'A voice, woven as a waveform.',
    cell: (x, y, _cols, rows) => {
      const bar = Math.floor(x / 3);
      const level = (0.12 + 0.88 * Math.abs(Math.sin(bar * 0.55) * Math.sin(bar * 0.23 + 0.9))) * rows * 0.4;
      const inside = mod(x, 3) < 2 && Math.abs(y - rows / 2) < level;
      return both(inside ? 'madder' : 'undyed', tapestry(x, y), inside ? 'madder' : 'undyed');
    },
  },
  'anomaly-detection': {
    note: 'Plain cloth with one thread out of place. Finding it is the job.',
    cell: (x, y, cols, rows) => {
      const odd = y === Math.round(rows * 0.62) && x > cols * 0.3 && x < cols * 0.78;
      return odd ? both('madder', mod(x, 7) !== 0, 'sky') : both('indigo', plain(x, y), 'sky');
    },
  },
  'gpt-2-generator': {
    note: 'Still on the loom. Each row depends on the ones above it.',
    cell: (x, y, cols, rows) => {
      const written = y < rows * 0.66 || (y < rows * 0.66 + 1 && x < cols * 0.45);
      const word = noise(Math.floor((x + y * 3) / 5), Math.floor(y / 2));
      return { over: written && (word > 0.42 ? tapestry(x, y) : plain(x, y)), warp: 'rose', weft: written ? (word > 0.42 ? 'madder' : 'rose') : null };
    },
  },
  'witty-404': {
    note: 'The hole is the product.',
    cell: (x, y, cols, rows) => {
      const dx = (x - cols * 0.54) / (cols * 0.27);
      const dy = (y - rows * 0.47) / (rows * 0.2);
      const distance = dx * dx + dy * dy;
      const warpGone = distance < 0.55 + noise(x) * 0.6;
      const weftGone = distance < 0.55 + noise(y, 3) * 0.6;
      return { over: weftGone ? false : warpGone || twill(x, y), warp: warpGone ? null : 'marigold', weft: weftGone ? null : 'straw' };
    },
  },
  // Services
  'forward-deployed-engineer': {
    note: '',
    cell: (x, y) => ({ over: twill(x, y), warp: mod(x, 12) < 6 ? 'indigo' : 'undyed', weft: mod(y, 12) < 6 ? 'madder' : 'undyed' }),
  },
  'applied-ai-consulting': { note: '', cell: (x, y) => both('madder', herringbone(x, y), 'rose') },
  'ai-agent-development': {
    note: '',
    cell: (x, y) => both(mod(y, 12) < 8 ? 'madder' : 'marigold', mod(Math.abs(mod(x, 16) - 8) + Math.abs(mod(y, 16) - 8), 4) < 2, 'undyed'),
  },
  'n8n-automation-consultant': { note: '', cell: (x, y) => both('teal', mod(Math.floor(x / 2) + Math.floor(y / 2), 2) === 0, 'mint') },
  'full-stack-software-development': {
    note: '',
    cell: (x, y) => both((['indigo', 'sky', 'indigo', 'undyed'] as const)[mod(Math.floor(y / 4), 4)], twill(x, -y), 'indigo'),
  },
  // The finished edge along the top of the footer: every dye, in stripes of uneven width.
  'footer-selvedge': {
    note: '',
    cell: (x, y) => both((['marigold', 'madder', 'sky', 'teal', 'undyed', 'madder', 'mint', 'marigold'] as const)[Math.floor(noise(Math.floor(x / 5)) * 8)], !plain(x, y), 'ink'),
  },
};

const fallback: Draft = { note: '', cell: (x, y) => both('indigo', twill(x, y), 'sky') };
export const draftFor = (slug: string): Draft => drafts[slug] ?? fallback;
