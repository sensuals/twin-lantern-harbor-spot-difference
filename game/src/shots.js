// Deterministic screenshot states, reached with ?shot=<name>.
//
// The screenshots that hand this game in are real renders of these states:
// the cover is a Night Market hunt mid-flight (four found, five still hiding,
// a hint ring pulsing, the timer draining), then the harbor opening, the
// observatory at its hardest, and the win screen with every marker placed.
// Each state also freezes the ambient clock so a re-render is byte-identical.

import { startLevel } from './game-state.js';

export const SHOT_NAMES = ['cover', 'harbor', 'garden', 'win'];

function markFound(game, ids, now) {
  ids.forEach((id, i) => {
    game.foundIds.add(id);
    game.foundAt.set(id, now - 2 - i);
  });
}

export function applyShotState(game, name) {
  const now = 100;
  if (name === 'cover') {
    startLevel(game, 1);
    markFound(game, ['awning-stripes', 'sign-lantern', 'melon-count', 'umbrella-dots'], now);
    game.score = 475;
    game.streak = 4;
    game.bestStreak = 4;
    game.timeLeft = 72;
    game.hintsLeft = 2;
    game.hintsUsed = 1;
    game.hintDiffId = 'fish-sign';
    game.hintUntil = now + 999;
    game.message = 'The umbrella lost its dots  +175';
    game.messageUntil = now + 999;
    return now;
  }
  if (name === 'harbor') {
    startLevel(game, 0);
    markFound(game, ['lantern-color'], now);
    game.score = 100;
    game.streak = 1;
    game.timeLeft = 154;
    game.message = 'One lantern changed its colour  +100';
    game.messageUntil = now + 999;
    return now;
  }
  if (name === 'garden') {
    startLevel(game, 2);
    markFound(game, ['owl-eyes', 'pond-moon', 'rose-color'], now);
    game.score = 350;
    game.streak = 3;
    game.bestStreak = 3;
    game.timeLeft = 121;
    game.hintsLeft = 2;
    game.hintsUsed = 1;
    game.hintDiffId = 'gate-lantern';
    game.hintUntil = now + 999;
    game.message = 'The roses traded red for gold  +150';
    game.messageUntil = now + 999;
    return now;
  }
  if (name === 'bakery') {
    startLevel(game, 3);
    markFound(game, ['clock-hands', 'oven-glow', 'cat-scarf', 'sign-letter'], now);
    game.score = 475;
    game.streak = 4;
    game.bestStreak = 4;
    game.timeLeft = 168;
    game.hintsLeft = 2;
    game.hintsUsed = 1;
    game.hintDiffId = 'plant-flower';
    game.hintUntil = now + 999;
    game.message = 'The bakery cat lost its scarf  +175';
    game.messageUntil = now + 999;
    return now;
  }
  if (name === 'win') {
    startLevel(game, 1);
    markFound(game, game.level.differences.map((d) => d.id), now);
    game.screen = 'won';
    game.score = 1860;
    game.bestScore = 1860;
    game.streak = 9;
    game.bestStreak = 9;
    game.timeLeft = 96;
    game.stars = 3;
    game.hintsLeft = 1;
    game.message = '';
    game.messageUntil = 0;
    return now;
  }
  return null;
}
