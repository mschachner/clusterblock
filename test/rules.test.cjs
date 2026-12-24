// node test/rules.test.cjs
const test = require('node:test'), A = require('node:assert'), fs = require('fs'), path = require('path');
(0, eval)(fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8').match(/<script id="rules">([\s\S]*?)<\/script>/)[1]);
const { Game, cells, H } = globalThis.Rules;
let s = 7; const rng = () => (s = s * 16807 % 2147483647) / 2147483647;
const mk = (...a) => { const g = new Game({ rng, players: a.length }); a.forEach(i => g.join(i)); return g; }, count = g => g.b.flat().filter(v => v !== null).length;
const put = (P, t, x, y, r = 0) => Object.assign(P, { cur: { t, r, x, y }, fall: 0, lock: 0, down: false });
test('the chosen player count sets the width and how many can join; queues are separate', () => {
  A.deepEqual([1, 2, 3, 4].map(players => new Game({ players }).W), [10, 14, 18, 22]);
  const g = mk(3, 0); A.equal(g.join(1), false); A.deepEqual(g.ps.map(p => p.seat), [0, 3]);
  const q = [...g.ps[1].queue]; g.ps[0].cur = null; g.spawn(g.ps[0]); A.deepEqual(g.ps[1].queue, q);
});
test('two players finish one row together', () => {
  const g = mk(0, 1); g.b[H - 1] = g.b[H - 1].map((_, x) => x < 6 ? 0 : null);
  put(g.ps[0], 'I', 6, H - 2); put(g.ps[1], 'I', 10, H - 2);
  g.press(0, 'D'); A.equal(g.lines, 0); g.press(1, 'D'); A.equal(g.lines, 1); A.equal(g.score, 100); A.equal(count(g), 0);
});
test('falling pieces block each other, and one on top waits without locking', () => {
  const g = mk(0, 1); put(g.ps[0], 'O', 4, 10); put(g.ps[1], 'O', 6, 10);
  g.press(0, 'R'); A.equal(g.ps[0].cur.x, 4);
  put(g.ps[0], 'O', 6, 8); A.equal(g.sink(g.ps[0]), false); A.equal(g.resting(g.ps[0]), false); A.ok(g.sink(g.ps[1])); A.ok(g.sink(g.ps[0]));
});
test('holding down does not carry into the next piece', () => {
  const g = mk(0); put(g.ps[0], 'O', 4, 5); g.press(0, 'D'); for (let i = 0; i < 200 && !count(g); i++) g.tick(16);
  A.equal(count(g), 4); A.equal(g.ps[0].down, false);
});
test('200 random four-player games stay legal and end', () => {
  for (let n = 0; n < 200; n++) {
    const g = new Game({ rng, players: 1 + (n >> 1) % 4, slam: n % 2 === 0 }); let i = 0; g.join(n % 4);
    for (; i < 60000 && !g.over; i++) {
      if (i % 40 === 39) g.join(Math.floor(i / 40) % 4);
      const seat = Math.floor(rng() * 4), k = 'ULDR'[Math.floor(rng() * 4)]; if (rng() < .5) g.press(seat, k); else g.release(seat, k);
      g.tick(50);
      const live = g.ps.filter(p => p.cur).flatMap(p => { A.ok(!g.stack(p.cur)); return cells(p.cur).map(String); });
      A.equal(new Set(live).size, live.length); A.ok(g.b.length === H && g.b.every(r => r.length === g.W));
    }
    A.ok(g.over);
  }
});
