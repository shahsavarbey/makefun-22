export const VIEW = { w: 1280, h: 720 };

export const FONT = "'Trebuchet MS', Verdana, sans-serif";

export const PALETTE = {
  ink: '#173a4d',
  paper: '#fff8e7',
  gold: '#ffc21f',
  red: '#ff4757',
  blue: '#1e9bff',
  green: '#1fd67a',
  purple: '#8b5cf6',
  pink: '#ff6bcd',
  orange: '#ff8a1e',
  teal: '#0fc9c0',
  white: '#ffffff',
  deep: '#0b5e8c',
  lime: '#8ee63a',
  cyan: '#22d3ee'
};

export const BIOMES = [
  {
    id: 'meadow',
    name: 'Meadow',
    sky: ['#22d3ee', '#8ee63a'],
    groundA: '#1fd67a',
    groundB: '#8ee63a',
    accent: '#ffc21f',
    dark: false
  },
  {
    id: 'coral',
    name: 'Coral Shore',
    sky: ['#0fc9c0', '#1e9bff'],
    groundA: '#ff6bcd',
    groundB: '#ffc21f',
    accent: '#22d3ee',
    dark: false
  },
  {
    id: 'violet',
    name: 'Violet Crystal',
    sky: ['#8b5cf6', '#ff6bcd'],
    groundA: '#8b5cf6',
    groundB: '#22d3ee',
    accent: '#ffc21f',
    dark: false
  },
  {
    id: 'amber',
    name: 'Amber Canyon',
    sky: ['#ff8a1e', '#ffc21f'],
    groundA: '#ff8a1e',
    groundB: '#ff4757',
    accent: '#ffc21f',
    dark: false
  }
];

export const TERRAINS = [
  {
    id: 'plain',
    name: 'Plain',
    moveCost: 1,
    defBonus: 0,
    avoidBonus: 0,
    heal: 0,
    color: '#1fd67a',
    accent: '#8ee63a',
    glyph: '.'
  },
  {
    id: 'forest',
    name: 'Forest',
    moveCost: 2,
    defBonus: 1,
    avoidBonus: 20,
    heal: 0,
    color: '#0b5e8c',
    accent: '#1fd67a',
    glyph: 'T'
  },
  {
    id: 'hill',
    name: 'Hill',
    moveCost: 2,
    defBonus: 2,
    avoidBonus: 10,
    heal: 0,
    color: '#ff8a1e',
    accent: '#ffc21f',
    glyph: '^'
  },
  {
    id: 'water',
    name: 'Water',
    moveCost: 99,
    defBonus: 0,
    avoidBonus: 0,
    heal: 0,
    color: '#1e9bff',
    accent: '#22d3ee',
    glyph: '~'
  },
  {
    id: 'fort',
    name: 'Fortress',
    moveCost: 1,
    defBonus: 3,
    avoidBonus: 15,
    heal: 4,
    color: '#8b5cf6',
    accent: '#ffc21f',
    glyph: '#'
  },
  {
    id: 'sand',
    name: 'Sand',
    moveCost: 2,
    defBonus: 0,
    avoidBonus: 0,
    heal: 0,
    color: '#ffc21f',
    accent: '#ff8a1e',
    glyph: '·'
  },
  {
    id: 'crystal',
    name: 'Crystal',
    moveCost: 1,
    defBonus: 1,
    avoidBonus: 10,
    heal: 0,
    color: '#ff6bcd',
    accent: '#8b5cf6',
    glyph: '*'
  },
  {
    id: 'bridge',
    name: 'Bridge',
    moveCost: 1,
    defBonus: 0,
    avoidBonus: 0,
    heal: 0,
    color: '#173a4d',
    accent: '#ffc21f',
    glyph: '='
  }
];

export const TERRAIN_BY_ID = {};
for (const t of TERRAINS) {
  TERRAIN_BY_ID[t.id] = t;
}

export const BOARD = { x: 20, y: 66, cols: 13, rows: 9, tile: 60 };

export function tileRect(x, y) {
  return {
    x: BOARD.x + x * BOARD.tile,
    y: BOARD.y + y * BOARD.tile,
    w: BOARD.tile,
    h: BOARD.tile
  };
}

export function tileCenter(x, y) {
  const r = tileRect(x, y);
  return {
    x: r.x + r.w / 2,
    y: r.y + r.h / 2
  };
}

export function panelRect() {
  return { x: 812, y: 66, w: 448, h: 540 };
}

export const BUTTONS = {
  attack: { x: 812, y: 614, w: 104, h: 56, label: 'ATTACK' },
  skill: { x: 924, y: 614, w: 104, h: 56, label: 'SKILL' },
  item: { x: 1036, y: 614, w: 104, h: 56, label: 'ITEM' },
  wait: { x: 1148, y: 614, w: 112, h: 56, label: 'WAIT' },
  endTurn: { x: 20, y: 614, w: 170, h: 56, label: 'END TURN' },
  campaign: { x: 202, y: 614, w: 170, h: 56, label: 'CAMPAIGN' },
  restart: { x: 384, y: 614, w: 170, h: 56, label: 'RESTART' },
  help: { x: 566, y: 614, w: 170, h: 56, label: 'HELP' },
  newGame: { x: 490, y: 462, w: 300, h: 68, label: 'START BATTLE' },
  continueGame: { x: 490, y: 544, w: 300, h: 56, label: 'CONTINUE' },
  nextMap: { x: 490, y: 520, w: 300, h: 64, label: 'NEXT MAP' },
  back: { x: 1096, y: 614, w: 164, h: 56, label: 'BACK' }
};

export function mapNodeRect(i) {
  return {
    x: 70 + (i % 6) * 196,
    y: 150 + Math.floor(i / 6) * 118,
    w: 176,
    h: 98
  };
}

export function turnChipRect(i) {
  return {
    x: 330 + i * 62,
    y: 8,
    w: 54,
    h: 42
  };
}

export const SAVE_KEY = 'sunbanner-save-v1';
export const BEST_KEY = 'sunbanner-best-v1';

export const SCOPE_TEXT =
  '12 hero classes · 48 enemy types · 24 maps · 4 biomes · 24 skills · 16 items · 8 terrains · AI enemy phase';

export function inRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

export function clamp(v, a, b) {
  return Math.max(a, Math.min(b, v));
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}
