const COLS = 35;
const ROWS = 19;
const TOTAL = COLS * ROWS;

// Face color codes: 0 = OFF recessed back, 1 = ON ink, 2 = ON cobalt accent, 3 = ON live emerald
type FaceCode = 0 | 1 | 2 | 3;
type WipeMode = 'radial' | 'diagonal' | 'train' | 'iris' | 'rain' | 'direct';

// Crisp 5x7 pixel font for live custom typing, dynamic stats & real-time clock
const FONT_5X7: Record<string, string[]> = {
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
  C: ['01111', '10000', '10000', '10000', '10000', '10000', '01111'],
  D: ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  F: ['11111', '10000', '10000', '11110', '10000', '10000', '10000'],
  G: ['01111', '10000', '10000', '10111', '10001', '10001', '01110'],
  H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  I: ['01110', '00100', '00100', '00100', '00100', '00100', '01110'],
  J: ['00111', '00010', '00010', '00010', '10010', '10010', '01100'],
  K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001'],
  L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
  N: ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
  Q: ['01110', '10001', '10001', '10001', '10101', '10010', '01101'],
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
  V: ['10001', '10001', '10001', '10001', '01010', '01010', '00100'],
  W: ['10001', '10001', '10001', '10101', '10101', '11011', '10001'],
  X: ['10001', '10001', '01010', '00100', '01010', '10001', '10001'],
  Y: ['10001', '10001', '01010', '00100', '00100', '00100', '00100'],
  Z: ['11111', '00001', '00010', '00100', '01000', '10000', '11111'],
  a: ['00000', '00000', '01110', '00001', '01111', '10001', '01111'],
  b: ['10000', '10000', '11110', '10001', '10001', '10001', '11110'],
  c: ['00000', '00000', '01111', '10000', '10000', '10000', '01111'],
  d: ['00001', '00001', '01111', '10001', '10001', '10001', '01111'],
  e: ['00000', '00000', '01110', '10001', '11111', '10000', '01111'],
  f: ['00110', '01001', '01000', '11110', '01000', '01000', '01000'],
  g: ['00000', '01111', '10001', '10001', '01111', '00001', '01110'],
  h: ['10000', '10000', '11110', '10001', '10001', '10001', '10001'],
  i: ['010', '000', '110', '010', '010', '010', '111'],
  j: ['00010', '00000', '00110', '00010', '00010', '10010', '01100'],
  k: ['10000', '10000', '10010', '10100', '11000', '10100', '10010'],
  l: ['110', '010', '010', '010', '010', '010', '111'],
  m: ['00000', '00000', '11010', '10101', '10101', '10101', '10001'],
  n: ['00000', '00000', '11110', '10001', '10001', '10001', '10001'],
  o: ['00000', '00000', '01110', '10001', '10001', '10001', '01110'],
  p: ['00000', '11110', '10001', '10001', '11110', '10000', '10000'],
  q: ['00000', '01111', '10001', '10001', '01111', '00001', '00001'],
  r: ['00000', '00000', '10110', '11001', '10000', '10000', '10000'],
  s: ['00000', '00000', '01111', '10000', '01110', '00001', '11110'],
  t: ['01000', '01000', '11110', '01000', '01000', '01001', '00110'],
  u: ['00000', '00000', '10001', '10001', '10001', '10011', '01101'],
  v: ['00000', '00000', '10001', '10001', '10001', '01010', '00100'],
  w: ['00000', '00000', '10001', '10101', '10101', '10101', '01010'],
  x: ['00000', '00000', '10001', '01010', '00100', '01010', '10001'],
  y: ['00000', '10001', '10001', '10001', '01111', '00001', '01110'],
  z: ['00000', '00000', '11111', '00010', '00100', '01000', '11111'],
  '0': ['01110', '10001', '10011', '10101', '11001', '10001', '01110'],
  '1': ['010', '110', '010', '010', '010', '010', '111'],
  '2': ['01110', '10001', '00001', '00110', '01000', '10000', '11111'],
  '3': ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
  '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  '6': ['01110', '10000', '11110', '10001', '10001', '10001', '01110'],
  '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  '9': ['01110', '10001', '10001', '01111', '00001', '00001', '01110'],
  '<': ['00010', '00100', '01000', '10000', '01000', '00100', '00010'],
  '>': ['01000', '00100', '00010', '00001', '00010', '00100', '01000'],
  '/': ['00001', '00010', '00010', '00100', '01000', '01000', '10000'],
  ':': ['00', '00', '10', '00', '10', '00', '00'],
  '.': ['00', '00', '00', '00', '00', '00', '10'],
  '!': ['10', '10', '10', '10', '10', '00', '10'],
  '?': ['01110', '10001', '00001', '00110', '00100', '00000', '00100'],
  '+': ['00000', '00100', '00100', '11111', '00100', '00100', '00000'],
  '-': ['00000', '00000', '00000', '11111', '00000', '00000', '00000'],
  '_': ['00000', '00000', '00000', '00000', '00000', '00000', '11111'],
  '#': ['01010', '11111', '01010', '01010', '11111', '01010', '00000'],
  '♥': ['01010', '11111', '11111', '11111', '01110', '00100', '00000'],
  ' ': ['000', '000', '000', '000', '000', '000', '000'],
};

function makeEmptyGrid(): Uint8Array {
  return new Uint8Array(TOTAL);
}

function setCell(grid: Uint8Array, col: number, row: number, val: FaceCode) {
  if (col < 0 || col >= COLS || row < 0 || row >= ROWS) return;
  grid[row * COLS + col] = val;
}

// Offscreen rasterizer cache for arbitrary CJK / Unicode characters (15px crisp dot-matrix)
const CJK_RE = /[^\x00-\x7F]/;
const rasterCache = new Map<string, string[]>();
let scratchCanvas: HTMLCanvasElement | null = null;
let scratchCtx: CanvasRenderingContext2D | null = null;

function rasterizeGlyph(ch: string): string[] {
  const cached = rasterCache.get(ch);
  if (cached) return cached;
  if (ch === ' ') {
    const sp = Array.from({ length: 15 }, () => '0000');
    rasterCache.set(ch, sp);
    return sp;
  }
  if (!scratchCanvas) {
    scratchCanvas = document.createElement('canvas');
    scratchCanvas.width = 24;
    scratchCanvas.height = 19;
    scratchCtx = scratchCanvas.getContext('2d', { willReadFrequently: true });
  }
  const sctx = scratchCtx;
  if (!sctx || !scratchCanvas) return Array.from({ length: 17 }, () => '0000');

  const isWide = CJK_RE.test(ch);
  const wBox = scratchCanvas.width;
  const hBox = scratchCanvas.height;
  sctx.clearRect(0, 0, wBox, hBox);
  sctx.fillStyle = '#000';
  sctx.textAlign = 'center';
  sctx.textBaseline = 'middle';
  sctx.font = isWide
    ? '400 16px "Microsoft YaHei UI", "PingFang SC", "Hiragino Sans GB", "Noto Sans SC", sans-serif'
    : '600 13px "JetBrains Mono", "Inter", system-ui, sans-serif';
  sctx.fillText(ch, wBox / 2, hBox / 2 + 0.5);

  const img = sctx.getImageData(0, 0, wBox, hBox).data;
  const threshold = isWide ? 112 : 114;
  let minX = wBox;
  let maxX = -1;
  const rows: number[][] = [];
  for (let y = 1; y <= 17; y++) {
    const row: number[] = [];
    for (let x = 0; x < wBox; x++) {
      const a = img[(y * wBox + x) * 4 + 3];
      const on = a >= threshold ? 1 : 0;
      row.push(on);
      if (on) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
      }
    }
    rows.push(row);
  }
  if (maxX < minX) {
    const blank = Array.from({ length: 17 }, () => '0000');
    rasterCache.set(ch, blank);
    return blank;
  }
  const bmp = rows.map((row) => row.slice(minX, maxX + 1).join(''));
  if (rasterCache.size > 240) rasterCache.clear();
  rasterCache.set(ch, bmp);
  return bmp;
}

function drawRasterText(
  grid: Uint8Array,
  text: string,
  rowOffset: number,
  colorFn: (charIdx: number, ch: string) => FaceCode,
  scrollCol = 0,
): number {
  const glyphs = Array.from(text).map((ch) => ({
    ch,
    bmp: ch === '♥' ? FONT_5X7['♥'] : rasterizeGlyph(ch),
    wide: CJK_RE.test(ch) && ch !== '♥',
  }));
  let totalWidth = 0;
  glyphs.forEach((g, idx) => {
    const gap = idx > 0 ? (g.wide || glyphs[idx - 1].wide ? 2 : 1) : 0;
    totalWidth += g.bmp[0].length + gap;
  });

  const drawPass = (startX: number) => {
    let cursor = startX;
    glyphs.forEach((g, idx) => {
      if (idx > 0) cursor += g.wide || glyphs[idx - 1].wide ? 2 : 1;
      const w = g.bmp[0].length;
      const colVal = colorFn(idx, g.ch);
      const yStart = g.bmp.length < 17 ? rowOffset + Math.floor((17 - g.bmp.length) / 2) : rowOffset;
      if (cursor + w > 0 && cursor < COLS) {
        for (let r = 0; r < g.bmp.length; r++) {
          for (let c = 0; c < w; c++) {
            if (g.bmp[r][c] === '1') setCell(grid, cursor + c, yStart + r, colVal);
          }
        }
      }
      cursor += w;
    });
  };

  if (totalWidth <= COLS) {
    drawPass(Math.floor((COLS - totalWidth) / 2));
  } else {
    const stride = totalWidth + 8;
    const base = 2 - (scrollCol % stride);
    drawPass(base);
    drawPass(base + stride);
  }
  return totalWidth;
}

function drawGlyphText(
  grid: Uint8Array,
  text: string,
  rowOffset: number,
  colorFn: (charIdx: number, ch: string) => FaceCode,
  scrollCol = 0,
): number {
  const glyphs = Array.from(text).map((raw) => ({
    ch: raw,
    bmp: FONT_5X7[raw] || FONT_5X7[raw.toUpperCase()] || FONT_5X7[' '],
  }));
  let totalWidth = 0;
  glyphs.forEach((g, idx) => {
    totalWidth += g.bmp[0].length + (idx > 0 ? 1 : 0);
  });
  const drawPass = (startX: number) => {
    let cursor = startX;
    glyphs.forEach((g, idx) => {
      const w = g.bmp[0].length;
      const colVal = colorFn(idx, g.ch);
      if (cursor + w > 0 && cursor < COLS) {
        for (let r = 0; r < g.bmp.length; r++) {
          for (let c = 0; c < w; c++) {
            if (g.bmp[r][c] === '1') setCell(grid, cursor + c, rowOffset + r, colVal);
          }
        }
      }
      cursor += w + 1;
    });
  };
  if (totalWidth <= COLS) {
    drawPass(Math.floor((COLS - totalWidth) / 2));
  } else {
    const stride = totalWidth + 6;
    const base = 2 - (scrollCol % stride);
    drawPass(base);
    drawPass(base + stride);
  }
  return totalWidth;
}

function parseAsciiArt(lines: string[]): Uint8Array {
  const grid = makeEmptyGrid();
  const top = Math.floor((ROWS - lines.length) / 2);
  for (let r = 0; r < lines.length; r++) {
    const line = lines[r];
    const left = Math.floor((COLS - line.length) / 2);
    for (let c = 0; c < line.length; c++) {
      const ch = line[c];
      if (ch === '1') setCell(grid, left + c, top + r, 1);
      else if (ch === '2') setCell(grid, left + c, top + r, 2);
      else if (ch === '3') setCell(grid, left + c, top + r, 3);
    }
  }
  return grid;
}

// 6 bespoke scenes crafted for generous 35x19 breathing margins
function buildSceneY1X1n(): Uint8Array {
  const grid = makeEmptyGrid();
  // Y1X1n (25 cols wide) centered cleanly at cols 5..29, rows 5..11
  drawGlyphText(grid, 'Y1X1n', 5, (idx) => (idx === 0 ? 2 : 1));
  for (let c = 5; c <= 27; c++) setCell(grid, c, 14, c <= 11 ? 2 : 1);
  setCell(grid, 29, 14, 3);
  return grid;
}

function buildScene0803(): Uint8Array {
  const grid = makeEmptyGrid();
  // 0803 centered at rows 5..11 with crisp cobalt split + blueprint ruler bar
  drawGlyphText(grid, '0803', 5, (idx) => (idx >= 2 ? 2 : 1));
  setCell(grid, 6, 14, 1);
  for (let c = 8; c <= 15; c++) setCell(grid, c, 14, 2);
  setCell(grid, 17, 14, 1);
  setCell(grid, 19, 14, 2);
  for (let c = 21; c <= 28; c++) setCell(grid, c, 14, 1);
  return grid;
}

function buildSceneDate(): Uint8Array {
  const grid = makeEmptyGrid();
  const now = new Date();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  // Main date readout MM.DD centered at rows 4..10 (Month ink, dot + Day cobalt)
  drawGlyphText(grid, `${mm}.${dd}`, 4, (idx, ch) => (ch === '.' || idx >= 3 ? 2 : 1));
  // 7-day Braun-style weekday calendar rail at rows 13..15 (cols 4..30, Mon..Sun)
  const todayIdx = (now.getDay() + 6) % 7;
  for (let d = 0; d < 7; d++) {
    const startCol = 4 + d * 4;
    if (d === todayIdx) {
      for (let c = 0; c < 3; c++) {
        setCell(grid, startCol + c, 13, 3);
        setCell(grid, startCol + c, 14, 3);
        setCell(grid, startCol + c, 15, 3);
      }
    } else {
      for (let c = 0; c < 3; c++) {
        setCell(grid, startCol + c, 15, d < todayIdx ? 2 : 1);
      }
    }
  }
  return grid;
}

function buildScenePaperPlane(): Uint8Array {
  return parseAsciiArt([
    '...................................',
    '...................................',
    '.........................222222....',
    '......................22222222.....',
    '...................2222222112......',
    '................2222222111.2.......',
    '.............22222221111..2........',
    '..........22222221111....2.........',
    '...............11111....2..........',
    '................1111...2...........',
    '..............1..111..2............',
    '............1....11..2.............',
    '..........2......1222..............',
    '........2........2.................',
    '......2............................',
    '....2..............................',
    '..2................................',
    '...................................',
    '...................................',
  ]);
}

function buildSceneCode(): Uint8Array {
  const grid = makeEmptyGrid();
  drawGlyphText(grid, '</>', 6, (idx) => (idx === 1 ? 2 : 1));
  // Architectural viewfinder crop marks at all 4 corners
  setCell(grid, 3, 3, 2); setCell(grid, 4, 3, 2); setCell(grid, 5, 3, 2); setCell(grid, 3, 4, 2); setCell(grid, 3, 5, 2);
  setCell(grid, 31, 3, 2); setCell(grid, 30, 3, 2); setCell(grid, 29, 3, 2); setCell(grid, 31, 4, 2); setCell(grid, 31, 5, 2);
  setCell(grid, 3, 15, 2); setCell(grid, 4, 15, 2); setCell(grid, 5, 15, 2); setCell(grid, 3, 14, 2); setCell(grid, 3, 13, 2);
  setCell(grid, 31, 15, 2); setCell(grid, 30, 15, 2); setCell(grid, 29, 15, 2); setCell(grid, 31, 14, 2); setCell(grid, 31, 13, 2);
  return grid;
}

function buildSceneClock(showColon: boolean): Uint8Array {
  const grid = makeEmptyGrid();
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const str = `${hh}${showColon ? ':' : ' '}${mm}`;
  drawGlyphText(grid, str, 5, (_idx, ch) => (ch === ':' ? 2 : 1));
  // Live 60-second mechanical progress rail along row 15
  const barCols = 25;
  const filled = Math.max(1, Math.round(((now.getSeconds() + 1) / 60) * barCols));
  for (let i = 0; i < filled; i++) {
    setCell(grid, 5 + i, 15, i === filled - 1 ? 3 : 2);
  }
  return grid;
}

// ── Zero-Dependency Procedural Web Audio Mechanical Flip-Dot Clack ──
class FlipAudio {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private lastTickAt = 0;
  public enabled = false;

  public toggle(): boolean {
    this.enabled = !this.enabled;
    if (this.enabled) this.ensureReady();
    else if (this.ctx?.state === 'running') this.ctx.suspend().catch(() => {});
    return this.enabled;
  }

  private ensureReady() {
    const AudioCtx = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
      const length = Math.floor(this.ctx.sampleRate * 0.022);
      const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        const env = Math.pow(1 - i / length, 2.6);
        data[i] = (Math.random() * 2 - 1) * env;
      }
      this.noiseBuffer = buffer;
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  public clack(intensity = 1) {
    if (!this.enabled || !this.ctx || !this.noiseBuffer || this.ctx.state !== 'running') return;
    const nowMs = performance.now();
    // Rate limit so full-board cascades sound silky & organic instead of clipping
    if (nowMs - this.lastTickAt < 13) return;
    this.lastTickAt = nowMs;

    const t = this.ctx.currentTime;
    const gainScale = Math.min(1, Math.max(0.35, intensity));

    // Crisp plastic-disc snap (bandpass filtered impulse)
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 2400 + Math.random() * 1900;
    filter.Q.value = 2.6;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.065 * gainScale, t);
    gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.022);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    src.start(t);
    src.stop(t + 0.024);

    // Tiny magnetic coil stop thump
    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(640 + Math.random() * 240, t);
    osc.frequency.exponentialRampToValueAtTime(240, t + 0.014);

    const oscGain = this.ctx.createGain();
    oscGain.gain.setValueAtTime(0.024 * gainScale, t);
    oscGain.gain.exponentialRampToValueAtTime(0.0005, t + 0.016);

    osc.connect(oscGain);
    oscGain.connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.018);
  }
}

interface DiscState {
  prevColor: FaceCode;
  curColor: FaceCode;
  baseColor: FaceCode;
  pendingColor: FaceCode;
  hasPending: boolean;
  delay: number;
  flipPos: number;     // 0 -> 1 spring-driven mechanical flip progress
  flipVel: number;
  wakeTimer: number;   // temporary hover wake timer
}

interface PaletteCache {
  dark: boolean;
  socket: string;
  socketRim: string;
  offFace: string;
  inkFace: string;
  accentFace: string;
  liveFace: string;
  glint: string;
  bevelLight: string;
  hingePin: string;
}

export function initCraftStage() {
  const root = document.querySelector<HTMLElement>('[data-craft-stage]');
  const well = root?.querySelector<HTMLElement>('[data-fd-well]');
  const canvas = root?.querySelector<HTMLCanvasElement>('[data-fd-canvas]');
  const ctx = canvas?.getContext('2d');
  if (!root || !well || !canvas || !ctx) return;

  const inputEl = root.querySelector<HTMLInputElement>('[data-fd-input]');
  const clearBtn = root.querySelector<HTMLButtonElement>('[data-fd-clear]');
  const soundBtn = root.querySelector<HTMLButtonElement>('[data-fd-sound]');
  const soundLabel = root.querySelector<HTMLElement>('[data-fd-sound-label]');

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const audio = new FlipAudio();

  const SCENES = [
    { build: () => buildSceneY1X1n(), isClock: false },
    { build: () => buildScene0803(), isClock: false },
    { build: () => buildScenePaperPlane(), isClock: false },
    { build: () => buildSceneCode(), isClock: false },
    { build: () => buildSceneDate(), isClock: false },
    { build: () => buildSceneClock(clockColonOn), isClock: true },
  ];
  const WIPES: WipeMode[] = ['diagonal', 'radial', 'train', 'iris', 'rain'];

  let sceneIdx = 0;
  let wipeIdx = 0;
  let mode: 'scenes' | 'paint' | 'custom' = 'scenes';
  let customText = '';
  let marqueeWidth = 0;
  let marqueeOffset = 0;
  let clockColonOn = true;
  let cycleTimerId = 0;
  let clockTimerId = 0;
  let marqueeDelayId = 0;
  let marqueeTimerId = 0;

  let width = 1;
  let height = 1;
  let cellSize = 14;
  let originX = 0;
  let originY = 0;
  let visible = true;
  let frame = 0;
  let lastTime = 0;
  let lastInteractAt = 0;
  let wellRect: DOMRect | null = null;
  const lightSocketLayer = document.createElement('canvas');
  const darkSocketLayer = document.createElement('canvas');
  let lightSocketReady = false;
  let darkSocketReady = false;
  let themeTarget = document.documentElement.dataset.theme === 'dark' ? 1 : 0;
  let themeT = themeTarget;
  let paletteDirty = false;
  // Pre-allocated flat scratch buffers (zero GC allocations per animation frame)
  const settledBuckets: [number[], number[], number[], number[]] = [[], [], [], []];
  const flipFaceBuckets: [number[], number[], number[], number[]] = [[], [], [], []];
  const flipShadows: number[] = [];
  const flipGlints: number[] = [];

  const mixRgb = (a: [number, number, number], b: [number, number, number], t: number) =>
    `rgb(${Math.round(a[0] + (b[0] - a[0]) * t)},${Math.round(a[1] + (b[1] - a[1]) * t)},${Math.round(a[2] + (b[2] - a[2]) * t)})`;

  let pal: PaletteCache = {
    dark: false,
    socket: '#DCE0D9',
    socketRim: 'rgba(25,29,37,0.13)',
    offFace: '#ECEEE9',
    inkFace: '#191D25',
    accentFace: '#204ED8',
    liveFace: '#15803D',
    glint: 'rgba(255,255,255,0.88)',
    bevelLight: 'rgba(255,255,255,0.42)',
    hingePin: 'rgba(25,29,37,0.18)',
  };

  const applyPaletteFor = (t: number) => {
    if (t <= 0.002) {
      pal = {
        dark: false,
        socket: '#DCE0D9',
        socketRim: 'rgba(25,29,37,0.13)',
        offFace: '#ECEEE9',
        inkFace: '#191D25',
        accentFace: '#204ED8',
        liveFace: '#15803D',
        glint: 'rgba(255,255,255,0.88)',
        bevelLight: 'rgba(255,255,255,0.42)',
        hingePin: 'rgba(25,29,37,0.18)',
      };
    } else if (t >= 0.998) {
      pal = {
        dark: true,
        socket: '#0D1017',
        socketRim: 'rgba(255,255,255,0.06)',
        offFace: '#1B212E',
        inkFace: '#F3F4EE',
        accentFace: '#A9C0FF',
        liveFace: '#34D399',
        glint: 'rgba(255,255,255,0.75)',
        bevelLight: 'rgba(255,255,255,0.22)',
        hingePin: 'rgba(255,255,255,0.12)',
      };
    } else {
      pal = {
        dark: t >= 0.5,
        socket: t >= 0.5 ? '#0D1017' : '#DCE0D9',
        socketRim: t >= 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(25,29,37,0.13)',
        offFace: mixRgb([236, 238, 233], [27, 33, 46], t),
        inkFace: mixRgb([25, 29, 37], [243, 244, 238], t),
        accentFace: mixRgb([32, 78, 216], [169, 192, 255], t),
        liveFace: mixRgb([21, 128, 61], [52, 211, 153], t),
        glint: `rgba(255,255,255,${(0.88 - 0.13 * t).toFixed(2)})`,
        bevelLight: `rgba(255,255,255,${(0.42 - 0.2 * t).toFixed(2)})`,
        hingePin: 'rgba(25,29,37,0.15)',
      };
    }
    paletteDirty = false;
  };

  const readPalette = () => {
    themeTarget = document.documentElement.dataset.theme === 'dark' ? 1 : 0;
    themeT = themeTarget;
    applyPaletteFor(themeT);
  };

  const discs: DiscState[] = Array.from({ length: TOTAL }, () => ({
    prevColor: 0,
    curColor: 0,
    baseColor: 0,
    pendingColor: 0,
    hasPending: false,
    delay: 0,
    flipPos: 1,
    flipVel: 0,
    wakeTimer: 0,
  }));

  const faceColorOf = (code: FaceCode) =>
    code === 2 ? pal.accentFace : code === 1 ? pal.inkFace : code === 3 ? pal.liveFace : pal.offFace;

  const triggerFlipNow = (d: DiscState, nextColor: FaceCode, playSound = true) => {
    if (reduced.matches) {
      d.prevColor = nextColor;
      d.curColor = nextColor;
      d.flipPos = 1;
      d.flipVel = 0;
      return;
    }
    d.prevColor = d.curColor;
    d.curColor = nextColor;
    d.flipPos = 0.001;
    d.flipVel = 1.6;
    if (playSound) audio.clack(nextColor === 0 ? 0.55 : 1);
  };

  const wakeLoop = () => {
    if (!visible || document.hidden) return;
    if (reduced.matches) {
      draw();
      return;
    }
    if (!frame) {
      lastTime = performance.now();
      frame = requestAnimationFrame(loop);
    }
  };

  const updateMetaUI = () => {
    if (clearBtn) clearBtn.hidden = mode === 'scenes';
  };

  const applyGrid = (
    targetGrid: Uint8Array,
    wipe: WipeMode,
    originC = COLS / 2,
    originR = ROWS / 2,
    instant = false,
    quiet = false,
  ) => {
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const idx = r * COLS + c;
        const d = discs[idx];
        const nextVal = targetGrid[idx] as FaceCode;
        d.baseColor = nextVal;
        d.wakeTimer = 0;

        if (instant || reduced.matches) {
          d.hasPending = false;
          d.delay = 0;
          d.prevColor = nextVal;
          d.curColor = nextVal;
          d.flipPos = 1;
          d.flipVel = 0;
          continue;
        }

        if (wipe === 'direct') {
          d.hasPending = false;
          d.delay = 0;
          if (d.curColor !== nextVal) {
            triggerFlipNow(d, nextVal, !quiet);
          }
          continue;
        }

        if (d.curColor === nextVal) {
          d.hasPending = false;
          d.delay = 0;
          continue;
        }

        let delay = 0;
        if (wipe === 'radial') {
          delay = Math.hypot(c - originC, r - originR) * 0.022;
        } else if (wipe === 'diagonal') {
          delay = (c * 0.72 + r * 1.15) * 0.018;
        } else if (wipe === 'train') {
          delay = c * 0.017 + Math.abs(r - ROWS / 2) * 0.008;
        } else if (wipe === 'iris') {
          delay = Math.abs(r - ROWS / 2) * 0.042 + Math.abs(c - COLS / 2) * 0.009;
        } else {
          delay = r * 0.028 + ((c * 7) % 11) * 0.016;
        }
        d.pendingColor = nextVal;
        d.hasPending = true;
        d.delay = delay;
      }
    }
    wakeLoop();
  };

  const clearTimers = () => {
    window.clearTimeout(cycleTimerId);
    window.clearInterval(clockTimerId);
    window.clearTimeout(marqueeDelayId);
    window.clearInterval(marqueeTimerId);
    cycleTimerId = 0;
    clockTimerId = 0;
    marqueeDelayId = 0;
    marqueeTimerId = 0;
  };

  const scheduleTimers = () => {
    clearTimers();
    if (!visible || document.hidden || reduced.matches) return;
    if (mode === 'scenes') {
      const scheduleNextCycle = (waitMs: number) => {
        cycleTimerId = window.setTimeout(() => {
          if (mode !== 'scenes' || !visible || document.hidden) return;
          const sinceHover = performance.now() - lastInteractAt;
          if (sinceHover < 3000) {
            scheduleNextCycle(3000 - sinceHover + 200);
            return;
          }
          showScene(sceneIdx + 1);
        }, waitMs);
      };
      scheduleNextCycle(5600);
      if (SCENES[sceneIdx].isClock) {
        clockTimerId = window.setInterval(() => {
          if (mode === 'scenes' && SCENES[sceneIdx].isClock && visible && !document.hidden) {
            clockColonOn = !clockColonOn;
            applyGrid(buildSceneClock(clockColonOn), 'direct', 17, 9, false, true);
          }
        }, 1000);
      }
    } else if (mode === 'custom' && marqueeWidth > COLS) {
      marqueeDelayId = window.setTimeout(() => {
        marqueeDelayId = 0;
        if (mode !== 'custom' || !visible || document.hidden) return;
        const padGap = CJK_RE.test(customText.replace(/<3/g, '')) ? 8 : 6;
        marqueeTimerId = window.setInterval(() => {
          if (mode === 'custom' && visible && !document.hidden) {
            marqueeOffset = (marqueeOffset + 1) % (marqueeWidth + padGap);
            renderCustomGrid(marqueeOffset, 'direct', false, true);
          }
        }, 145);
      }, 520);
    }
  };

  const showScene = (idx: number, wipe?: WipeMode, ox = COLS / 2, oy = ROWS / 2, instant = false) => {
    mode = 'scenes';
    sceneIdx = ((idx % SCENES.length) + SCENES.length) % SCENES.length;
    const chosenWipe = wipe || WIPES[wipeIdx++ % WIPES.length];
    applyGrid(SCENES[sceneIdx].build(), chosenWipe, ox, oy, instant);
    updateMetaUI();
    scheduleTimers();
  };

  const renderCustomGrid = (offset: number, wipe: WipeMode, instant = false, quiet = false) => {
    const grid = makeEmptyGrid();
    const clean = customText.replace(/<3/g, '♥');
    const hasCjk = CJK_RE.test(clean.replace(/♥/g, ''));
    marqueeWidth = hasCjk
      ? drawRasterText(
        grid,
        clean,
        1,
        (idx, ch) => (ch === '♥' || ch === '!' || idx === 0 ? 2 : 1),
        offset,
      )
      : drawGlyphText(
        grid,
        clean,
        6,
        (idx, ch) => (ch === '♥' || ch === '!' || idx === 0 ? 2 : 1),
        offset,
      );
    applyGrid(grid, wipe, 0, ROWS / 2, instant, quiet);
  };

  const ensureSocketLayer = (isDark: boolean, dpr: number): HTMLCanvasElement => {
    const target = isDark ? darkSocketLayer : lightSocketLayer;
    const isReady = isDark ? darkSocketReady : lightSocketReady;
    if (isReady && target.width && target.height) return target;
    const sctx = target.getContext('2d');
    if (!sctx || !width || !height) return target;
    target.width = Math.round(width * dpr);
    target.height = Math.round(height * dpr);
    sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    sctx.clearRect(0, 0, width, height);
    const socketR = cellSize * 0.455;
    sctx.fillStyle = isDark ? '#0D1017' : '#DCE0D9';
    sctx.beginPath();
    for (let r = 0; r < ROWS; r++) {
      const cy = originY + (r + 0.5) * cellSize;
      for (let c = 0; c < COLS; c++) {
        const cx = originX + (c + 0.5) * cellSize;
        sctx.moveTo(cx + socketR, cy);
        sctx.arc(cx, cy, socketR, 0, Math.PI * 2);
      }
    }
    sctx.fill();
    sctx.strokeStyle = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(25,29,37,0.13)';
    sctx.lineWidth = 0.75;
    sctx.stroke();
    if (isDark) darkSocketReady = true;
    else lightSocketReady = true;
    return target;
  };

  const draw = () => {
    ctx.clearRect(0, 0, width, height);
    const radius = cellSize * 0.415;
    const cos45 = Math.SQRT1_2;
    const diagRot = -Math.PI * 0.25;

    // 1. Cached GPU blit of all 665 recessed sockets (alpha-blended smoothly during 260ms theme fade)
    if (themeT <= 0.002) {
      const layer = ensureSocketLayer(false, currentDpr);
      if (layer.width && layer.height) ctx.drawImage(layer, 0, 0, width, height);
    } else if (themeT >= 0.998) {
      const layer = ensureSocketLayer(true, currentDpr);
      if (layer.width && layer.height) ctx.drawImage(layer, 0, 0, width, height);
    } else {
      const lLayer = ensureSocketLayer(false, currentDpr);
      const dLayer = ensureSocketLayer(true, currentDpr);
      if (lLayer.width && lLayer.height) ctx.drawImage(lLayer, 0, 0, width, height);
      if (dLayer.width && dLayer.height) {
        ctx.globalAlpha = themeT;
        ctx.drawImage(dLayer, 0, 0, width, height);
        ctx.globalAlpha = 1;
      }
    }

    // 2. Partition discs into zero-allocation buckets (settled vs 45-degree flipping)
    settledBuckets[0].length = 0;
    settledBuckets[1].length = 0;
    settledBuckets[2].length = 0;
    settledBuckets[3].length = 0;
    flipFaceBuckets[0].length = 0;
    flipFaceBuckets[1].length = 0;
    flipFaceBuckets[2].length = 0;
    flipFaceBuckets[3].length = 0;
    flipShadows.length = 0;
    flipGlints.length = 0;

    for (let i = 0; i < TOTAL; i++) {
      const d = discs[i];
      if (Math.abs(1 - d.flipPos) < 0.004 && Math.abs(d.flipVel) < 0.02) {
        settledBuckets[d.curColor].push(i);
      } else {
        const cx = originX + ((i % COLS) + 0.5) * cellSize;
        const cy = originY + (Math.floor(i / COLS) + 0.5) * cellSize;
        const p = Math.max(0, Math.min(1.16, d.flipPos));
        const faceCode = p >= 0.5 ? d.curColor : d.prevColor;
        const scaleAcross = Math.max(0.09, Math.abs(Math.cos(Math.min(1, p) * Math.PI)));
        const edge = Math.max(0, 1 - Math.abs(p - 0.5) * 6.5);
        const ry = radius * scaleAcross;

        flipFaceBuckets[faceCode].push(cx, cy, ry);
        if (edge > 0.08) {
          flipShadows.push(cx + radius * 0.16 * edge, cy + radius * 0.22 * edge, radius * 0.44);
          flipGlints.push(cx, cy, ry * 0.88);
        }
      }
    }

    // 3. Fast-path batched rendering for all settled discs (4 fills + 3 bevels max)
    const faceStyles = [pal.offFace, pal.inkFace, pal.accentFace, pal.liveFace];
    for (let color = 0; color < 4; color++) {
      const list = settledBuckets[color];
      if (!list.length) continue;
      ctx.fillStyle = faceStyles[color];
      ctx.beginPath();
      for (let k = 0; k < list.length; k++) {
        const idx = list[k];
        const cx = originX + ((idx % COLS) + 0.5) * cellSize;
        const cy = originY + (Math.floor(idx / COLS) + 0.5) * cellSize;
        ctx.moveTo(cx + radius, cy);
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      }
      ctx.fill();

      if (color > 0) {
        ctx.strokeStyle = pal.bevelLight;
        ctx.lineWidth = Math.max(0.8, radius * 0.14);
        ctx.beginPath();
        for (let k = 0; k < list.length; k++) {
          const idx = list[k];
          const cx = originX + ((idx % COLS) + 0.5) * cellSize;
          const cy = originY + (Math.floor(idx / COLS) + 0.5) * cellSize;
          const br = radius * 0.76;
          ctx.moveTo(cx - br * cos45, cy - br * cos45);
          ctx.arc(cx, cy, br, Math.PI * 1.12, Math.PI * 1.88);
        }
        ctx.stroke();
      }
    }

    // 4. Batched 45° diagonal ellipse shadows, faces & specular edge glints (zero ctx.save/rotate!)
    if (flipShadows.length) {
      ctx.fillStyle = pal.dark ? 'rgba(0,0,0,0.42)' : 'rgba(16,19,25,0.15)';
      ctx.beginPath();
      for (let i = 0; i < flipShadows.length; i += 3) {
        const sx = flipShadows[i];
        const sy = flipShadows[i + 1];
        const sry = flipShadows[i + 2];
        ctx.moveTo(sx + radius * 0.9 * cos45, sy - radius * 0.9 * cos45);
        ctx.ellipse(sx, sy, radius * 0.9, sry, diagRot, 0, Math.PI * 2);
      }
      ctx.fill();
    }

    for (let color = 0; color < 4; color++) {
      const list = flipFaceBuckets[color];
      if (!list.length) continue;
      ctx.fillStyle = faceStyles[color];
      ctx.beginPath();
      for (let i = 0; i < list.length; i += 3) {
        const cx = list[i];
        const cy = list[i + 1];
        const ry = list[i + 2];
        ctx.moveTo(cx + radius * cos45, cy - radius * cos45);
        ctx.ellipse(cx, cy, radius, ry, diagRot, 0, Math.PI * 2);
      }
      ctx.fill();
    }

    if (flipGlints.length) {
      ctx.strokeStyle = pal.glint;
      ctx.lineWidth = Math.max(1.1, radius * 0.22);
      ctx.beginPath();
      for (let i = 0; i < flipGlints.length; i += 3) {
        const cx = flipGlints[i];
        const cy = flipGlints[i + 1];
        const gry = flipGlints[i + 2];
        const grx = radius * 0.88;
        ctx.moveTo(cx + grx * cos45, cy - grx * cos45);
        ctx.ellipse(cx, cy, grx, gry, diagRot, 0, Math.PI * 2);
      }
      ctx.stroke();
    }
  };

  const loop = (now: number) => {
    frame = 0;
    if (!visible || document.hidden || reduced.matches) return;
    const rawDt = Math.max(0.001, (now - lastTime) / 1000);
    const wallDt = Math.min(rawDt, 0.25);
    const substeps = wallDt > 0.045 ? Math.min(6, Math.ceil(wallDt / 0.03)) : 1;
    const subDt = wallDt / substeps;
    lastTime = now;

    let anyMoving = false;
    if (Math.abs(themeTarget - themeT) > 0.002) {
      themeT += (themeTarget - themeT) * (1 - Math.exp(-15 * wallDt));
      if (Math.abs(themeTarget - themeT) <= 0.004) themeT = themeTarget;
      applyPaletteFor(themeT);
      anyMoving = true;
    }
    const stiffness = 220;
    const damping = 17.5;

    for (let i = 0; i < TOTAL; i++) {
      const d = discs[i];
      if (d.hasPending) {
        d.delay -= wallDt;
        anyMoving = true;
        if (d.delay <= 0) {
          d.hasPending = false;
          d.delay = 0;
          if (d.curColor !== d.pendingColor) {
            triggerFlipNow(d, d.pendingColor, true);
          }
        }
      }
      if (d.wakeTimer > 0) {
        d.wakeTimer -= wallDt;
        anyMoving = true;
        if (d.wakeTimer <= 0) {
          d.wakeTimer = 0;
          if (d.curColor !== d.baseColor && !d.hasPending) {
            triggerFlipNow(d, d.baseColor, false);
          }
        }
      }
      if (Math.abs(1 - d.flipPos) >= 0.003 || Math.abs(d.flipVel) >= 0.015) {
        for (let s = 0; s < substeps; s++) {
          const accel = (1 - d.flipPos) * stiffness - d.flipVel * damping;
          d.flipVel += accel * subDt;
          d.flipPos += d.flipVel * subDt;
        }
        anyMoving = true;
      } else {
        d.flipPos = 1;
        d.flipVel = 0;
      }
    }

    draw();

    // True 0% CPU idle sleep once all 665 discs physically settle
    if (anyMoving) {
      frame = requestAnimationFrame(loop);
    } else {
      frame = 0;
    }
  };

  let currentDpr = 1;
  const resize = () => {
    wellRect = null;
    const rect = well.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nextDpr = Math.min(window.devicePixelRatio || 1, rect.width <= 460 ? 1.5 : 1.75);
    if (Math.abs(rect.width - width) < 0.5 && Math.abs(rect.height - height) < 0.5 && nextDpr === currentDpr) {
      return;
    }
    currentDpr = nextDpr;
    width = rect.width;
    height = rect.height;
    canvas.width = Math.round(width * currentDpr);
    canvas.height = Math.round(height * currentDpr);
    ctx.setTransform(currentDpr, 0, 0, currentDpr, 0, 0);

    const padX = Math.max(8, width * 0.02);
    const padY = Math.max(8, height * 0.036);
    cellSize = Math.min((width - padX * 2) / COLS, (height - padY * 2) / ROWS);
    originX = (width - cellSize * COLS) * 0.5;
    originY = (height - cellSize * ROWS) * 0.5;
    lightSocketReady = false;
    darkSocketReady = false;
    draw();
  };

  const pointerToCell = (clientX: number, clientY: number): [number, number] => {
    if (!wellRect) wellRect = well.getBoundingClientRect();
    const x = clientX - wellRect.left - originX;
    const y = clientY - wellRect.top - originY;
    return [Math.floor(x / cellSize), Math.floor(y / cellSize)];
  };

  const paintCell = (col: number, row: number) => {
    if (col < 0 || col >= COLS || row < 0 || row >= ROWS) return;
    const d = discs[row * COLS + col];
    d.hasPending = false;
    d.wakeTimer = 0;
    d.baseColor = 2;
    if (d.curColor !== 2) triggerFlipNow(d, 2, true);
    wakeLoop();
  };

  const paintLine = (c0: number, r0: number, c1: number, r1: number) => {
    const steps = Math.max(1, Math.max(Math.abs(c1 - c0), Math.abs(r1 - r0)));
    for (let s = 0; s <= steps; s++) {
      const c = Math.round(c0 + ((c1 - c0) * s) / steps);
      const r = Math.round(r0 + ((r1 - r0) * s) / steps);
      paintCell(c, r);
    }
  };

  const stampHoverDisc = (col: number, row: number): boolean => {
    const rad = 2.05;
    let touched = false;
    for (let r = Math.max(0, row - 2); r <= Math.min(ROWS - 1, row + 2); r++) {
      for (let c = Math.max(0, col - 2); c <= Math.min(COLS - 1, col + 2); c++) {
        const dist = Math.hypot(c - col, r - row);
        if (dist <= rad) {
          const d = discs[r * COLS + c];
          if (!d.hasPending && d.wakeTimer <= 0.35) {
            const tempFace: FaceCode = d.baseColor === 2 ? 1 : 2;
            triggerFlipNow(d, tempFace, dist < 1.05);
            d.wakeTimer = 0.8 + (rad - dist) * 0.2;
            touched = true;
          }
        }
      }
    }
    return touched;
  };

  const sweepHoverLine = (c0: number, r0: number, c1: number, r1: number) => {
    if (reduced.matches) return;
    let touched = false;
    if (c0 < 0 || r0 < 0) {
      touched = stampHoverDisc(c1, r1);
    } else {
      const steps = Math.max(1, Math.min(24, Math.max(Math.abs(c1 - c0), Math.abs(r1 - r0))));
      for (let s = 1; s <= steps; s++) {
        const c = Math.round(c0 + ((c1 - c0) * s) / steps);
        const r = Math.round(r0 + ((r1 - r0) * s) / steps);
        if (stampHoverDisc(c, r)) touched = true;
      }
    }
    if (touched) {
      lastInteractAt = performance.now();
      wakeLoop();
    }
  };

  // Pointer interaction: Hover wave · Click radial morph · Drag pixel paint
  let dragging = false;
  let dragIsTouch = false;
  let dragPainted = false;
  let startX = 0;
  let startY = 0;
  let lastCol = -1;
  let lastRow = -1;

  well.addEventListener('pointerdown', (event) => {
    if (event.button !== 0 && event.pointerType !== 'touch') return;
    wellRect = well.getBoundingClientRect();
    dragging = true;
    dragIsTouch = event.pointerType === 'touch';
    dragPainted = false;
    startX = event.clientX;
    startY = event.clientY;
    const [c, r] = pointerToCell(event.clientX, event.clientY);
    lastCol = c;
    lastRow = r;
    if (!dragIsTouch) {
      try { well.setPointerCapture(event.pointerId); } catch {}
    }
  });

  well.addEventListener('pointermove', (event) => {
    if (dragging) {
      const dx = event.clientX - startX;
      const dy = event.clientY - startY;
      if (dragIsTouch && !dragPainted && Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) {
        // Yield vertical swipe cleanly to mobile page scrolling
        dragging = false;
        return;
      }
      if (Math.hypot(dx, dy) > 7) {
        if (!dragPainted) {
          dragPainted = true;
          mode = 'paint';
          clearTimers();
          if (inputEl) inputEl.value = '';
          updateMetaUI();
        }
        const [c, r] = pointerToCell(event.clientX, event.clientY);
        paintLine(lastCol, lastRow, c, r);
        lastCol = c;
        lastRow = r;
      }
      return;
    }
    if (event.pointerType === 'touch') return;
    const [c, r] = pointerToCell(event.clientX, event.clientY);
    if (c !== lastCol || r !== lastRow) {
      const prevC = lastCol;
      const prevR = lastRow;
      lastCol = c;
      lastRow = r;
      sweepHoverLine(prevC, prevR, c, r);
    }
  }, { passive: true });

  const endPointer = (event: PointerEvent) => {
    if (!dragging) return;
    const wasTap = !dragPainted && event.type !== 'pointercancel';
    dragging = false;
    try { well.releasePointerCapture(event.pointerId); } catch {}
    if (wasTap) {
      const [c, r] = pointerToCell(event.clientX, event.clientY);
      if (inputEl) inputEl.value = '';
      showScene(sceneIdx + 1, 'radial', c, r);
    }
  };
  well.addEventListener('pointerup', endPointer);
  well.addEventListener('pointercancel', endPointer);
  well.addEventListener('pointerleave', () => {
    lastCol = -1;
    lastRow = -1;
    wellRect = null;
  });

  well.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (inputEl) inputEl.value = '';
      showScene(sceneIdx + 1, 'diagonal');
    }
  });

  clearBtn?.addEventListener('click', () => {
    composing = false;
    clearTimers();
    if (inputEl) inputEl.value = '';
    customText = '';
    showScene(0, 'diagonal');
  });

  let composing = false;
  const applyCustomInput = () => {
    if (!inputEl) return;
    const val = inputEl.value.trim();
    if (!val) {
      customText = '';
      showScene(sceneIdx, 'diagonal');
      return;
    }
    customText = val;
    mode = 'custom';
    marqueeOffset = 0;
    renderCustomGrid(0, 'direct');
    updateMetaUI();
    scheduleTimers();
  };

  inputEl?.addEventListener('compositionstart', () => { composing = true; });
  inputEl?.addEventListener('compositionend', () => {
    composing = false;
    applyCustomInput();
  });
  inputEl?.addEventListener('input', () => {
    if (composing) return;
    applyCustomInput();
  });
  inputEl?.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      composing = false;
      clearTimers();
      inputEl.value = '';
      customText = '';
      showScene(0, 'diagonal');
      inputEl.blur();
    }
  });

  soundBtn?.addEventListener('click', () => {
    const on = audio.toggle();
    soundBtn.setAttribute('aria-pressed', String(on));
    soundBtn.dataset.soundOn = String(on);
    if (soundLabel) soundLabel.textContent = on ? '机械声' : '静音';
    if (on) {
      // Delightful tactile ripple so user immediately hears the real flip-dot cascade!
      showScene(mode === 'scenes' ? (sceneIdx + 1) % SCENES.length : 0, 'diagonal');
    }
  });

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) {
      if (paletteDirty) {
        readPalette();
        draw();
      }
      wakeLoop();
      scheduleTimers();
    } else {
      cancelAnimationFrame(frame);
      frame = 0;
      clearTimers();
    }
  }).observe(root);

  new ResizeObserver(resize).observe(well);
  new MutationObserver(() => {
    themeTarget = document.documentElement.dataset.theme === 'dark' ? 1 : 0;
    if (!visible || document.hidden) {
      paletteDirty = true;
      return;
    }
    if (reduced.matches) {
      themeT = themeTarget;
      applyPaletteFor(themeT);
      draw();
      return;
    }
    wakeLoop();
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  window.addEventListener('scroll', () => { wellRect = null; }, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(frame);
      frame = 0;
      clearTimers();
    } else {
      wakeLoop();
      scheduleTimers();
    }
  });
  reduced.addEventListener('change', () => {
    if (reduced.matches) {
      cancelAnimationFrame(frame);
      frame = 0;
      clearTimers();
      showScene(sceneIdx, 'diagonal', COLS / 2, ROWS / 2, true);
    } else {
      wakeLoop();
      scheduleTimers();
    }
  });

  readPalette();
  resize();
  // Synchronize opening diagonal cascade with intro curtain lift when intro is active!
  if (document.documentElement.classList.contains('intro-waiting')) {
    let triggered = false;
    const kickOff = () => {
      if (triggered) return;
      triggered = true;
      showScene(0, 'diagonal', 0, 0, reduced.matches);
    };
    window.addEventListener('0803:intro-lift', kickOff, { once: true });
    window.setTimeout(kickOff, 3200);
  } else {
    showScene(0, 'diagonal', 0, 0, reduced.matches);
  }
}
