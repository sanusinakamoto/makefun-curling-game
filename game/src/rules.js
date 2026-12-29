// Curling rules: ends, hammer, shot order and scoring the house.
import { HOUSE, STONE_R, STONES_PER_END, ENDS } from './config.js';

export function newMatch() {
  return {
    end: 1, endsTotal: ENDS, score: [0, 0], endScores: [],
    hammer: 1, // rival throws last in end 1: you must steal or force
    thrown: [0, 0], turn: 0, phase: 'aim', message: '',
  };
}

// Hammer team throws last, so the other team leads off each end.
export function nextThrower(match) {
  const lead = 1 - match.hammer;
  const total = match.thrown[0] + match.thrown[1];
  return total % 2 === 0 ? lead : match.hammer;
}

export function endFinished(match) {
  return match.thrown[0] >= STONES_PER_END && match.thrown[1] >= STONES_PER_END;
}

export function distToButton(s) { return Math.hypot(s.x - HOUSE.x, s.y - HOUSE.y); }

export function inHouse(s) { return !s.out && distToButton(s) <= HOUSE.r + STONE_R; }

// Only the team holding shot scores: one point per stone closer than the
// opponent's best. Returns {team, points} or a blank end {team:-1, points:0}.
export function scoreEnd(stones) {
  const live = stones.filter(inHouse).sort((a, b) => distToButton(a) - distToButton(b));
  if (!live.length) return { team: -1, points: 0 };
  const holder = live[0].team;
  let points = 0;
  for (const s of live) {
    if (s.team !== holder) break;
    points++;
  }
  return { team: holder, points };
}

export function shotStone(stones) {
  const live = stones.filter(inHouse).sort((a, b) => distToButton(a) - distToButton(b));
  return live[0] || null;
}

// Loser of an end takes hammer next end; a blank end keeps it where it is.
export function advanceEnd(match, result) {
  match.endScores.push(result);
  if (result.team >= 0) {
    match.score[result.team] += result.points;
    match.hammer = 1 - result.team;
  }
  match.end++;
  match.thrown = [0, 0];
  return match.end > match.endsTotal;
}
