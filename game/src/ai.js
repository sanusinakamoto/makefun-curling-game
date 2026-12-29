// Rival skip: picks draws, guards and take-outs by reading the house.
import { HOUSE, HACK, FRICTION, CURL } from './config.js';
import { scoreEnd, shotStone, distToButton } from './rules.js';

// Speed that stops near `dist` under ice drag, with a little extra for curl.
function weightFor(dist) { return Math.sqrt(2 * FRICTION * dist) * 1.04; }

function aimAt(tx, ty, spin) {
  // Allow for the bend: start the line off-target opposite the curl.
  const dx = tx - HACK.x, dy = ty - HACK.y;
  const dist = Math.hypot(dx, dy);
  const drift = spin * CURL * 2.1;
  return { angle: Math.atan2(dy - drift, dx), power: weightFor(dist), spin };
}

export function planShot(stones, match, rng) {
  const shot = shotStone(stones);
  const mine = 1;
  const lastStone = match.thrown[0] + match.thrown[1] === 11;
  const err = () => (rng() - 0.5) * 0.016;
  const wobble = () => 1 + (rng() - 0.5) * 0.07;
  let plan;
  if (shot && shot.team !== mine && distToButton(shot) < 70) {
    // Take-out weight on the shot stone, peeling it out of the house.
    plan = aimAt(shot.x, shot.y, shot.y > HOUSE.y ? -1 : 1);
    plan.power *= 1.38;
    plan.call = 'TAKE-OUT';
  } else if (shot && shot.team === mine && !lastStone) {
    // Guard the shot stone with a centre guard short of the house.
    plan = aimAt(HOUSE.x - 190, HOUSE.y + (rng() - 0.5) * 30, rng() < 0.5 ? 1 : -1);
    plan.call = 'GUARD';
  } else {
    // Draw to the button, or freeze onto a rival stone sitting shot.
    const target = shot && shot.team !== mine
      ? { x: shot.x - 38, y: shot.y }
      : { x: HOUSE.x + (rng() - 0.5) * 36, y: HOUSE.y + (rng() - 0.5) * 36 };
    plan = aimAt(target.x, target.y, rng() < 0.5 ? 1 : -1);
    plan.call = lastStone ? 'HAMMER DRAW' : 'DRAW';
  }
  plan.angle += err();
  plan.power *= wobble();
  const standing = scoreEnd(stones);
  plan.note = standing.team === mine ? 'protecting shot' : 'chasing the end';
  return plan;
}
