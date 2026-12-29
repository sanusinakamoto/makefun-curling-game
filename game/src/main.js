// Granite & Ice — game loop, input, turns and staged screenshot scenes.
import { W, H, HACK, HOUSE, MAX_POWER, TEAMS } from './config.js';
import { makeStone, launch, stepPhysics, anyMoving } from './physics.js';
import { newMatch, nextThrower, endFinished, scoreEnd, advanceEnd } from './rules.js';
import { planShot } from './ai.js';
import { drawSheet, drawStone, drawAim, drawBrush, drawScoreboard, drawBanner } from './render.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('rink');
const ctx = canvas.getContext('2d');
let seed = 7;
const rng = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };

let match = newMatch();
let stones = [];
let delivered = null;
let aimAngle = 0, spin = 1, power = 210, charging = false, chargeDir = 1;
let sweeping = false, tick = 0, banner = null, aiTimer = 0, clacked = false;
const keys = {};
let mouse = { x: HOUSE.x, y: HOUSE.y, down: false };

function resetEnd() { stones = []; delivered = null; match.phase = 'aim'; }
function throwStone(team, angle, weight, handle) {
  const s = makeStone(team, HACK.x, HACK.y);
  stones.push(s); delivered = s;
  launch(s, angle, weight, handle);
  match.thrown[team]++;
  match.phase = 'sliding'; clacked = false;
  sfx.deliver();
}

function settle() {
  if (endFinished(match)) {
    const result = scoreEnd(stones);
    const over = advanceEnd(match, result);
    if (result.points) sfx.score(); else sfx.blank();
    if (over) {
      const winner = match.score[0] === match.score[1] ? 'A DRAWN MATCH'
        : match.score[0] > match.score[1] ? 'YOU TAKE THE MATCH!' : 'THE RIVAL TAKES IT';
      banner = { title: winner, lines: [
        `Final score  YOU ${match.score[0]} — ${match.score[1]} RIVAL`,
        match.endScores.map((r, i) => `End ${i + 1}: ${r.points ? TEAMS[r.team].name + ' +' + r.points : 'blank'}`).join('   '),
        'Press R for a rematch',
      ]};
      match.phase = 'over';
    } else {
      banner = { title: result.points ? `${TEAMS[result.team].name} SCORE ${result.points}` : 'BLANK END', lines: [
        `Score  YOU ${match.score[0]} — ${match.score[1]} RIVAL`,
        `${TEAMS[match.hammer].name} hold the hammer in end ${match.end}`,
        'Click or press Space to continue',
      ]};
      match.phase = 'banner';
    }
    return;
  }
  match.phase = 'aim';
}

function update(dt) {
  tick++;
  if (match.phase === 'aim') {
    const thrower = nextThrower(match);
    if (thrower === 1) {
      aiTimer += dt;
      const plan = planShot(stones, match, rng);
      aimAngle = plan.angle; power = plan.power; spin = plan.spin;
      match.message = `Rival skip calls: ${plan.call} — ${plan.note}`;
      if (aiTimer > 1.4) { aiTimer = 0; throwStone(1, plan.angle, plan.power, plan.spin); }
    } else {
      match.message = 'Your stone: aim with mouse, A/D handle, hold to set weight';
      aimAngle = Math.atan2(mouse.y - HACK.y, mouse.x - HACK.x);
      aimAngle = Math.max(-0.32, Math.min(0.32, aimAngle));
      if (charging) {
        power += chargeDir * dt * 300;
        if (power > MAX_POWER) { power = MAX_POWER; chargeDir = -1; }
        if (power < 90) { power = 90; chargeDir = 1; }
      }
    }
  }
  if (match.phase === 'sliding') {
    sweeping = !!(keys['s'] || keys['S'] || mouse.down) && delivered && delivered.team === 0;
    if (sweeping && tick % 18 === 0) sfx.sweep();
    const before = stones.map(s => Math.hypot(s.vx, s.vy));
    stepPhysics(stones, delivered, sweeping, dt);
    if (!clacked && stones.some((s, i) => s !== delivered && before[i] === 0 && Math.hypot(s.vx, s.vy) > 8)) {
      sfx.clack(); clacked = true;
    }
    match.message = sweeping ? 'Sweeping stretches the run and straightens the line'
      : 'Hold S or mouse to sweep';
    if (!anyMoving(stones)) settle();
  }
}

function draw() {
  drawSheet(ctx, tick);
  const live = stones.filter(s => !s.out);
  const shot = live.filter(s => Math.hypot(s.x - HOUSE.x, s.y - HOUSE.y) < 140)
    .sort((a, b) => Math.hypot(a.x - HOUSE.x, a.y - HOUSE.y) - Math.hypot(b.x - HOUSE.x, b.y - HOUSE.y))[0];
  for (const s of stones) if (!s.out) drawStone(ctx, s, s === shot);
  if (match.phase === 'aim') {
    drawStone(ctx, makeStone(nextThrower(match), HACK.x, HACK.y), false);
    drawAim(ctx, aimAngle, power, spin, charging);
  }
  if (match.phase === 'sliding') drawBrush(ctx, delivered, sweeping, tick);
  drawScoreboard(ctx, match, stones);
  if (banner && (match.phase === 'banner' || match.phase === 'over')) drawBanner(ctx, banner.title, banner.lines);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.033, (now - last) / 1000); last = now;
  update(dt); draw();
  requestAnimationFrame(frame);
}

// Staged scenes for screenshots: ?shot=cover|aim|sweep|score
function stage(name) {
  match = newMatch(); match.score = [3, 2]; match.end = 3; match.hammer = 0;
  const put = (team, x, y, trail) => {
    const s = makeStone(team, x, y);
    if (trail) for (let i = 0; i < 60; i++) s.trail.push({ x: HACK.x + (x - HACK.x) * i / 60, y: HACK.y + (y - HACK.y) * i / 60 + Math.sin(i / 9) * 12 });
    stones.push(s); return s;
  };
  put(0, HOUSE.x - 18, HOUSE.y - 30, true);
  put(1, HOUSE.x + 52, HOUSE.y + 44, true);
  put(0, HOUSE.x + 8, HOUSE.y + 66, false);
  put(1, HOUSE.x - 150, HOUSE.y - 8, false);
  put(0, HOUSE.x - 96, HOUSE.y + 92, false);
  match.thrown = [3, 2];
  if (name === 'aim') { match.phase = 'aim'; match.thrown = [2, 2]; aimAngle = -0.03; power = 300; charging = true; }
  if (name === 'cover') {
    match.phase = 'sliding'; match.thrown = [3, 3];
    delivered = put(0, 880, 318, true); delivered.vx = 120; delivered.vy = 6; delivered.moving = true;
    sweeping = true; match.message = 'Sweep it home: hold S to stretch the run';
  }
  if (name === 'sweep') {
    match.phase = 'sliding'; match.thrown = [3, 3];
    delivered = put(0, 760, 330, true); delivered.vx = 150; delivered.vy = -8; delivered.moving = true;
    sweeping = true; match.message = 'Sweeping stretches the run and straightens the line';
  }
  if (name === 'score') {
    match.phase = 'banner'; match.thrown = [6, 6];
    banner = { title: 'YOU SCORE 2', lines: ['Score  YOU 5 — 2 RIVAL', 'RIVAL hold the hammer in end 4', 'Click or press Space to continue'] };
  }
  draw();
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) { stage(shot); }
else {
  addEventListener('mousemove', e => {
    const r = canvas.getBoundingClientRect();
    mouse.x = (e.clientX - r.left) * W / r.width;
    mouse.y = (e.clientY - r.top) * H / r.height;
  });
  addEventListener('mousedown', () => {
    mouse.down = true;
    if (match.phase === 'banner') { banner = null; resetEnd(); }
    else if (match.phase === 'aim' && nextThrower(match) === 0) { charging = true; power = 120; chargeDir = 1; }
  });
  addEventListener('mouseup', () => {
    mouse.down = false;
    if (charging && match.phase === 'aim' && nextThrower(match) === 0) {
      charging = false; throwStone(0, aimAngle, power, spin);
    }
  });
  addEventListener('keydown', e => {
    keys[e.key] = true;
    if (e.key === 'a' || e.key === 'A' || e.key === 'ArrowLeft') spin = -1;
    if (e.key === 'd' || e.key === 'D' || e.key === 'ArrowRight') spin = 1;
    if (e.key === ' ' && match.phase === 'banner') { banner = null; resetEnd(); }
    else if (e.key === ' ' && match.phase === 'aim' && nextThrower(match) === 0 && !charging) {
      charging = true; power = 120; chargeDir = 1;
    }
    if ((e.key === 'r' || e.key === 'R') && match.phase === 'over') {
      match = newMatch(); banner = null; resetEnd();
    }
  });
  addEventListener('keyup', e => {
    keys[e.key] = false;
    if (e.key === ' ' && charging && match.phase === 'aim' && nextThrower(match) === 0) {
      charging = false; throwStone(0, aimAngle, power, spin);
    }
  });
  requestAnimationFrame(frame);
}
