// The game state machine: menu, playing, paused, won, lost.
//
// One state object holds everything the HUD and panels draw from, so a
// screenshot state, a keyboard mark and a mouse click all travel the same
// path. Scoring rewards streaks (each find in a row is worth more) and speed
// (leftover seconds turn into points and stars at the win screen). A wrong
// click costs five seconds and breaks the streak; hints are limited per
// scene and pulse one remaining difference for a few seconds.

import { LEVELS, levelByIndex } from './scenes.js';
import { differenceAtPoint } from './differences.js';
import {
  playFoundChime, playWrongThud, playHintSparkle, playWinArpeggio, playLoseTone,
} from './audio.js';

export const WRONG_CLICK_PENALTY_SECONDS = 5;
export const HINT_PULSE_SECONDS = 2.6;

const BEST_KEY = 'twin-lantern-harbor-best';

export function loadBestScores() {
  try {
    return JSON.parse(localStorage.getItem(BEST_KEY) || '{}');
  } catch {
    return {};
  }
}

function saveBestScore(levelId, score) {
  const best = loadBestScores();
  if (!best[levelId] || score > best[levelId]) {
    best[levelId] = score;
    try {
      localStorage.setItem(BEST_KEY, JSON.stringify(best));
    } catch {
      // Private browsing may refuse storage; the game plays on without it.
    }
  }
  return best[levelId];
}

export function createGame() {
  return {
    screen: 'menu',
    levelIndex: 0,
    level: LEVELS[0],
    foundIds: new Set(),
    foundAt: new Map(),
    wrongMarks: [],
    hintDiffId: null,
    hintUntil: 0,
    hintsLeft: LEVELS[0].hints,
    timeLeft: LEVELS[0].timeSeconds,
    score: 0,
    streak: 0,
    bestStreak: 0,
    mistakes: 0,
    hintsUsed: 0,
    elapsed: 0,
    shakeUntil: 0,
    lastFoundLabel: '',
    stars: 0,
    bestScore: 0,
    message: '',
    messageUntil: 0,
  };
}

export function startLevel(game, levelIndex) {
  game.levelIndex = levelIndex;
  game.level = levelByIndex(levelIndex);
  game.screen = 'playing';
  game.foundIds = new Set();
  game.foundAt = new Map();
  game.wrongMarks = [];
  game.hintDiffId = null;
  game.hintUntil = 0;
  game.hintsLeft = game.level.hints;
  game.timeLeft = game.level.timeSeconds;
  game.score = 0;
  game.streak = 0;
  game.bestStreak = 0;
  game.mistakes = 0;
  game.hintsUsed = 0;
  game.elapsed = 0;
  game.lastFoundLabel = '';
  game.stars = 0;
  game.message = game.level.tagline;
  game.messageUntil = 4.2;
}

export function remainingCount(game) {
  return game.level.differences.length - game.foundIds.size;
}

export function markAtPoint(game, x, y, now) {
  if (game.screen !== 'playing') return 'ignored';
  const diff = differenceAtPoint(game.level, x, y);
  if (diff && !game.foundIds.has(diff.id)) {
    game.foundIds.add(diff.id);
    game.foundAt.set(diff.id, now);
    game.streak += 1;
    game.bestStreak = Math.max(game.bestStreak, game.streak);
    const points = 100 + (game.streak - 1) * 25;
    game.score += points;
    game.lastFoundLabel = diff.label;
    game.message = `${diff.label}  +${points}`;
    game.messageUntil = now + 2.6;
    if (game.hintDiffId === diff.id) game.hintDiffId = null;
    playFoundChime(game.streak);
    if (remainingCount(game) === 0) winLevel(game);
    return 'found';
  }
  if (diff) return 'already';
  game.mistakes += 1;
  game.streak = 0;
  game.timeLeft = Math.max(0, game.timeLeft - WRONG_CLICK_PENALTY_SECONDS);
  game.wrongMarks.push({ x, y, at: now });
  game.shakeUntil = now + 0.32;
  game.message = `Not there. The lantern timer loses ${WRONG_CLICK_PENALTY_SECONDS} seconds.`;
  game.messageUntil = now + 2.2;
  playWrongThud();
  if (game.timeLeft <= 0) loseLevel(game);
  return 'wrong';
}

export function useHint(game, now) {
  if (game.screen !== 'playing' || game.hintsLeft <= 0) return false;
  const remaining = game.level.differences.filter((d) => !game.foundIds.has(d.id));
  if (remaining.length === 0) return false;
  const pick = remaining[Math.floor(Math.random() * remaining.length)];
  game.hintDiffId = pick.id;
  game.hintUntil = now + HINT_PULSE_SECONDS;
  game.hintsLeft -= 1;
  game.hintsUsed += 1;
  game.streak = 0;
  playHintSparkle();
  return true;
}

function winLevel(game) {
  const timeBonus = Math.round(game.timeLeft) * 5;
  game.score += timeBonus;
  const total = game.level.timeSeconds;
  const fractionLeft = game.timeLeft / total;
  game.stars = fractionLeft > 0.45 && game.mistakes <= 2 ? 3 : fractionLeft > 0.22 ? 2 : 1;
  game.bestScore = saveBestScore(game.level.id, game.score);
  game.screen = 'won';
  playWinArpeggio();
}

function loseLevel(game) {
  game.screen = 'lost';
  playLoseTone();
}

export function togglePause(game) {
  if (game.screen === 'playing') game.screen = 'paused';
  else if (game.screen === 'paused') game.screen = 'playing';
}

export function tickGame(game, dt, now) {
  game.elapsed += dt;
  game.wrongMarks = game.wrongMarks.filter((m) => now - m.at < 0.75);
  if (game.hintDiffId && now > game.hintUntil) game.hintDiffId = null;
  if (game.screen !== 'playing') return;
  game.timeLeft -= dt;
  if (game.timeLeft <= 0) {
    game.timeLeft = 0;
    loseLevel(game);
  }
}

export function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}
