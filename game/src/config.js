// Sheet geometry and tuning for Granite & Ice, a top-down curling game.
export const W = 1280;
export const H = 720;
export const SHEET = { x: 70, y: 120, w: 1140, h: 470 };
export const HOUSE = { x: 1035, y: 355, r: 118 };
export const HACK = { x: 185, y: 355 };
export const STONE_R = 17;
export const STONES_PER_END = 6;
export const ENDS = 4;
export const FRICTION = 54;          // px/s^2 of ice drag
export const SWEEP_FRICTION = 34;    // drag while sweeping: stone runs farther
export const CURL = 7.5;             // lateral bend from handle rotation
export const MAX_POWER = 430;        // launch speed at full weight
export const TEAMS = [
  { name: 'YOU', color: '#d7263d', dark: '#8f1626', light: '#ff7a8a' },
  { name: 'RIVAL', color: '#f4b41a', dark: '#9c6f05', light: '#ffd970' },
];
