// Finding and marking differences.
//
// A click lands in scene coordinates on either panel; both panels share the
// same coordinate space, so one hit test serves both. Found differences get a
// gold ring with a star badge on both pictures, a hint pulses a wide ring
// around one still-hidden spot, and a wrong click flashes a red cross where
// it landed so the penalty never feels arbitrary.

export function differenceAtPoint(level, x, y) {
  let best = null;
  let bestDistance = Infinity;
  for (const diff of level.differences) {
    const distance = Math.hypot(x - diff.x, y - diff.y);
    if (distance <= diff.r && distance < bestDistance) {
      best = diff;
      bestDistance = distance;
    }
  }
  return best;
}

export function drawFoundMarker(ctx, diff, time, justFoundAge) {
  const pop = justFoundAge < 0.45 ? 1 + Math.sin((justFoundAge / 0.45) * Math.PI) * 0.35 : 1;
  const radius = Math.max(17, diff.r * 0.72) * pop;
  ctx.save();
  ctx.translate(diff.x, diff.y);
  ctx.strokeStyle = 'rgba(20, 16, 40, 0.85)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#ffd23c';
  ctx.lineWidth = 3.6;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.stroke();
  // star badge at the top of the ring
  const bx = radius * 0.72;
  const by = -radius * 0.72;
  ctx.fillStyle = '#ffd23c';
  ctx.strokeStyle = 'rgba(20, 16, 40, 0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 4.4 : 9;
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2 + Math.sin(time * 2) * 0.06;
    const px = bx + Math.cos(a) * r;
    const py = by + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function drawHintRing(ctx, diff, time) {
  const pulse = 1 + Math.sin(time * 6) * 0.12;
  const radius = Math.max(34, diff.r + 14) * pulse;
  ctx.save();
  ctx.translate(diff.x, diff.y);
  ctx.strokeStyle = 'rgba(94, 234, 212, 0.95)';
  ctx.lineWidth = 4;
  ctx.setLineDash([10, 7]);
  ctx.lineDashOffset = -time * 36;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#5eead4';
  ctx.font = '700 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HINT', 0, -radius - 8);
  ctx.restore();
}

export function drawWrongMark(ctx, x, y, age) {
  const alpha = Math.max(0, 1 - age / 0.7);
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = '#ff5d5d';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  const s = 13;
  ctx.beginPath();
  ctx.moveTo(-s, -s);
  ctx.lineTo(s, s);
  ctx.moveTo(s, -s);
  ctx.lineTo(-s, s);
  ctx.stroke();
  ctx.font = '800 17px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ff8a8a';
  ctx.fillText('-5s', 0, -22);
  ctx.restore();
}

export function drawKeyboardCursor(ctx, x, y, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.6;
  const gap = 7 + Math.sin(time * 5) * 1.6;
  const len = 11;
  ctx.beginPath();
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    ctx.moveTo(dx * gap, dy * gap);
    ctx.lineTo(dx * (gap + len), dy * (gap + len));
  }
  ctx.stroke();
  ctx.fillStyle = '#ffd23c';
  ctx.beginPath();
  ctx.arc(0, 0, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
