// Hand-drawn scene art for the twin panels.
//
// Every scene is painted from plain canvas shapes in one warm storybook style:
// deep indigo skies, amber lantern light, teal shadows. A scene function
// receives `changed`, the set of difference ids to flip; the left panel passes
// an empty set and the right panel passes every id in the level, so the two
// pictures are identical except for exactly the listed differences. Small
// ambient motion (water shimmer, lantern sway, firefly drift) runs off the
// same clock for both panels, so movement itself never gives a difference away.

import { PANEL_WIDTH, PANEL_HEIGHT } from './scenes.js';

function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function skyGradient(ctx, top, middle, bottom) {
  const g = ctx.createLinearGradient(0, 0, 0, PANEL_HEIGHT);
  g.addColorStop(0, top);
  g.addColorStop(0.55, middle);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, PANEL_WIDTH, PANEL_HEIGHT);
}

function starField(ctx, seed, count, maxY) {
  const rand = seededRandom(seed);
  for (let i = 0; i < count; i++) {
    const x = rand() * PANEL_WIDTH;
    const y = rand() * maxY;
    const r = 0.7 + rand() * 1.5;
    ctx.globalAlpha = 0.35 + rand() * 0.6;
    ctx.fillStyle = '#ffeecb';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function glowCircle(ctx, x, y, r, color) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(255, 190, 90, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function roundLantern(ctx, x, y, r, body, rib) {
  glowCircle(ctx, x, y, r * 2.6, 'rgba(255, 190, 90, 0.35)');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(x, y, r * 0.82, r, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = rib;
  ctx.lineWidth = 1.4;
  for (const t of [-0.55, -0.25, 0, 0.25, 0.55]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.max(1.5, r * 0.82 * Math.cos(t * 1.2)), r, 0, 0, Math.PI * 2);
    ctx.globalAlpha = 0.5;
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(x - r * 0.34, y - r - 3, r * 0.68, 4);
  ctx.fillRect(x - r * 0.34, y + r - 1, r * 0.68, 4);
  ctx.strokeStyle = '#e8b34b';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x, y + r + 3);
  ctx.lineTo(x, y + r + 11);
  ctx.stroke();
}

function lanternString(ctx, x1, y1, x2, y2, sag, count, palette, flipIndex = -1, flipColor = null, time = 0) {
  ctx.strokeStyle = 'rgba(20, 16, 40, 0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag, x2, y2);
  ctx.stroke();
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    const x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * ((x1 + x2) / 2) + t * t * x2;
    const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (Math.max(y1, y2) + sag) + t * t * y2;
    const sway = Math.sin(time * 1.4 + i * 1.7) * 1.6;
    const color = i === flipIndex && flipColor ? flipColor : palette[i % palette.length];
    ctx.strokeStyle = 'rgba(20, 16, 40, 0.9)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + sway, y + 8);
    ctx.stroke();
    roundLantern(ctx, x + sway, y + 20, 11, color, 'rgba(90, 40, 20, 0.55)');
  }
}

function sittingCat(ctx, x, y, scale, fur, collarBell, tailCurl) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  // tail
  ctx.strokeStyle = fur;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (tailCurl > 0) {
    ctx.moveTo(14, 6);
    ctx.quadraticCurveTo(34, 2, 30, -20);
  } else {
    ctx.moveTo(14, 6);
    ctx.quadraticCurveTo(36, 10, 38, -6);
  }
  ctx.stroke();
  // body
  ctx.fillStyle = fur;
  ctx.beginPath();
  ctx.ellipse(0, 0, 17, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(-2, -20, 12, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  // ears
  for (const dx of [-9, 6]) {
    ctx.beginPath();
    ctx.moveTo(dx - 4, -27);
    ctx.lineTo(dx + 1, -38);
    ctx.lineTo(dx + 6, -27);
    ctx.closePath();
    ctx.fill();
  }
  // eyes
  ctx.fillStyle = '#ffd873';
  ctx.beginPath();
  ctx.arc(-6, -21, 2.1, 0, Math.PI * 2);
  ctx.arc(3, -21, 2.1, 0, Math.PI * 2);
  ctx.fill();
  // paws
  ctx.fillStyle = fur;
  ctx.beginPath();
  ctx.ellipse(-9, 13, 7, 4, 0, 0, Math.PI * 2);
  ctx.ellipse(7, 13, 7, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  if (collarBell) {
    ctx.strokeStyle = '#c9403d';
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.arc(-2, -13, 9, 0.25, Math.PI - 0.25);
    ctx.stroke();
    ctx.fillStyle = '#ffd873';
    ctx.beginPath();
    ctx.arc(-2, -4.5, 3.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function gull(ctx, x, y, scale, flap) {
  ctx.strokeStyle = '#f4ead2';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  const lift = Math.sin(flap) * 4;
  ctx.beginPath();
  ctx.moveTo(x - 13 * scale, y - lift);
  ctx.quadraticCurveTo(x - 4 * scale, y - 6 * scale, x, y);
  ctx.quadraticCurveTo(x + 4 * scale, y - 6 * scale, x + 13 * scale, y - lift);
  ctx.stroke();
}

function drawHarbor(ctx, changed, time) {
  skyGradient(ctx, '#1c2450', '#4a3568', '#c96f4a');
  starField(ctx, 41, 70, 170);
  // moon (difference: notch)
  glowCircle(ctx, 508, 58, 62, 'rgba(255, 232, 170, 0.4)');
  ctx.fillStyle = '#ffe9b8';
  ctx.beginPath();
  ctx.arc(508, 58, 27, 0, Math.PI * 2);
  ctx.fill();
  if (!changed.has('moon-notch')) {
    ctx.fillStyle = '#2c2a58';
    ctx.beginPath();
    ctx.arc(522, 48, 22, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(230, 190, 130, 0.5)';
  ctx.beginPath();
  ctx.arc(498, 66, 4, 0, Math.PI * 2);
  ctx.arc(512, 74, 3, 0, Math.PI * 2);
  ctx.fill();
  // far mountains
  ctx.fillStyle = '#33295c';
  ctx.beginPath();
  ctx.moveTo(0, 218);
  ctx.lineTo(90, 150);
  ctx.lineTo(180, 205);
  ctx.lineTo(300, 140);
  ctx.lineTo(430, 208);
  ctx.lineTo(596, 158);
  ctx.lineTo(596, 240);
  ctx.lineTo(0, 240);
  ctx.closePath();
  ctx.fill();
  // gulls (difference: third gull)
  gull(ctx, 408, 96, 1, time * 3);
  gull(ctx, 436, 112, 0.8, time * 3 + 1.4);
  if (!changed.has('third-bird')) gull(ctx, 452, 128, 0.9, time * 3 + 2.6);
  // sea
  const sea = ctx.createLinearGradient(0, 232, 0, PANEL_HEIGHT);
  sea.addColorStop(0, '#274b6d');
  sea.addColorStop(1, '#142c4c');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 232, PANEL_WIDTH, PANEL_HEIGHT - 232);
  const rand = seededRandom(7);
  ctx.strokeStyle = 'rgba(255, 205, 130, 0.5)';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  for (let i = 0; i < 46; i++) {
    const x = rand() * PANEL_WIDTH;
    const y = 242 + rand() * 112;
    const w = 8 + rand() * 22;
    const drift = Math.sin(time * 1.6 + i * 2.1) * 3;
    ctx.globalAlpha = 0.18 + rand() * 0.4;
    ctx.beginPath();
    ctx.moveTo(x + drift, y);
    ctx.lineTo(x + drift + w, y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // moon path on water
  ctx.fillStyle = 'rgba(255, 226, 160, 0.16)';
  ctx.beginPath();
  ctx.moveTo(478, 236);
  ctx.lineTo(538, 236);
  ctx.lineTo(560, PANEL_HEIGHT);
  ctx.lineTo(452, PANEL_HEIGHT);
  ctx.closePath();
  ctx.fill();
  // lighthouse (difference: window)
  ctx.fillStyle = '#20304f';
  ctx.beginPath();
  ctx.moveTo(28, 252);
  ctx.lineTo(120, 252);
  ctx.lineTo(104, 218);
  ctx.lineTo(44, 218);
  ctx.closePath();
  ctx.fill();
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i % 2 ? '#e8ddc8' : '#c9403d';
    const y = 218 - i * 26;
    const w = 34 - i * 3;
    ctx.beginPath();
    ctx.moveTo(74 - w / 2, y);
    ctx.lineTo(74 + w / 2, y);
    ctx.lineTo(74 + (w - 3) / 2, y - 26);
    ctx.lineTo(74 - (w - 3) / 2, y - 26);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#2b2118';
  ctx.fillRect(58, 96, 32, 20);
  const lampLit = !changed.has('lighthouse-window');
  if (lampLit) {
    glowCircle(ctx, 74, 106, 46, 'rgba(255, 214, 110, 0.55)');
    ctx.fillStyle = '#ffd873';
    ctx.beginPath();
    ctx.moveTo(90, 100);
    ctx.lineTo(300, 66);
    ctx.lineTo(300, 150);
    ctx.lineTo(90, 114);
    ctx.closePath();
    ctx.globalAlpha = 0.13;
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.fillStyle = lampLit ? '#ffe9a8' : '#3a4666';
  ctx.fillRect(66, 100, 16, 12);
  ctx.fillStyle = '#8c2f2c';
  ctx.beginPath();
  ctx.moveTo(54, 96);
  ctx.lineTo(74, 78);
  ctx.lineTo(94, 96);
  ctx.closePath();
  ctx.fill();
  // big sail boat (difference: sail stripe)
  ctx.strokeStyle = '#3a2a1c';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(252, 128);
  ctx.lineTo(252, 252);
  ctx.stroke();
  ctx.fillStyle = '#f2e4c4';
  ctx.beginPath();
  ctx.moveTo(258, 136);
  ctx.lineTo(258, 238);
  ctx.lineTo(322, 238);
  ctx.closePath();
  ctx.fill();
  if (!changed.has('sail-stripe')) {
    ctx.fillStyle = '#c9403d';
    ctx.beginPath();
    ctx.moveTo(258, 176);
    ctx.lineTo(288, 176);
    ctx.lineTo(298, 196);
    ctx.lineTo(258, 196);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#e3d0a8';
  ctx.beginPath();
  ctx.moveTo(246, 150);
  ctx.lineTo(246, 238);
  ctx.lineTo(196, 238);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7a4a2b';
  ctx.beginPath();
  ctx.moveTo(186, 248);
  ctx.lineTo(332, 248);
  ctx.lineTo(310, 272);
  ctx.lineTo(208, 272);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5f3820';
  ctx.fillRect(186, 248, 146, 6);
  roundLantern(ctx, 252, 120, 9, '#ffb84d', 'rgba(90,40,20,0.55)');
  // small boat
  ctx.fillStyle = '#8c5a33';
  ctx.beginPath();
  ctx.moveTo(392, 282);
  ctx.lineTo(478, 282);
  ctx.lineTo(460, 300);
  ctx.lineTo(408, 300);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#3a2a1c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(434, 282);
  ctx.lineTo(434, 226);
  ctx.stroke();
  ctx.fillStyle = '#d96f4e';
  ctx.beginPath();
  ctx.moveTo(438, 232);
  ctx.lineTo(438, 276);
  ctx.lineTo(470, 276);
  ctx.closePath();
  ctx.fill();
  // pier
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(0, 326, PANEL_WIDTH, 14);
  ctx.fillStyle = '#5f4128';
  for (let x = 6; x < PANEL_WIDTH; x += 34) ctx.fillRect(x, 326, 26, 14);
  ctx.fillStyle = '#3a2817';
  for (const x of [40, 180, 330, 470, 560]) ctx.fillRect(x, 340, 12, 32);
  // lantern strings over the pier (difference: one lantern colour)
  lanternString(ctx, 96, 60, 392, 74, 44, 6, ['#ffb84d', '#ff7a59', '#ffd873'],
    changed.has('lantern-color') ? 5 : -1, '#2ec4b6', time);
  lanternString(ctx, 392, 74, 580, 96, 36, 4, ['#ff7a59', '#ffd873', '#ffb84d'], -1, null, time);
  // bunting flags strung along the pier
  ctx.strokeStyle = 'rgba(20, 16, 40, 0.8)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(96, 150);
  ctx.quadraticCurveTo(240, 186, 390, 158);
  ctx.stroke();
  const flagColors = ['#ff7a59', '#ffd873', '#2ec4b6', '#ff8fab', '#f2e4c4'];
  for (let i = 0; i < 11; i++) {
    const t = (i + 0.5) / 11;
    const x = (1 - t) * (1 - t) * 96 + 2 * (1 - t) * t * 240 + t * t * 390;
    const y = (1 - t) * (1 - t) * 150 + 2 * (1 - t) * t * 186 + t * t * 158;
    ctx.fillStyle = flagColors[i % flagColors.length];
    ctx.beginPath();
    ctx.moveTo(x - 8, y);
    ctx.lineTo(x + 8, y);
    ctx.lineTo(x, y + 15);
    ctx.closePath();
    ctx.fill();
  }
  // a distant ship on the horizon
  ctx.fillStyle = 'rgba(24, 28, 58, 0.85)';
  ctx.beginPath();
  ctx.moveTo(486, 228);
  ctx.lineTo(566, 228);
  ctx.lineTo(554, 238);
  ctx.lineTo(496, 238);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(518, 196, 4, 32);
  ctx.beginPath();
  ctx.moveTo(522, 198);
  ctx.lineTo(522, 224);
  ctx.lineTo(546, 224);
  ctx.closePath();
  ctx.fill();
  // posts
  ctx.fillStyle = '#3a2817';
  ctx.fillRect(92, 56, 7, 272);
  ctx.fillRect(388, 70, 7, 258);
  ctx.fillRect(576, 92, 7, 236);
  // cat on the pier (difference: bell collar)
  sittingCat(ctx, 158, 312, 1, '#2e2a3d', !changed.has('cat-collar'), 1);
  // crates (difference: painted star)
  ctx.fillStyle = '#8c5a33';
  ctx.fillRect(486, 292, 44, 36);
  ctx.fillRect(522, 302, 40, 26);
  ctx.strokeStyle = '#5f3820';
  ctx.lineWidth = 2.4;
  ctx.strokeRect(486, 292, 44, 36);
  ctx.strokeRect(522, 302, 40, 26);
  ctx.beginPath();
  ctx.moveTo(486, 292);
  ctx.lineTo(530, 328);
  ctx.moveTo(530, 292);
  ctx.lineTo(486, 328);
  ctx.stroke();
  if (!changed.has('crate-star')) {
    ctx.fillStyle = '#ffd873';
    drawStar(ctx, 522, 322, 5, 9, 4);
  }
  // barrels and rope
  ctx.fillStyle = '#6e4525';
  ctx.beginPath();
  ctx.ellipse(452, 312, 15, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#4a2e17';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(452, 304, 15, 5, 0, 0, Math.PI);
  ctx.ellipse(452, 320, 15, 5, 0, 0, Math.PI);
  ctx.stroke();
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(262, 332, 24, 6, 0, 0, Math.PI * 2);
  ctx.stroke();
}

function drawStar(ctx, x, y, points, outer, inner) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 ? inner : outer;
    const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
    const px = x + Math.cos(a) * r;
    const py = y + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

function stall(ctx, x, y, w, awningA, awningB, flipStripes) {
  // counter
  ctx.fillStyle = '#6e4525';
  ctx.fillRect(x, y + 92, w, 58);
  ctx.fillStyle = '#8c5a33';
  ctx.fillRect(x - 4, y + 84, w + 8, 12);
  // posts
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(x + 4, y + 18, 7, 132);
  ctx.fillRect(x + w - 11, y + 18, 7, 132);
  // awning
  const stripes = 7;
  for (let i = 0; i < stripes; i++) {
    const sx = x - 10 + (i * (w + 20)) / stripes;
    const sw = (w + 20) / stripes;
    const first = flipStripes ? awningB : awningA;
    const second = flipStripes ? awningA : awningB;
    ctx.fillStyle = i % 2 ? second : first;
    ctx.beginPath();
    ctx.moveTo(sx, y + 34);
    ctx.lineTo(sx + sw, y + 34);
    ctx.lineTo(sx + sw - 6, y);
    ctx.lineTo(sx + 6, y);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(sx + sw / 2, y + 34, sw / 2, 0, Math.PI);
    ctx.fill();
  }
}

function drawMarket(ctx, changed, time) {
  skyGradient(ctx, '#191d42', '#3d2c5c', '#7a4460');
  starField(ctx, 97, 60, 140);
  // rooftops behind
  ctx.fillStyle = '#26204a';
  ctx.beginPath();
  ctx.moveTo(0, 150);
  ctx.lineTo(70, 104);
  ctx.lineTo(150, 150);
  ctx.lineTo(240, 96);
  ctx.lineTo(340, 150);
  ctx.lineTo(440, 100);
  ctx.lineTo(530, 150);
  ctx.lineTo(596, 116);
  ctx.lineTo(596, 210);
  ctx.lineTo(0, 210);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 205, 120, 0.85)';
  const winRand = seededRandom(13);
  for (let i = 0; i < 22; i++) {
    if (winRand() > 0.35) ctx.fillRect(14 + winRand() * 560, 128 + winRand() * 58, 7, 9);
  }
  // ground
  ctx.fillStyle = '#3a2c44';
  ctx.fillRect(0, 300, PANEL_WIDTH, PANEL_HEIGHT - 300);
  ctx.fillStyle = 'rgba(255, 190, 110, 0.08)';
  ctx.beginPath();
  ctx.ellipse(298, 344, 290, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  const cobble = seededRandom(23);
  ctx.strokeStyle = 'rgba(190, 160, 200, 0.16)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 30; i++) {
    ctx.beginPath();
    ctx.ellipse(cobble() * PANEL_WIDTH, 308 + cobble() * 56, 16 + cobble() * 14, 4.5, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // string lights (difference: one bulb out) — drawn as small bulbs on a wire
  ctx.strokeStyle = 'rgba(16, 12, 34, 0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(8, 44);
  ctx.quadraticCurveTo(298, 108, 588, 40);
  ctx.stroke();
  for (let i = 0; i < 13; i++) {
    const t = (i + 0.5) / 13;
    const x = (1 - t) * (1 - t) * 8 + 2 * (1 - t) * t * 298 + t * t * 588;
    const y = (1 - t) * (1 - t) * 44 + 2 * (1 - t) * t * 108 + t * t * 40;
    const isOut = changed.has('bulb-out') && i === 8;
    if (!isOut) glowCircle(ctx, x, y + 9, 17, 'rgba(255, 200, 105, 0.4)');
    ctx.fillStyle = isOut ? '#4a4460' : (i % 3 === 0 ? '#ffd873' : i % 3 === 1 ? '#ff9d6b' : '#ffeecb');
    ctx.beginPath();
    ctx.arc(x, y + 9, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(16,12,34,0.9)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y + 4);
    ctx.stroke();
  }
  // round sign lantern (difference: colour)
  ctx.strokeStyle = '#2b2118';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(298, 30);
  ctx.lineTo(298, 48);
  ctx.stroke();
  roundLantern(ctx, 298, 66, 17, changed.has('sign-lantern') ? '#2ec4b6' : '#ff5d5d', 'rgba(90,30,20,0.55)');
  // warm interior glow behind each stall, shelves of goods, hanging lanterns
  for (const [sx, sw] of [[34, 168], [222, 150], [404, 158]]) {
    const glow = ctx.createLinearGradient(0, 150, 0, 300);
    glow.addColorStop(0, 'rgba(255, 190, 110, 0.30)');
    glow.addColorStop(1, 'rgba(255, 150, 80, 0.05)');
    ctx.fillStyle = glow;
    ctx.fillRect(sx + 6, 162, sw - 12, 138);
    ctx.fillStyle = 'rgba(90, 58, 32, 0.9)';
    ctx.fillRect(sx + 14, 206, sw - 28, 5);
    const goodsRand = seededRandom(sx);
    for (let i = 0; i < 7; i++) {
      ctx.fillStyle = ['#e8a13c', '#c9403d', '#7a9e43', '#e8c84b', '#d96f4e'][i % 5];
      const gx = sx + 22 + i * ((sw - 44) / 6) + goodsRand() * 4;
      ctx.beginPath();
      ctx.ellipse(gx, 198, 7, 9, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    roundLantern(ctx, sx + sw / 2, 182, 10, '#ffb84d', 'rgba(90,40,20,0.55)');
  }
  // shoppers as soft silhouettes between the stalls
  for (const [px, coat, hat] of [[208, '#37415c', '#c9403d'], [386, '#4a3568', '#e8b34b']]) {
    ctx.fillStyle = coat;
    ctx.beginPath();
    ctx.ellipse(px, 316, 15, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8c39a';
    ctx.beginPath();
    ctx.arc(px, 282, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = hat;
    ctx.beginPath();
    ctx.ellipse(px, 274, 15, 5, 0, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(px - 8, 260, 16, 12);
    ctx.fillStyle = '#8c5a33';
    ctx.fillRect(px + 12, 322, 16, 14);
  }
  // left stall (difference: awning stripes)
  stall(ctx, 34, 128, 168, '#c9403d', '#f2e4c4', changed.has('awning-stripes'));
  // melons on the left counter (difference: count)
  const melon = (x, y) => {
    ctx.fillStyle = '#3f7d4e';
    ctx.beginPath();
    ctx.ellipse(x, y, 15, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2c5a38';
    ctx.lineWidth = 2;
    for (const dx of [-8, 0, 8]) {
      ctx.beginPath();
      ctx.ellipse(x + dx * 0.4, y, 5, 11, 0, -Math.PI / 2, Math.PI / 2, dx < 0);
      ctx.stroke();
    }
  };
  melon(66, 268);
  melon(96, 262);
  if (!changed.has('melon-count')) melon(126, 268);
  melon(82, 246);
  melon(112, 244);
  // oranges crate
  ctx.fillStyle = '#8c5a33';
  ctx.fillRect(146, 250, 46, 30);
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 ? '#ff9d3c' : '#ffb84d';
    ctx.beginPath();
    ctx.arc(156 + (i % 3) * 15, 252 - Math.floor(i / 3) * 12, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  // middle stall with spice jars (difference: lid colour)
  stall(ctx, 222, 142, 150, '#2e7d74', '#f2e4c4', false);
  const lidColor = changed.has('jar-lids') ? '#7a4fd0' : '#c9403d';
  const spice = ['#e8a13c', '#c9403d', '#7a9e43', '#d96f4e', '#e8c84b'];
  for (let i = 0; i < 5; i++) {
    const x = 240 + i * 27;
    ctx.fillStyle = spice[i];
    ctx.beginPath();
    ctx.moveTo(x - 10, 268);
    ctx.lineTo(x - 7, 240);
    ctx.lineTo(x + 7, 240);
    ctx.lineTo(x + 10, 268);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = lidColor;
    ctx.fillRect(x - 8, 232, 16, 8);
  }
  // hanging dried peppers
  ctx.strokeStyle = '#7a9e43';
  ctx.lineWidth = 2;
  for (const hx of [238, 356]) {
    ctx.beginPath();
    ctx.moveTo(hx, 182);
    ctx.lineTo(hx, 226);
    ctx.stroke();
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i % 2 ? '#c9403d' : '#e85d3c';
      ctx.beginPath();
      ctx.ellipse(hx + (i % 2 ? 5 : -5), 192 + i * 10, 4, 8, i % 2 ? 0.5 : -0.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // right stall with umbrella (difference: dots) and fish sign (difference: flip)
  stall(ctx, 404, 150, 158, '#7a4fd0', '#f2e4c4', false);
  ctx.strokeStyle = '#3a2a1c';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(452, 196);
  ctx.lineTo(452, 132);
  ctx.stroke();
  ctx.fillStyle = '#e85d8a';
  ctx.beginPath();
  ctx.arc(452, 132, 56, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d14a78';
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.arc(410 + i * 28, 132, 14, 0, Math.PI);
    ctx.fill();
  }
  if (!changed.has('umbrella-dots')) {
    ctx.fillStyle = '#ffeecb';
    for (const [dx, dy] of [[-34, -22], [-12, -38], [14, -40], [36, -20], [0, -18], [-24, -8], [26, -6]]) {
      ctx.beginPath();
      ctx.arc(452 + dx, 132 + dy, 4.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // fish sign
  ctx.save();
  ctx.translate(512, 216);
  if (changed.has('fish-sign')) ctx.scale(-1, 1);
  ctx.fillStyle = '#2e7d9e';
  ctx.beginPath();
  ctx.ellipse(0, 0, 24, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(20, 0);
  ctx.lineTo(36, -11);
  ctx.lineTo(36, 11);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffeecb';
  ctx.beginPath();
  ctx.arc(-13, -2, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,238,203,0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(-4, 0, 7, -1.1, 1.1);
  ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = '#2b2118';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(512, 196);
  ctx.lineTo(512, 206);
  ctx.stroke();
  // bread loaves on right counter
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = '#d99a4e';
    ctx.beginPath();
    ctx.ellipse(430 + i * 30, 262, 14, 9, 0, Math.PI, 0);
    ctx.fill();
    ctx.strokeStyle = '#a96f30';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(424 + i * 30, 258);
    ctx.lineTo(436 + i * 30, 254);
    ctx.stroke();
  }
  // flower basket (difference: flower colour)
  ctx.fillStyle = '#8c5a33';
  ctx.beginPath();
  ctx.moveTo(512, 318);
  ctx.lineTo(568, 318);
  ctx.lineTo(558, 348);
  ctx.lineTo(522, 348);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#5f3820';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(512, 330);
  ctx.lineTo(566, 330);
  ctx.stroke();
  const petal = changed.has('basket-flowers') ? '#f4f0e6' : '#ff8fab';
  const flowerRand = seededRandom(31);
  for (let i = 0; i < 9; i++) {
    const x = 518 + flowerRand() * 44;
    const y = 300 + flowerRand() * 16;
    ctx.fillStyle = '#3f7d4e';
    ctx.beginPath();
    ctx.ellipse(x, y + 6, 6, 3.4, 0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = petal;
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(x + Math.cos(a) * 4.4, y + Math.sin(a) * 4.4, 3.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ffd873';
    ctx.beginPath();
    ctx.arc(x, y, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
  // market cat (difference: tail curl)
  sittingCat(ctx, 330, 328, 1.12, '#5a4a6e', true, changed.has('cat-tail') ? -1 : 1);
  // steaming soup pot on a little stove, foreground left
  ctx.fillStyle = '#37415c';
  ctx.fillRect(38, 330, 54, 26);
  ctx.fillStyle = '#4a5878';
  ctx.beginPath();
  ctx.ellipse(65, 330, 30, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8a13c';
  ctx.beginPath();
  ctx.ellipse(65, 328, 25, 7.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ff7a3c';
  ctx.beginPath();
  ctx.ellipse(65, 356, 16, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(240, 235, 255, 0.55)';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const x = 52 + i * 13;
    const wob = Math.sin(time * 2 + i * 2) * 4;
    ctx.beginPath();
    ctx.moveTo(x, 318);
    ctx.quadraticCurveTo(x + wob, 302, x - wob, 288);
    ctx.stroke();
  }
  // stools and a crate of bottles, foreground right of the cat
  ctx.fillStyle = '#8c5a33';
  ctx.fillRect(398, 332, 30, 7);
  ctx.fillRect(404, 339, 6, 16);
  ctx.fillRect(418, 339, 6, 16);
  ctx.fillRect(446, 326, 38, 28);
  ctx.strokeStyle = '#5f3820';
  ctx.lineWidth = 2;
  ctx.strokeRect(446, 326, 38, 28);
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i % 2 ? '#2e7d74' : '#7a9e43';
    ctx.fillRect(452 + i * 8, 306, 6, 20);
    ctx.fillRect(453.5 + i * 8, 300, 3, 7);
  }
}

function drawGarden(ctx, changed, time) {
  skyGradient(ctx, '#10173c', '#27315f', '#3d4a6e');
  starField(ctx, 53, 110, 220);
  // constellation (difference: extra star)
  const stars = [[322, 44], [344, 58], [356, 62], [376, 50], [392, 70]];
  ctx.strokeStyle = 'rgba(255, 238, 203, 0.55)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  stars.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.stroke();
  for (const [x, y] of stars) {
    ctx.fillStyle = '#ffeecb';
    drawStar(ctx, x, y, 4, 5, 2);
  }
  if (changed.has('constellation')) {
    ctx.strokeStyle = 'rgba(255, 238, 203, 0.55)';
    ctx.beginPath();
    ctx.moveTo(356, 62);
    ctx.lineTo(356, 34);
    ctx.stroke();
    ctx.fillStyle = '#ffeecb';
    drawStar(ctx, 356, 30, 4, 5.5, 2.2);
  }
  // crescent moon
  glowCircle(ctx, 540, 52, 48, 'rgba(255, 232, 170, 0.35)');
  ctx.fillStyle = '#ffe9b8';
  ctx.beginPath();
  ctx.arc(540, 52, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#161d45';
  ctx.beginPath();
  ctx.arc(550, 45, 17, 0, Math.PI * 2);
  ctx.fill();
  // hills and lawn
  ctx.fillStyle = '#22355c';
  ctx.beginPath();
  ctx.moveTo(0, 240);
  ctx.quadraticCurveTo(160, 196, 330, 232);
  ctx.quadraticCurveTo(470, 258, 596, 224);
  ctx.lineTo(596, PANEL_HEIGHT);
  ctx.lineTo(0, PANEL_HEIGHT);
  ctx.closePath();
  ctx.fill();
  const lawn = ctx.createLinearGradient(0, 252, 0, PANEL_HEIGHT);
  lawn.addColorStop(0, '#2c5a4a');
  lawn.addColorStop(1, '#173d33');
  ctx.fillStyle = lawn;
  ctx.beginPath();
  ctx.moveTo(0, 282);
  ctx.quadraticCurveTo(200, 252, 400, 276);
  ctx.quadraticCurveTo(510, 288, 596, 272);
  ctx.lineTo(596, PANEL_HEIGHT);
  ctx.lineTo(0, PANEL_HEIGHT);
  ctx.closePath();
  ctx.fill();
  // observatory (difference: dome slit)
  ctx.fillStyle = '#4a4460';
  ctx.fillRect(66, 168, 124, 96);
  ctx.fillStyle = '#5c5578';
  for (let i = 0; i < 4; i++) ctx.fillRect(66, 186 + i * 20, 124, 3);
  ctx.fillStyle = '#ffd873';
  ctx.fillRect(88, 196, 16, 22);
  ctx.fillRect(150, 196, 16, 22);
  ctx.strokeStyle = '#2b2540';
  ctx.lineWidth = 2.4;
  ctx.strokeRect(88, 196, 16, 22);
  ctx.strokeRect(150, 196, 16, 22);
  ctx.fillStyle = '#332c4e';
  ctx.fillRect(118, 226, 22, 38);
  ctx.beginPath();
  ctx.arc(129, 226, 11, Math.PI, 0);
  ctx.fill();
  const dome = ctx.createLinearGradient(60, 84, 196, 170);
  dome.addColorStop(0, '#8a94b8');
  dome.addColorStop(1, '#525c82');
  ctx.fillStyle = dome;
  ctx.beginPath();
  ctx.arc(128, 168, 64, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(30, 34, 64, 0.5)';
  ctx.lineWidth = 2;
  for (const t of [-0.6, -0.3, 0, 0.3, 0.6]) {
    ctx.beginPath();
    ctx.ellipse(128, 168, Math.max(4, 64 * Math.cos(t * 1.35)), 64, 0, Math.PI, 0);
    ctx.stroke();
  }
  if (!changed.has('dome-slit')) {
    ctx.fillStyle = '#141a38';
    ctx.save();
    ctx.translate(128, 168);
    ctx.rotate(0.5);
    ctx.fillRect(-7, -66, 14, 52);
    ctx.restore();
  }
  ctx.fillStyle = '#ffd873';
  ctx.beginPath();
  ctx.arc(128, 100, 4, 0, Math.PI * 2);
  ctx.fill();
  // telescope (difference: angle)
  ctx.save();
  ctx.translate(196, 196);
  ctx.strokeStyle = '#2b2118';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  for (const dx of [-16, 0, 16]) {
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.lineTo(dx, 34);
    ctx.stroke();
  }
  ctx.rotate(changed.has('telescope-angle') ? -0.28 : -0.62);
  const tube = ctx.createLinearGradient(-34, 0, 44, 0);
  tube.addColorStop(0, '#a96f30');
  tube.addColorStop(0.5, '#e8b34b');
  tube.addColorStop(1, '#a96f30');
  ctx.fillStyle = tube;
  ctx.fillRect(-34, -9, 78, 18);
  ctx.fillStyle = '#7a4a1c';
  ctx.fillRect(38, -11, 8, 22);
  ctx.fillRect(-42, -6, 9, 12);
  ctx.fillStyle = '#bfe3ff';
  ctx.beginPath();
  ctx.ellipse(46, 0, 3, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // big tree with owl (difference: owl eyes)
  ctx.fillStyle = '#3a2a3d';
  ctx.beginPath();
  ctx.moveTo(462, 300);
  ctx.quadraticCurveTo(470, 220, 466, 168);
  ctx.lineTo(482, 168);
  ctx.quadraticCurveTo(480, 230, 492, 300);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#3a2a3d';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(474, 196);
  ctx.quadraticCurveTo(436, 168, 404, 164);
  ctx.moveTo(476, 182);
  ctx.quadraticCurveTo(514, 156, 546, 158);
  ctx.stroke();
  const canopy = seededRandom(61);
  for (let i = 0; i < 26; i++) {
    const x = 398 + canopy() * 168;
    const y = 78 + canopy() * 96;
    const r = 20 + canopy() * 26;
    ctx.fillStyle = i % 3 ? 'rgba(38, 84, 66, 0.92)' : 'rgba(52, 110, 82, 0.92)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(255, 205, 120, 0.14)';
  ctx.beginPath();
  ctx.arc(452, 104, 52, 0, Math.PI * 2);
  ctx.fill();
  // owl
  ctx.save();
  ctx.translate(472, 122);
  ctx.fillStyle = '#8c6a4a';
  ctx.beginPath();
  ctx.ellipse(0, 0, 14, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8d8b8';
  ctx.beginPath();
  ctx.ellipse(0, 6, 9, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  for (const dx of [-10, 10]) {
    ctx.fillStyle = '#8c6a4a';
    ctx.beginPath();
    ctx.moveTo(dx - 4, -13);
    ctx.lineTo(dx, -22);
    ctx.lineTo(dx + 5, -12);
    ctx.closePath();
    ctx.fill();
  }
  if (changed.has('owl-eyes')) {
    for (const dx of [-5.5, 5.5]) {
      ctx.fillStyle = '#fff6dd';
      ctx.beginPath();
      ctx.arc(dx, -6, 4.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#241d33';
      ctx.beginPath();
      ctx.arc(dx, -6, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    ctx.strokeStyle = '#241d33';
    ctx.lineWidth = 2.2;
    for (const dx of [-5.5, 5.5]) {
      ctx.beginPath();
      ctx.arc(dx, -7, 4, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    }
  }
  ctx.fillStyle = '#e8a13c';
  ctx.beginPath();
  ctx.moveTo(-3, -1);
  ctx.lineTo(3, -1);
  ctx.lineTo(0, 3.4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  // fireflies (difference: three drift off)
  const flyRand = seededRandom(71);
  const flyCount = changed.has('firefly-swarm') ? 6 : 9;
  for (let i = 0; i < 9; i++) {
    const bx = 356 + flyRand() * 96;
    const by = 168 + flyRand() * 62;
    if (i >= flyCount) continue;
    const x = bx + Math.sin(time * 1.3 + i * 2.4) * 6;
    const y = by + Math.cos(time * 1.7 + i * 1.9) * 5;
    const twinkle = 0.55 + 0.45 * Math.sin(time * 3 + i * 2.7);
    ctx.globalAlpha = twinkle;
    glowCircle(ctx, x, y, 11, 'rgba(255, 240, 150, 0.5)');
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath();
    ctx.arc(x, y, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  // bench with book (difference: cover colour)
  ctx.fillStyle = '#5f4128';
  ctx.fillRect(222, 282, 84, 8);
  ctx.fillRect(222, 262, 84, 7);
  ctx.fillRect(228, 290, 7, 22);
  ctx.fillRect(293, 290, 7, 22);
  ctx.fillRect(228, 262, 6, 20);
  ctx.fillRect(294, 262, 6, 20);
  ctx.save();
  ctx.translate(262, 276);
  ctx.rotate(-0.12);
  ctx.fillStyle = changed.has('book-cover') || changed.has('bench-book') ? '#2e7d74' : '#c9403d';
  ctx.fillRect(-13, -8, 26, 16);
  ctx.fillStyle = '#f6ecd4';
  ctx.fillRect(-11, -6, 10, 12);
  ctx.fillRect(1, -6, 10, 12);
  ctx.restore();
  sittingCat(ctx, 292, 256, 0.72, '#2e2a3d', true, -1);
  // pond (difference: moon reflection)
  const pond = ctx.createRadialGradient(318, 322, 8, 318, 322, 92);
  pond.addColorStop(0, '#2c5a7d');
  pond.addColorStop(1, '#173a57');
  ctx.fillStyle = pond;
  ctx.beginPath();
  ctx.ellipse(318, 326, 96, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(160, 210, 240, 0.35)';
  ctx.lineWidth = 1.8;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.ellipse(318, 326, 34 + i * 18, 10 + i * 5.4, 0, 0.2, Math.PI - 0.2);
    ctx.stroke();
  }
  if (!changed.has('pond-moon')) {
    ctx.fillStyle = 'rgba(255, 233, 184, 0.9)';
    ctx.beginPath();
    ctx.ellipse(318, 320, 13, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(44, 90, 125, 0.85)';
    ctx.beginPath();
    ctx.ellipse(324, 317, 10, 6.4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const [x, y] of [[252, 318], [382, 330], [296, 340]]) {
    ctx.fillStyle = '#2e7d5a';
    ctx.beginPath();
    ctx.ellipse(x, y, 13, 5.4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#ff8fab';
  ctx.beginPath();
  ctx.arc(382, 326, 4.4, 0, Math.PI * 2);
  ctx.fill();
  // fence (difference: missing rail)
  ctx.fillStyle = '#4a3a52';
  for (let x = 420; x <= 560; x += 28) {
    ctx.fillRect(x, 272, 7, 44);
    ctx.beginPath();
    ctx.moveTo(x - 1, 272);
    ctx.lineTo(x + 3.5, 262);
    ctx.lineTo(x + 8, 272);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillRect(416, 282, 156, 6);
  if (!changed.has('fence-rail')) ctx.fillRect(416, 300, 156, 6);
  else {
    ctx.fillRect(416, 300, 62, 6);
    ctx.fillRect(506, 300, 66, 6);
  }
  // gate lantern (difference: blue flame)
  ctx.fillStyle = '#2b2540';
  ctx.fillRect(536, 252, 7, 64);
  roundLantern(ctx, 540, 238, 13,
    changed.has('gate-lantern') ? '#5db9ff' : '#ffb84d', 'rgba(40,40,80,0.55)');
  // rose bush (difference: rose colour)
  const bushRand = seededRandom(83);
  for (let i = 0; i < 14; i++) {
    ctx.fillStyle = i % 2 ? '#24503e' : '#2e6350';
    ctx.beginPath();
    ctx.arc(48 + bushRand() * 76, 288 + bushRand() * 34, 15 + bushRand() * 13, 0, Math.PI * 2);
    ctx.fill();
  }
  const rose = changed.has('rose-color') ? '#e8b34b' : '#e85d7a';
  const roseRand = seededRandom(89);
  for (let i = 0; i < 11; i++) {
    const x = 52 + roseRand() * 68;
    const y = 290 + roseRand() * 30;
    ctx.fillStyle = rose;
    ctx.beginPath();
    ctx.arc(x, y, 5.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(90, 30, 40, 0.6)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(x, y, 2.6, 0.4, Math.PI * 1.7);
    ctx.stroke();
  }
  // mushrooms (difference: third sprouts)
  const mushroom = (x, y, s) => {
    ctx.fillStyle = '#f2e4c4';
    ctx.fillRect(x - 3 * s, y, 6 * s, 10 * s);
    ctx.fillStyle = '#c9403d';
    ctx.beginPath();
    ctx.arc(x, y, 10 * s, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffeecb';
    ctx.beginPath();
    ctx.arc(x - 4 * s, y - 4 * s, 1.8 * s, 0, Math.PI * 2);
    ctx.arc(x + 3.6 * s, y - 6 * s, 1.5 * s, 0, Math.PI * 2);
    ctx.fill();
  };
  mushroom(154, 340, 1);
  mushroom(182, 346, 0.78);
  if (changed.has('mushrooms')) mushroom(168, 352, 0.62);
  // canopy speckles and grass tufts for texture
  const speckle = seededRandom(101);
  ctx.fillStyle = 'rgba(190, 240, 200, 0.35)';
  for (let i = 0; i < 40; i++) {
    ctx.beginPath();
    ctx.arc(404 + speckle() * 156, 84 + speckle() * 84, 1.8 + speckle() * 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(120, 210, 160, 0.5)';
  ctx.lineWidth = 1.8;
  ctx.lineCap = 'round';
  const tuft = seededRandom(103);
  for (let i = 0; i < 34; i++) {
    const x = 12 + tuft() * 572;
    const y = 292 + tuft() * 66;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 3, y - 8);
    ctx.moveTo(x + 3, y);
    ctx.lineTo(x + 5, y - 9);
    ctx.stroke();
  }
  // path stones
  ctx.fillStyle = 'rgba(200, 190, 220, 0.28)';
  for (const [x, y, w] of [[196, 352, 30], [238, 360, 36], [420, 356, 32], [470, 362, 38]]) {
    ctx.beginPath();
    ctx.ellipse(x, y, w / 2, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawBakery(ctx, changed, time) {
  // warm plaster wall and tiled floor
  const wall = ctx.createLinearGradient(0, 0, 0, PANEL_HEIGHT);
  wall.addColorStop(0, '#f2d8b0');
  wall.addColorStop(0.72, '#e8c39a');
  wall.addColorStop(1, '#d9a878');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, PANEL_WIDTH, PANEL_HEIGHT);
  ctx.fillStyle = '#b87a52';
  ctx.fillRect(0, 318, PANEL_WIDTH, PANEL_HEIGHT - 318);
  ctx.strokeStyle = 'rgba(120, 70, 40, 0.5)';
  ctx.lineWidth = 2;
  for (let x = 0; x <= PANEL_WIDTH; x += 52) {
    ctx.beginPath();
    ctx.moveTo(x, 318);
    ctx.lineTo(x - 18, PANEL_HEIGHT);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0, 344);
  ctx.lineTo(PANEL_WIDTH, 344);
  ctx.stroke();
  // window with dawn sky and curtain (difference: curtain dots)
  ctx.fillStyle = '#8c5a33';
  ctx.fillRect(28, 44, 118, 150);
  const dawn = ctx.createLinearGradient(0, 52, 0, 186);
  dawn.addColorStop(0, '#ffd9a0');
  dawn.addColorStop(1, '#ff9d7a');
  ctx.fillStyle = dawn;
  ctx.fillRect(36, 52, 102, 134);
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.arc(112, 150, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(150, 90, 90, 0.55)';
  ctx.beginPath();
  ctx.moveTo(36, 186);
  ctx.lineTo(78, 138);
  ctx.lineTo(112, 186);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#8c5a33';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(87, 52);
  ctx.lineTo(87, 186);
  ctx.moveTo(36, 119);
  ctx.lineTo(138, 119);
  ctx.stroke();
  ctx.fillStyle = '#c9403d';
  ctx.beginPath();
  ctx.moveTo(28, 44);
  ctx.lineTo(74, 44);
  ctx.quadraticCurveTo(58, 110, 66, 150);
  ctx.quadraticCurveTo(44, 128, 28, 140);
  ctx.closePath();
  ctx.fill();
  if (!changed.has('curtain-dots')) {
    ctx.fillStyle = '#ffeecb';
    for (const [x, y] of [[44, 66], [58, 88], [42, 108], [56, 128], [64, 58]]) {
      ctx.beginPath();
      ctx.arc(x, y, 3.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // hanging lamps (difference: one turns rose)
  for (const [lx, id] of [[168, 'lamp-color'], [478, null]]) {
    ctx.strokeStyle = '#5a3a22';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(lx, 0);
    ctx.lineTo(lx, 58);
    ctx.stroke();
    const shade = id && changed.has(id) ? '#e85d8a' : '#2e7d74';
    glowCircle(ctx, lx, 88, 44, 'rgba(255, 200, 110, 0.4)');
    ctx.fillStyle = shade;
    ctx.beginPath();
    ctx.moveTo(lx - 24, 88);
    ctx.lineTo(lx + 24, 88);
    ctx.lineTo(lx + 10, 58);
    ctx.lineTo(lx - 10, 58);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.arc(lx, 92, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  // wall clock (difference: hands jump an hour) — drawn over the middle lamp stem
  ctx.fillStyle = '#fff8ea';
  ctx.beginPath();
  ctx.arc(298, 70, 25, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#5a3a22';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = '#5a3a22';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(298 + Math.sin(a) * 19, 70 - Math.cos(a) * 19, i % 3 ? 1.4 : 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  const hourAngle = changed.has('clock-hands') ? (7 / 12) * Math.PI * 2 : (6 / 12) * Math.PI * 2;
  ctx.strokeStyle = '#33241a';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(298, 70);
  ctx.lineTo(298 + Math.sin(hourAngle) * 12, 70 - Math.cos(hourAngle) * 12);
  ctx.stroke();
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(298, 70);
  ctx.lineTo(298 + 15, 70 - 6);
  ctx.stroke();
  // OPEN sign (difference: colours flip)
  ctx.save();
  ctx.translate(368, 84);
  ctx.rotate(-0.04);
  ctx.fillStyle = changed.has('sign-letter') ? '#37415c' : '#fff3d6';
  ctx.beginPath();
  ctx.roundRect(-42, -17, 84, 34, 8);
  ctx.fill();
  ctx.strokeStyle = '#8c5a33';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = changed.has('sign-letter') ? '#ff8a8a' : '#2e7d4e';
  ctx.font = '900 19px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(changed.has('sign-letter') ? 'SHUT' : 'OPEN', 0, 7);
  ctx.restore();
  // menu board (difference: star)
  ctx.fillStyle = '#37413c';
  ctx.beginPath();
  ctx.roundRect(158, 128, 84, 92, 8);
  ctx.fill();
  ctx.strokeStyle = '#8c5a33';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = '#f6ecd4';
  ctx.font = '800 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('TODAY', 200, 150);
  ctx.strokeStyle = 'rgba(246, 236, 212, 0.75)';
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(172, 166 + i * 13);
    ctx.lineTo(200 + (i % 2) * 14, 166 + i * 13);
    ctx.stroke();
  }
  if (!changed.has('menu-star')) {
    ctx.fillStyle = '#ffd23c';
    drawStar(ctx, 196, 168, 5, 10, 4.4);
  }
  // bread shelves (difference: one loaf gone)
  ctx.fillStyle = '#8c5a33';
  ctx.fillRect(404, 168, 168, 8);
  ctx.fillRect(404, 216, 168, 8);
  const loaf = (x, y, s) => {
    ctx.fillStyle = '#d99a4e';
    ctx.beginPath();
    ctx.ellipse(x, y, 19 * s, 12 * s, 0, Math.PI, 0);
    ctx.fill();
    ctx.strokeStyle = '#a96f30';
    ctx.lineWidth = 2;
    for (const dx of [-9, 0, 9]) {
      ctx.beginPath();
      ctx.moveTo(x + dx * s - 4, y - 9 * s);
      ctx.lineTo(x + dx * s + 3, y - 13 * s);
      ctx.stroke();
    }
  };
  loaf(428, 168, 1);
  if (!changed.has('loaf-count')) loaf(472, 168, 1);
  loaf(516, 168, 1);
  loaf(552, 168, 0.9);
  loaf(432, 216, 0.92);
  loaf(478, 216, 0.92);
  loaf(526, 216, 0.92);
  // jam jars (difference: label fruit)
  for (let i = 0; i < 3; i++) {
    const x = 500 + i * 26;
    ctx.fillStyle = ['#c9403d', '#e8a13c', '#7a4fd0'][i];
    ctx.beginPath();
    ctx.roundRect(x - 10, 228, 20, 26, 5);
    ctx.fill();
    ctx.fillStyle = '#f6ecd4';
    ctx.fillRect(x - 7, 236, 14, 11);
    if (i === 1) {
      ctx.fillStyle = changed.has('jar-label') ? '#7a4fd0' : '#c9403d';
      ctx.beginPath();
      ctx.arc(x, 241.5, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#8c5a33';
    ctx.fillRect(x - 11, 222, 22, 7);
  }
  // window plant (difference: blooms)
  ctx.fillStyle = '#b85c38';
  ctx.beginPath();
  ctx.moveTo(528, 132);
  ctx.lineTo(568, 132);
  ctx.lineTo(562, 158);
  ctx.lineTo(534, 158);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#3f7d4e';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  for (const dx of [-14, -5, 5, 14]) {
    ctx.beginPath();
    ctx.moveTo(548, 132);
    ctx.quadraticCurveTo(548 + dx, 112, 548 + dx * 1.5, 98 + Math.abs(dx));
    ctx.stroke();
    ctx.fillStyle = '#4e9e62';
    ctx.beginPath();
    ctx.ellipse(548 + dx * 1.5, 96 + Math.abs(dx), 7, 4.4, dx * 0.04, 0, Math.PI * 2);
    ctx.fill();
  }
  if (changed.has('plant-flower')) {
    ctx.fillStyle = '#ff8fab';
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(548 + Math.cos(a) * 6, 104 + Math.sin(a) * 6, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ffd873';
    ctx.beginPath();
    ctx.arc(548, 104, 3.6, 0, Math.PI * 2);
    ctx.fill();
  }
  // brick oven (difference: fire dies)
  ctx.fillStyle = '#a85a44';
  ctx.beginPath();
  ctx.roundRect(36, 196, 128, 122, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(90, 44, 32, 0.55)';
  ctx.lineWidth = 2;
  for (let y = 214; y < 318; y += 18) {
    ctx.beginPath();
    ctx.moveTo(40, y);
    ctx.lineTo(160, y);
    ctx.stroke();
  }
  ctx.fillStyle = '#2b1a14';
  ctx.beginPath();
  ctx.arc(100, 262, 38, Math.PI, 0);
  ctx.lineTo(138, 292);
  ctx.lineTo(62, 292);
  ctx.closePath();
  ctx.fill();
  const fireAlive = !changed.has('oven-glow');
  if (fireAlive) {
    glowCircle(ctx, 100, 262, 52, 'rgba(255, 150, 60, 0.5)');
    for (let i = 0; i < 5; i++) {
      const fx = 78 + i * 11;
      const fh = 20 + Math.sin(time * 7 + i * 1.8) * 5 + (i % 2) * 7;
      ctx.fillStyle = i % 2 ? '#ff9d3c' : '#ffd23c';
      ctx.beginPath();
      ctx.moveTo(fx - 6, 290);
      ctx.quadraticCurveTo(fx, 290 - fh, fx + 6, 290);
      ctx.closePath();
      ctx.fill();
    }
  } else {
    ctx.fillStyle = 'rgba(120, 110, 110, 0.8)';
    ctx.beginPath();
    ctx.ellipse(100, 288, 26, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(70, 288, 60, 7);
  // counter with croissants (difference: one eaten) and teapot (difference: steam)
  ctx.fillStyle = '#7a4a2b';
  ctx.fillRect(196, 282, 330, 14);
  ctx.fillStyle = '#8c5a33';
  ctx.fillRect(206, 296, 310, 34);
  ctx.fillStyle = '#6e3f22';
  for (let x = 222; x < 510; x += 42) ctx.fillRect(x, 302, 30, 22);
  const croissant = (x, y) => {
    ctx.fillStyle = '#e0a458';
    ctx.beginPath();
    ctx.ellipse(x, y, 15, 8, 0, Math.PI, 0);
    ctx.fill();
    ctx.strokeStyle = '#b57a34';
    ctx.lineWidth = 2;
    for (const dx of [-8, 0, 8]) {
      ctx.beginPath();
      ctx.moveTo(x + dx, y - 7);
      ctx.lineTo(x + dx, y);
      ctx.stroke();
    }
  };
  ctx.fillStyle = '#f6ecd4';
  ctx.beginPath();
  ctx.ellipse(252, 280, 52, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  croissant(222, 278);
  if (!changed.has('croissant-count')) croissant(250, 274);
  croissant(278, 278);
  // cake stand
  ctx.fillStyle = '#f6ecd4';
  ctx.fillRect(344, 262, 6, 20);
  ctx.beginPath();
  ctx.ellipse(347, 264, 34, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ff8fab';
  ctx.beginPath();
  ctx.roundRect(322, 232, 50, 30, 7);
  ctx.fill();
  ctx.fillStyle = '#fff3f6';
  ctx.beginPath();
  ctx.roundRect(322, 232, 50, 12, 6);
  ctx.fill();
  ctx.fillStyle = '#c9403d';
  ctx.beginPath();
  ctx.arc(347, 228, 6, 0, Math.PI * 2);
  ctx.fill();
  // teapot
  ctx.fillStyle = '#2e7d9e';
  ctx.beginPath();
  ctx.ellipse(420, 266, 24, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(398, 262);
  ctx.lineTo(382, 250);
  ctx.lineTo(396, 274);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#2e7d9e';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(446, 266, 11, -1.2, 1.2);
  ctx.stroke();
  ctx.fillStyle = '#1f5a72';
  ctx.beginPath();
  ctx.arc(420, 248, 6, 0, Math.PI * 2);
  ctx.fill();
  if (!changed.has('teapot-steam')) {
    ctx.strokeStyle = 'rgba(110, 140, 170, 0.85)';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    for (let i = 0; i < 2; i++) {
      const x = 388 + i * 10;
      const wob = Math.sin(time * 2.4 + i * 2) * 3.4;
      ctx.beginPath();
      ctx.moveTo(x, 244);
      ctx.quadraticCurveTo(x + wob, 230, x - wob, 218);
      ctx.stroke();
    }
  }
  // bakery cat on the counter (difference: scarf)
  sittingCat(ctx, 330, 298, 0.95, '#8c6a4a', false, 1);
  if (!changed.has('cat-scarf')) {
    ctx.strokeStyle = '#2e7d74';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(328, 286, 11, 0.2, Math.PI - 0.2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(338, 292);
    ctx.lineTo(342, 310);
    ctx.stroke();
  }
  // mouse hole and cheese (difference: wedge grows)
  ctx.fillStyle = '#4a3220';
  ctx.beginPath();
  ctx.arc(112, 352, 17, Math.PI, 0);
  ctx.lineTo(129, 368);
  ctx.lineTo(95, 368);
  ctx.closePath();
  ctx.fill();
  const cheeseScale = changed.has('cheese-wedge') ? 1.45 : 1;
  ctx.save();
  ctx.translate(140, 352);
  ctx.scale(cheeseScale, cheeseScale);
  ctx.fillStyle = '#ffd23c';
  ctx.beginPath();
  ctx.moveTo(-13, 8);
  ctx.lineTo(13, 8);
  ctx.lineTo(13, -8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8a13c';
  ctx.beginPath();
  ctx.arc(4, 3, 3, 0, Math.PI * 2);
  ctx.arc(9, -3, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // flour sacks
  for (const [x, s] of [[540, 1], [502, 0.82]]) {
    ctx.fillStyle = '#e8dcc0';
    ctx.beginPath();
    ctx.ellipse(x, 344, 24 * s, 20 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c9b48c';
    ctx.beginPath();
    ctx.ellipse(x, 328 * s + 16, 12 * s, 6 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

const SCENE_PAINTERS = {
  harbor: drawHarbor,
  market: drawMarket,
  garden: drawGarden,
  bakery: drawBakery,
};

/** Paint one panel of a level. `changed` flips the listed differences. */
export function paintScenePanel(ctx, level, changed, time) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, PANEL_WIDTH, PANEL_HEIGHT);
  ctx.clip();
  SCENE_PAINTERS[level.id](ctx, changed, time);
  ctx.restore();
}
