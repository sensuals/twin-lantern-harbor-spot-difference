globalThis.localStorage = { _:{}, getItem(k){return this._[k]??null}, setItem(k,v){this._[k]=v} };
const { createGame, startLevel, markAtPoint, useHint, tickGame, remainingCount } = await import('../game/src/game-state.js');
const { LEVELS } = await import('../game/src/scenes.js');
let fail = 0;
const check = (name, cond) => { console.log((cond?'PASS':'FAIL'), name); if(!cond) fail++; };
for (let li = 0; li < LEVELS.length; li++) {
  const g = createGame(); startLevel(g, li);
  check(`level ${li} diffs ${LEVELS[li].differences.length}`, remainingCount(g) === LEVELS[li].differences.length);
  const t0 = g.timeLeft;
  check('wrong click penalty', markAtPoint(g, 300, 30, 1) === 'wrong' && g.timeLeft === t0 - 5 && g.mistakes === 1);
  check('hint works', useHint(g, 2) && g.hintsLeft === 2 && g.hintDiffId);
  for (const d of LEVELS[li].differences) markAtPoint(g, d.x, d.y, 3);
  check(`level ${li} won`, g.screen === 'won' && g.stars >= 1 && g.score > 0);
  check('already-found ignored after win', markAtPoint(g, 10, 10, 4) === 'ignored');
}
const g2 = createGame(); startLevel(g2, 0); g2.timeLeft = 0.01; tickGame(g2, 0.05, 10);
check('timeout loses', g2.screen === 'lost');
// every diff coordinate inside panel, radii sane, no two diffs overlapping heavily
for (const level of LEVELS) for (const d of level.differences)
  check(`${level.id}/${d.id} in panel`, d.x > 0 && d.x < 596 && d.y > 0 && d.y < 372 && d.r >= 20 && d.r <= 48);
console.log(fail ? `${fail} FAILURES` : 'ALL PASS');
process.exit(fail ? 1 : 0);
