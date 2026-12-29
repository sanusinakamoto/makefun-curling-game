// Rendering: pebbled ice sheet from above, house rings, granite stones,
// brush trails, and a scoreboard in the sport's own spirit.
import { W, H, SHEET, HOUSE, HACK, STONE_R, TEAMS, STONES_PER_END } from './config.js';
import { distToButton, inHouse } from './rules.js';

function circle(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill; ctx.fill();
}
function ring(ctx, x, y, r, color, width) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke();
}
function line(ctx, x1, y1, x2, y2, color, width) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke();
}
function text(ctx, str, x, y, size, color, align = 'center', weight = 'bold') {
  ctx.font = `${weight} ${size}px Georgia, serif`;
  ctx.fillStyle = color; ctx.textAlign = align;
  ctx.fillText(str, x, y);
}

export function drawSheet(ctx, tick) {
  ctx.fillStyle = '#10233b'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#dceef7'; ctx.fillRect(SHEET.x, SHEET.y, SHEET.w, SHEET.h);
  // Pebble: deterministic speckle so the ice has grain.
  ctx.fillStyle = 'rgba(140,180,205,0.35)';
  for (let i = 0; i < 260; i++) {
    const px = SHEET.x + ((i * 173) % SHEET.w);
    const py = SHEET.y + ((i * 271) % SHEET.h);
    ctx.fillRect(px, py, 3, 2);
  }
  // Lines: hog line, tee line, centre line, back line.
  line(ctx, SHEET.x + 300, SHEET.y, SHEET.x + 300, SHEET.y + SHEET.h, '#c0392b', 5);
  line(ctx, HOUSE.x, SHEET.y, HOUSE.x, SHEET.y + SHEET.h, 'rgba(90,130,160,0.6)', 3);
  line(ctx, SHEET.x, HOUSE.y, SHEET.x + SHEET.w, HOUSE.y, 'rgba(90,130,160,0.45)', 3);
  line(ctx, HOUSE.x + HOUSE.r + 26, SHEET.y, HOUSE.x + HOUSE.r + 26, SHEET.y + SHEET.h, 'rgba(90,130,160,0.6)', 3);
  text(ctx, 'HOG LINE', SHEET.x + 300, SHEET.y + 24, 15, '#7d99ad');
  // The house: blue, white, red rings and the button.
  circle(ctx, HOUSE.x, HOUSE.y, HOUSE.r, '#2e6fb7');
  circle(ctx, HOUSE.x, HOUSE.y, HOUSE.r * 0.66, '#f4f9fc');
  circle(ctx, HOUSE.x, HOUSE.y, HOUSE.r * 0.4, '#c0392b');
  circle(ctx, HOUSE.x, HOUSE.y, HOUSE.r * 0.14, '#f4f9fc');
  ring(ctx, HOUSE.x, HOUSE.y, HOUSE.r, 'rgba(20,50,80,0.35)', 2);
  // Hack.
  ctx.fillStyle = '#33475c'; ctx.fillRect(HACK.x - 26, HACK.y - 30, 10, 60);
  ctx.fillStyle = '#22303f'; ctx.fillRect(HACK.x - 16, HACK.y - 30, 6, 60);
  if (tick % 120 < 60) text(ctx, 'GRANITE & ICE', 640, 66, 40, '#eaf4fb');
  else text(ctx, 'GRANITE & ICE', 640, 66, 40, '#cfe6f5');
  text(ctx, 'a curling duel in four ends', 640, 102, 18, '#8fb4cc', 'center', 'normal');
}

export function drawStone(ctx, s, isShot) {
  for (let i = 0; i < s.trail.length; i++) {
    const t = s.trail[i];
    circle(ctx, t.x, t.y, 3 + i * 0.06, `rgba(255,255,255,${0.05 + i * 0.004})`);
  }
  circle(ctx, s.x + 3, s.y + 5, STONE_R, 'rgba(30,60,90,0.30)');
  circle(ctx, s.x, s.y, STONE_R, '#5b6b78');
  circle(ctx, s.x, s.y, STONE_R - 3, '#8496a5');
  circle(ctx, s.x, s.y, STONE_R - 7, TEAMS[s.team].color);
  ctx.fillStyle = TEAMS[s.team].dark;
  ctx.fillRect(s.x - 10, s.y - 3, 20, 6);
  circle(ctx, s.x - 5, s.y - 6, 4, 'rgba(255,255,255,0.65)');
  if (s.hitFlash > 0) { ring(ctx, s.x, s.y, STONE_R + 6, 'rgba(255,255,255,0.8)', 3); s.hitFlash -= 0.08; }
  if (isShot) ring(ctx, s.x, s.y, STONE_R + 9, '#ffffff', 2);
}

export function drawAim(ctx, angle, power, spin, charging) {
  const len = 120 + power * 0.55;
  const ex = HACK.x + Math.cos(angle) * len;
  const ey = HACK.y + Math.sin(angle) * len + spin * power * 0.05;
  for (let i = 1; i <= 14; i++) {
    const t = i / 14;
    const px = HACK.x + (ex - HACK.x) * t;
    const py = HACK.y + (ey - HACK.y) * t + spin * 26 * t * t;
    circle(ctx, px, py, 4 - t * 1.5, charging ? 'rgba(215,38,61,0.85)' : 'rgba(40,80,110,0.55)');
  }
  text(ctx, spin > 0 ? 'handle: in-turn ↷ (A/D)' : 'handle: out-turn ↶ (A/D)', HACK.x + 40, HACK.y + 86, 17, '#33566e', 'left');
  // Weight meter.
  ctx.fillStyle = 'rgba(16,35,59,0.85)'; ctx.fillRect(70, 640, 360, 34);
  ctx.fillStyle = power > 340 ? '#d7263d' : power > 240 ? '#f4b41a' : '#3fae6a';
  ctx.fillRect(76, 646, 348 * Math.min(1, power / 430), 22);
  text(ctx, charging ? 'RELEASE TO DELIVER' : 'HOLD SPACE / MOUSE — SET THE WEIGHT', 250, 662, 16, '#ffffff');
}

export function drawBrush(ctx, stone, sweeping, tick) {
  if (!stone || !stone.moving) return;
  const sp = Math.hypot(stone.vx, stone.vy) || 1;
  const bx = stone.x + (stone.vx / sp) * 44;
  const by = stone.y + (stone.vy / sp) * 44 + Math.sin(tick * 0.9) * (sweeping ? 16 : 4);
  line(ctx, bx - 26, by - 20, bx + 10, by + 8, '#7a4a21', 6);
  ctx.fillStyle = sweeping ? '#f4b41a' : '#b08954';
  ctx.fillRect(bx - 4, by - 6, 34, 14);
  for (let i = 0; i < 6; i++) {
    circle(ctx, bx + 30 + i * 7, by + Math.sin(tick + i) * 8, 3, 'rgba(255,255,255,0.75)');
  }
  if (sweeping) text(ctx, 'SWEEP! HARD!', bx + 60, by - 26, 20, '#b97d05');
}

export function drawScoreboard(ctx, match, stones) {
  ctx.fillStyle = 'rgba(10,24,40,0.92)'; ctx.fillRect(70, 618, 1140, 0);
  ctx.fillStyle = '#0d2036'; ctx.fillRect(470, 626, 740, 76);
  ring(ctx, 470, 626, 0, '#000', 0);
  text(ctx, `END ${Math.min(match.end, match.endsTotal)} / ${match.endsTotal}`, 545, 656, 22, '#eaf4fb', 'left');
  const hammerTeam = TEAMS[match.hammer];
  text(ctx, `HAMMER: ${hammerTeam.name}`, 545, 686, 18, hammerTeam.light, 'left');
  for (let t = 0; t < 2; t++) {
    const x = 800 + t * 210;
    circle(ctx, x, 652, 13, TEAMS[t].color);
    text(ctx, `${TEAMS[t].name}  ${match.score[t]}`, x + 24, 660, 26, '#ffffff', 'left');
    for (let i = 0; i < STONES_PER_END; i++) {
      const used = i < match.thrown[t];
      circle(ctx, x + 24 + i * 22, 686, 8, used ? 'rgba(255,255,255,0.18)' : TEAMS[t].color);
    }
  }
  const live = stones.filter(inHouse);
  if (live.length) {
    const best = live.sort((a, b) => distToButton(a) - distToButton(b))[0];
    text(ctx, `SHOT: ${TEAMS[best.team].name}`, 1160, 640, 18, TEAMS[best.team].light, 'right');
  }
  if (match.message) text(ctx, match.message, 640, 610, 22, '#10233b');
}

export function drawBanner(ctx, title, lines) {
  ctx.fillStyle = 'rgba(8,20,36,0.78)'; ctx.fillRect(240, 210, 800, 300);
  ctx.strokeStyle = '#f4b41a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(240, 210); ctx.lineTo(1040, 210); ctx.lineTo(1040, 510); ctx.lineTo(240, 510); ctx.lineTo(240, 210); ctx.stroke();
  text(ctx, title, 640, 292, 46, '#ffffff');
  lines.forEach((ln, i) => text(ctx, ln, 640, 348 + i * 38, 24, '#cfe6f5', 'center', 'normal'));
}
