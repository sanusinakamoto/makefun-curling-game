// Stone physics: ice friction, handle curl, sweeping, elastic take-outs.
import { FRICTION, SWEEP_FRICTION, CURL, STONE_R, SHEET } from './config.js';

export function makeStone(team, x, y) {
  return { team, x, y, vx: 0, vy: 0, spin: 1, moving: false, out: false, trail: [] };
}

export function launch(stone, angle, power, spin) {
  stone.vx = Math.cos(angle) * power;
  stone.vy = Math.sin(angle) * power;
  stone.spin = spin;
  stone.moving = true;
}

export function speedOf(s) { return Math.hypot(s.vx, s.vy); }

// Advance every stone one step. `sweeping` only helps the delivered stone.
export function stepPhysics(stones, delivered, sweeping, dt) {
  for (const s of stones) {
    if (!s.moving || s.out) continue;
    const speed = speedOf(s);
    if (speed < 2.2) { s.vx = 0; s.vy = 0; s.moving = false; continue; }
    const drag = (s === delivered && sweeping) ? SWEEP_FRICTION : FRICTION;
    const ux = s.vx / speed, uy = s.vy / speed;
    // Curl: rotation bends the line sideways, stronger as the stone slows.
    // Sweeping straightens the line while it stretches the run.
    const bend = CURL * s.spin * (s === delivered && sweeping ? 0.35 : 1) * (60 / (speed + 60));
    s.vx += (-uy * bend - ux * drag) * dt;
    s.vy += (ux * bend - uy * drag) * dt;
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.trail.push({ x: s.x, y: s.y });
    if (s.trail.length > 90) s.trail.shift();
    if (s.x < SHEET.x - 30 || s.x > SHEET.x + SHEET.w + 30 ||
        s.y < SHEET.y - 14 || s.y > SHEET.y + SHEET.h + 14) {
      s.out = true; s.moving = false;
    }
  }
  collide(stones);
}

function collide(stones) {
  for (let i = 0; i < stones.length; i++) {
    for (let j = i + 1; j < stones.length; j++) {
      const a = stones[i], b = stones[j];
      if (a.out || b.out) continue;
      const dx = b.x - a.x, dy = b.y - a.y;
      const dist = Math.hypot(dx, dy);
      const min = STONE_R * 2;
      if (dist === 0 || dist >= min) continue;
      const nx = dx / dist, ny = dy / dist;
      const overlap = (min - dist) / 2;
      a.x -= nx * overlap; a.y -= ny * overlap;
      b.x += nx * overlap; b.y += ny * overlap;
      const rel = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
      if (rel <= 0) continue;
      const impulse = rel * 0.96; // granite on granite: lively, slight loss
      a.vx -= impulse * nx; a.vy -= impulse * ny;
      b.vx += impulse * nx; b.vy += impulse * ny;
      a.moving = speedOf(a) > 2.2;
      b.moving = speedOf(b) > 2.2;
      a.hitFlash = 1; b.hitFlash = 1;
    }
  }
}

export function anyMoving(stones) { return stones.some(s => s.moving && !s.out); }
