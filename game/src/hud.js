// The heads-up display: title, remaining counter, lantern timer, score and
// the buttons a player can click (hint, lens, pause, sound, scene tabs).
//
// The counter of differences still hiding is the biggest number on screen,
// dead centre, with a pip for every difference so progress reads at a glance
// even in a thumbnail. The timer bar drains amber to red and the clock turns
// red under thirty seconds, so time pressure is visible in any single frame.

import { LEVELS } from './scenes.js';
import { remainingCount, formatClock } from './game-state.js';
import { isMuted } from './audio.js';

export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 480;
export const PANEL_LEFT = { x: 24, y: 76 };
export const PANEL_RIGHT = { x: 660, y: 76 };
export const HUD_HEIGHT = 72;

export const BUTTONS = [
  { id: 'hint', x: 986, y: 16, w: 118, h: 44, label: 'Hint' },
  { id: 'lens', x: 1112, y: 16, w: 66, h: 44, label: 'Lens' },
  { id: 'pause', x: 1186, y: 16, w: 70, h: 44, label: 'Pause' },
];

export function buttonAtPoint(x, y) {
  return BUTTONS.find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) ?? null;
}

export function sceneTabAtPoint(x, y) {
  for (let i = 0; i < LEVELS.length; i++) {
    const tx = 24 + i * 136;
    if (x >= tx && x <= tx + 128 && y >= 450 && y <= 479) return i;
  }
  return -1;
}

function roundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawHud(ctx, game, lensOn) {
  const bar = ctx.createLinearGradient(0, 0, 0, HUD_HEIGHT);
  bar.addColorStop(0, '#232a52');
  bar.addColorStop(1, '#171c3d');
  ctx.fillStyle = bar;
  ctx.fillRect(0, 0, VIEW_WIDTH, HUD_HEIGHT);
  ctx.fillStyle = 'rgba(255, 210, 60, 0.5)';
  ctx.fillRect(0, HUD_HEIGHT - 2, VIEW_WIDTH, 2);

  // title and scene name
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd873';
  ctx.font = '800 25px system-ui, sans-serif';
  ctx.fillText('Twin Lantern Harbor', 24, 34);
  ctx.fillStyle = '#b9c2e8';
  ctx.font = '600 15px system-ui, sans-serif';
  ctx.fillText(`Spot the difference · ${game.level.name}`, 24, 58);

  // remaining counter, centre stage
  const remaining = remainingCount(game);
  const total = game.level.differences.length;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 44px system-ui, sans-serif';
  ctx.fillText(String(remaining), 600, 50);
  ctx.fillStyle = '#ffd873';
  ctx.font = '800 17px system-ui, sans-serif';
  ctx.fillText(remaining === 1 ? 'LEFT' : 'LEFT', 648, 50);
  ctx.font = '600 12px system-ui, sans-serif';
  ctx.fillStyle = '#b9c2e8';
  ctx.fillText(`of ${total} differences`, 622, 68);
  // progress pips
  const pipGap = 17;
  const pipStart = 622 - ((total - 1) * pipGap) / 2;
  for (let i = 0; i < total; i++) {
    ctx.fillStyle = i < game.foundIds.size ? '#ffd23c' : 'rgba(185, 194, 232, 0.35)';
    ctx.beginPath();
    ctx.arc(pipStart + i * pipGap, 14, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  // timer
  const fraction = Math.max(0, game.timeLeft / game.level.timeSeconds);
  const urgent = game.timeLeft <= 30 && game.screen === 'playing';
  ctx.textAlign = 'left';
  ctx.fillStyle = urgent ? '#ff8a8a' : '#ffffff';
  ctx.font = '800 27px system-ui, sans-serif';
  ctx.fillText(formatClock(game.timeLeft), 716, 38);
  ctx.fillStyle = 'rgba(185, 194, 232, 0.3)';
  roundedRect(ctx, 716, 48, 150, 10, 5);
  ctx.fill();
  ctx.fillStyle = urgent ? '#ff5d5d' : fraction > 0.45 ? '#ffb84d' : '#ff8a5d';
  if (fraction > 0) {
    roundedRect(ctx, 716, 48, Math.max(10, 150 * fraction), 10, 5);
    ctx.fill();
  }
  ctx.fillStyle = '#b9c2e8';
  ctx.font = '600 12px system-ui, sans-serif';
  ctx.fillText('lantern timer', 716, 70);

  // score and streak
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 24px system-ui, sans-serif';
  ctx.fillText(String(game.score), 884, 38);
  ctx.fillStyle = '#b9c2e8';
  ctx.font = '600 12px system-ui, sans-serif';
  ctx.fillText(game.streak >= 2 ? `score · streak x${game.streak}` : 'score', 884, 58);
  if (game.streak >= 2) {
    ctx.fillStyle = '#ff9d3c';
    ctx.font = '800 15px system-ui, sans-serif';
    ctx.fillText('★'.repeat(Math.min(5, game.streak)), 884, 72);
  }

  // buttons
  for (const button of BUTTONS) {
    const active = (button.id === 'lens' && lensOn) || (button.id === 'pause' && game.screen === 'paused');
    const disabled = button.id === 'hint' && game.hintsLeft <= 0;
    ctx.fillStyle = active ? '#ffd23c' : disabled ? 'rgba(60, 68, 110, 0.7)' : '#2c3563';
    roundedRect(ctx, button.x, button.y, button.w, button.h, 10);
    ctx.fill();
    ctx.strokeStyle = active ? '#ffe9a8' : 'rgba(255, 216, 115, 0.55)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = active ? '#241d33' : disabled ? '#8a94b8' : '#ffeecb';
    ctx.font = '800 16px system-ui, sans-serif';
    ctx.textAlign = 'center';
    const label = button.id === 'hint'
      ? `Hint ×${game.hintsLeft}`
      : button.id === 'pause' && game.screen === 'paused' ? 'Resume' : button.label;
    ctx.fillText(label, button.x + button.w / 2, button.y + 28);
  }
  if (isMuted()) {
    ctx.fillStyle = '#8a94b8';
    ctx.font = '600 12px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('sound off (M)', 1256, 72);
  }
}

export function drawFooter(ctx, game, now) {
  ctx.fillStyle = '#12172f';
  ctx.fillRect(0, 450, VIEW_WIDTH, 30);
  // scene tabs
  LEVELS.forEach((level, i) => {
    const tx = 24 + i * 136;
    const active = i === game.levelIndex;
    ctx.fillStyle = active ? '#ffd23c' : '#232a52';
    roundedRect(ctx, tx, 453, 128, 24, 8);
    ctx.fill();
    ctx.fillStyle = active ? '#241d33' : '#b9c2e8';
    ctx.font = '700 12.5px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${i + 1} · ${level.name.split(' ')[0]} ×${level.differences.length}`, tx + 64, 469);
  });
  // message line
  ctx.textAlign = 'left';
  if (game.message && now < game.messageUntil) {
    ctx.fillStyle = '#ffeecb';
    ctx.font = '600 15px system-ui, sans-serif';
    ctx.fillText(game.message, 446, 470);
  } else {
    ctx.fillStyle = '#8a94b8';
    ctx.font = '600 13px system-ui, sans-serif';
    ctx.fillText('Click either picture · Shift = magnifier · H = hint · Arrows + Enter = keyboard · P = pause', 446, 470);
  }
}

export function drawPanelFrame(ctx, origin, label) {
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;
  ctx.fillStyle = '#0d1128';
  roundedRect(ctx, origin.x - 4, origin.y - 4, 604, 380, 14);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgba(255, 216, 115, 0.65)';
  ctx.lineWidth = 2;
  roundedRect(ctx, origin.x - 4, origin.y - 4, 604, 380, 14);
  ctx.stroke();
  ctx.fillStyle = 'rgba(13, 17, 40, 0.82)';
  roundedRect(ctx, origin.x + 10, origin.y + 10, 86, 24, 8);
  ctx.fill();
  ctx.fillStyle = '#ffeecb';
  ctx.font = '800 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, origin.x + 53, origin.y + 26);
}
