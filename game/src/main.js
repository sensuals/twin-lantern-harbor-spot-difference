// The Cat Saw It Twice — boot, render loop and screen overlays.
//
// Each panel is painted to its own offscreen canvas (the left picture plain,
// the right with every difference flipped), then composited with markers, the
// hint ring, wrong-click crosses, the keyboard cursor and the magnifier lens.
// The menu, pause, win and time-up screens are translucent cards over the
// live twin pictures, so the game is recognisable in every frame.

import { PANEL_WIDTH, PANEL_HEIGHT, LEVELS } from './scenes.js';
import { paintScenePanel } from './scene-art.js';
import {
  drawFoundMarker, drawHintRing, drawWrongMark, drawKeyboardCursor,
} from './differences.js';
import {
  createGame, startLevel, markAtPoint, useHint, togglePause, tickGame,
  remainingCount, formatClock, loadBestScores,
} from './game-state.js';
import {
  VIEW_WIDTH, VIEW_HEIGHT, PANEL_LEFT, PANEL_RIGHT, drawHud, drawFooter, drawPanelFrame,
} from './hud.js';
import { createInputState, attachInput, panelAtPoint, lensIsOn } from './input.js';
import { unlockAudio, toggleMuted, playClick } from './audio.js';
import { applyShotState } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const game = createGame();
const input = createInputState();

const panelCanvases = {
  left: document.createElement('canvas'),
  right: document.createElement('canvas'),
};
for (const panel of Object.values(panelCanvases)) {
  panel.width = PANEL_WIDTH;
  panel.height = PANEL_HEIGHT;
}

const shotName = new URLSearchParams(location.search).get('shot');
const frozenNow = shotName ? applyShotState(game, shotName) : null;
if (!shotName) startLevel(game, 0), game.screen = 'menu';

let clock = frozenNow ?? 0;
let lastTimestamp = null;

const actions = {
  unlockAudio,
  mark(x, y) {
    if (game.screen === 'menu') {
      startLevel(game, game.levelIndex);
      return;
    }
    if (game.screen === 'won' || game.screen === 'lost') return;
    markAtPoint(game, x, y, clock);
  },
  pressButton(id) {
    unlockAudio();
    if (id === 'hint') useHint(game, clock);
    else if (id === 'lens') {
      input.lensToggled = !input.lensToggled;
      playClick();
    } else if (id === 'pause') {
      togglePause(game);
      playClick();
    }
  },
  chooseScene(index) {
    unlockAudio();
    playClick();
    startLevel(game, index);
  },
  restartScene() {
    startLevel(game, game.levelIndex);
  },
  toggleSound() {
    toggleMuted();
  },
  tapOutsidePanels() {
    if (game.screen === 'menu') startLevel(game, game.levelIndex);
  },
};
attachInput(canvas, input, actions);

function paintPanel(side, time) {
  const panelCtx = panelCanvases[side].getContext('2d');
  const changed = side === 'right'
    ? new Set(game.level.differences.map((d) => d.id))
    : new Set();
  paintScenePanel(panelCtx, game.level, changed, time);
  for (const diff of game.level.differences) {
    if (game.foundIds.has(diff.id)) {
      drawFoundMarker(panelCtx, diff, time, time - (game.foundAt.get(diff.id) ?? time));
    }
  }
  if (game.hintDiffId) {
    const hinted = game.level.differences.find((d) => d.id === game.hintDiffId);
    if (hinted) drawHintRing(panelCtx, hinted, time);
  }
  for (const mark of game.wrongMarks) {
    drawWrongMark(panelCtx, mark.x, mark.y, time - mark.at);
  }
  if (input.cursor.visible && input.cursor.panel === side && game.screen === 'playing') {
    drawKeyboardCursor(panelCtx, input.cursor.x, input.cursor.y, time);
  }
}

function drawLens(time) {
  if (!lensIsOn(input) || !input.mouse.inside || game.screen !== 'playing') return;
  const hit = panelAtPoint(input.mouse.x, input.mouse.y);
  if (!hit) return;
  const radius = 86;
  const zoom = 1.9;
  ctx.save();
  ctx.beginPath();
  ctx.arc(input.mouse.x, input.mouse.y, radius, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = '#10142b';
  ctx.fillRect(input.mouse.x - radius, input.mouse.y - radius, radius * 2, radius * 2);
  ctx.drawImage(
    panelCanvases[hit.panel],
    hit.sceneX - radius / zoom, hit.sceneY - radius / zoom,
    (radius * 2) / zoom, (radius * 2) / zoom,
    input.mouse.x - radius, input.mouse.y - radius, radius * 2, radius * 2,
  );
  ctx.restore();
  ctx.strokeStyle = '#ffd23c';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(input.mouse.x, input.mouse.y, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#8c5a33';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(input.mouse.x + radius * 0.72, input.mouse.y + radius * 0.72);
  ctx.lineTo(input.mouse.x + radius * 0.72 + 34, input.mouse.y + radius * 0.72 + 34);
  ctx.stroke();
  void time;
}

function card(x, y, w, h) {
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
  ctx.shadowBlur = 26;
  ctx.shadowOffsetY = 8;
  ctx.fillStyle = 'rgba(20, 24, 52, 0.94)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 18);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgba(255, 216, 115, 0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 18);
  ctx.stroke();
}

function drawMenuOverlay() {
  ctx.fillStyle = 'rgba(10, 13, 32, 0.45)';
  ctx.fillRect(0, 72, VIEW_WIDTH, 378);
  card(390, 92, 500, 332);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd873';
  ctx.font = '900 37px system-ui, sans-serif';
  ctx.fillText('The Cat Saw It Twice', 640, 146);
  ctx.fillStyle = '#ffeecb';
  ctx.font = '600 17px system-ui, sans-serif';
  ctx.fillText('Two pictures. A handful of quiet lies.', 640, 174);
  ctx.fillText('Find every difference before the lantern timer dies.', 640, 198);
  const best = loadBestScores();
  LEVELS.forEach((level, i) => {
    const y = 216 + i * 44;
    ctx.fillStyle = i === game.levelIndex ? '#ffd23c' : '#2c3563';
    ctx.beginPath();
    ctx.roundRect(470, y, 340, 38, 10);
    ctx.fill();
    ctx.fillStyle = i === game.levelIndex ? '#241d33' : '#ffeecb';
    ctx.font = '800 16px system-ui, sans-serif';
    const bestText = best[level.id] ? ` · best ${best[level.id]}` : '';
    ctx.fillText(`${i + 1} · ${level.name} — ${level.differences.length} differences${bestText}`, 640, y + 25);
  });
  ctx.fillStyle = '#b9c2e8';
  ctx.font = '600 14px system-ui, sans-serif';
  ctx.fillText('Click a scene, or press 1 · 2 · 3 · 4. Wrong clicks cost 5 seconds.', 640, 408);
}

function drawPausedOverlay() {
  ctx.fillStyle = 'rgba(10, 13, 32, 0.55)';
  ctx.fillRect(0, 72, VIEW_WIDTH, 378);
  card(490, 176, 300, 150);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd873';
  ctx.font = '900 38px system-ui, sans-serif';
  ctx.fillText('Paused', 640, 238);
  ctx.fillStyle = '#ffeecb';
  ctx.font = '600 16px system-ui, sans-serif';
  ctx.fillText(`${remainingCount(game)} still hiding · ${formatClock(game.timeLeft)} left`, 640, 270);
  ctx.fillText('Press P or Resume to keep hunting.', 640, 296);
}

function drawWonOverlay() {
  ctx.fillStyle = 'rgba(10, 13, 32, 0.38)';
  ctx.fillRect(0, 72, VIEW_WIDTH, 378);
  card(415, 116, 450, 288);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd873';
  ctx.font = '900 33px system-ui, sans-serif';
  ctx.fillText('Every difference found!', 640, 168);
  for (let i = 0; i < 3; i++) {
    const x = 580 + i * 60;
    ctx.fillStyle = i < game.stars ? '#ffd23c' : 'rgba(185, 194, 232, 0.3)';
    ctx.beginPath();
    for (let p = 0; p < 10; p++) {
      const r = p % 2 ? 11 : 25;
      const a = (p / 10) * Math.PI * 2 - Math.PI / 2;
      const px = x + Math.cos(a) * r;
      const py = 212 + Math.sin(a) * r;
      if (p === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 24px system-ui, sans-serif';
  ctx.fillText(`Score ${game.score} · best ${game.bestScore}`, 640, 272);
  ctx.fillStyle = '#b9c2e8';
  ctx.font = '600 16px system-ui, sans-serif';
  ctx.fillText(
    `${game.level.name} cleared with ${formatClock(game.timeLeft)} to spare · best streak x${game.bestStreak}`,
    640, 300,
  );
  ctx.fillText(
    game.levelIndex < LEVELS.length - 1
      ? `Press ${game.levelIndex + 2} for ${LEVELS[game.levelIndex + 1].name}, or R to replay.`
      : 'Press R to replay, or 1 to return to the harbor.',
    640, 330,
  );
  ctx.fillStyle = '#ffeecb';
  ctx.font = '600 14px system-ui, sans-serif';
  ctx.fillText(game.lastFoundLabel ? `Last find: ${game.lastFoundLabel}` : '', 640, 362);
}

function drawLostOverlay() {
  ctx.fillStyle = 'rgba(24, 10, 24, 0.5)';
  ctx.fillRect(0, 72, VIEW_WIDTH, 378);
  card(440, 150, 400, 210);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ff8a8a';
  ctx.font = '900 38px system-ui, sans-serif';
  ctx.fillText('The lantern went out', 640, 214);
  ctx.fillStyle = '#ffeecb';
  ctx.font = '600 17px system-ui, sans-serif';
  ctx.fillText(
    `${remainingCount(game)} difference${remainingCount(game) === 1 ? '' : 's'} still hiding in ${game.level.name}.`,
    640, 250,
  );
  ctx.fillText(`Score ${game.score} · found ${game.foundIds.size} of ${game.level.differences.length}`, 640, 280);
  ctx.fillStyle = '#b9c2e8';
  ctx.font = '600 15px system-ui, sans-serif';
  ctx.fillText('Press R to relight and try again.', 640, 318);
}

function render(time) {
  ctx.fillStyle = '#10142b';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  paintPanel('left', time);
  paintPanel('right', time);
  const shake = time < game.shakeUntil ? Math.sin(time * 90) * 3 : 0;
  drawPanelFrame(ctx, PANEL_LEFT, 'ORIGINAL');
  drawPanelFrame(ctx, PANEL_RIGHT, 'TWIN');
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(PANEL_LEFT.x, PANEL_LEFT.y, PANEL_WIDTH, PANEL_HEIGHT, 10);
  ctx.clip();
  ctx.drawImage(panelCanvases.left, PANEL_LEFT.x + shake, PANEL_LEFT.y);
  ctx.restore();
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(PANEL_RIGHT.x, PANEL_RIGHT.y, PANEL_WIDTH, PANEL_HEIGHT, 10);
  ctx.clip();
  ctx.drawImage(panelCanvases.right, PANEL_RIGHT.x - shake, PANEL_RIGHT.y);
  ctx.restore();
  for (const [origin, label] of [[PANEL_LEFT, 'ORIGINAL'], [PANEL_RIGHT, 'TWIN']]) {
    ctx.fillStyle = 'rgba(13, 17, 40, 0.82)';
    ctx.beginPath();
    ctx.roundRect(origin.x + 10, origin.y + 10, 86, 24, 8);
    ctx.fill();
    ctx.fillStyle = '#ffeecb';
    ctx.font = '800 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, origin.x + 53, origin.y + 26);
  }
  drawLens(time);
  drawHud(ctx, game, lensIsOn(input));
  drawFooter(ctx, game, time);
  if (game.screen === 'menu') drawMenuOverlay();
  else if (game.screen === 'paused') drawPausedOverlay();
  else if (game.screen === 'won') drawWonOverlay();
  else if (game.screen === 'lost') drawLostOverlay();
}

function frame(timestamp) {
  if (lastTimestamp === null) lastTimestamp = timestamp;
  const dt = Math.min(0.05, (timestamp - lastTimestamp) / 1000);
  lastTimestamp = timestamp;
  if (frozenNow === null) {
    clock += dt;
    tickGame(game, dt, clock);
  }
  render(clock);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// A small handle for automated play-tests: state in, marks through the same
// path a click takes.
window.__twinLantern = { game, actions, input };
