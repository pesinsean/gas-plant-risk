const assert = require('assert'), fs = require('fs'), path = require('path');
const M = require('../margin.js');
const close = (a, b, t, m) => assert(Math.abs(a - b) <= t, `${m}: ${a} is not within ${t} of ${b}`);
let n = 0; const test = (name, f) => { f(); n++; console.log('ok', name); };
const real = M.stats(M.real()), mixed = M.stats(M.mixed().flat());

test('margin.js matches data/prices.csv', () => assert.deepEqual(M.DATA, fs.readFileSync(path.join(__dirname, '../data/prices.csv'), 'utf8').trim().split('\n').slice(1).map(l => l.split(',').map(Number))));
test('2022 worked out by hand', () => close(M.margin(80.14, 7.21), 80.14 - 7.549 * 7.21 - 3.39, 1e-9, '2022'));
test('real years sit on the diagonal of the grid', () => M.real().forEach((x, i) => assert.equal(x, M.mixed()[i][i])));
test('both sets have the same average', () => close(real.mean, mixed.mean, 1e-9, 'average'));
test('1 of 11 real years lost money, against 36 of 121 mixed-up years', () => { assert.equal(real.losses, 1); assert.equal(mixed.losses, 36); assert.equal(mixed.n, 121); });
test('mixed-up years swing 2.5 times as much', () => { close(real.sd, 7.3, 0.05, 'real'); close(mixed.sd, 18.1, 0.05, 'mixed'); close(mixed.sd / real.sd, 2.47, 0.01, 'ratio'); });
test('the swing is more than twice as big for every plant from new to simple turbine, whatever the upkeep', () => {
  for (let h = 6226; h <= 11010; h += 50) for (const u of [0, 3.39, 10]) assert(M.stats(M.mixed(h, u).flat()).sd / M.stats(M.real(h, u)).sd > 2, h);
});
test('without 2022 it is still more than 1.5 times as big', () => {
  const D = M.DATA.filter(d => d[0] !== 2022), r = M.stats(D.map(d => M.margin(d[1], d[2]))), m = M.stats(D.flatMap(g => D.map(p => M.margin(p[1], g[2]))));
  console.log('   without 2022:', r.sd.toFixed(2), m.sd.toFixed(2), (m.sd / r.sd).toFixed(2)); assert(m.sd / r.sd > 1.5);
});
test('gas and power prices have a correlation of 0.91', () => close(M.link(), 0.91, 0.005, 'correlation'));
test('drawing 200,000 random pairs gives the same answer as the 121 pairs', () => {
  let x = 7; const rnd = () => (x = x * 16807 % 2147483647) / 2147483647, D = M.DATA, a = [];
  for (let i = 0; i < 2e5; i++) a.push(M.margin(D[Math.floor(rnd() * 11)][1], D[Math.floor(rnd() * 11)][2]));
  let s = 0, q = 0, l = 0; for (const v of a) { s += v; q += v * v; if (v < 0) l++; }
  close(Math.sqrt(q / 2e5 - (s / 2e5) ** 2), mixed.sd, 0.15, 'spread'); close(l / 2e5, 36 / 121, 0.005, 'share of losses');
});
test("moves with the market monitor's yearly estimate for a new gas plant, 2015 to 2024 (correlation 0.89)", () => {
  const theirs = [97923, 78751, 60345, 90339, 60375, 46747, 82983, 165402, 90055, 98094], ours = M.real().slice(0, 10); // $ per MW-year, Table 7-11
  const a = M.stats(theirs), b = M.stats(ours);
  close(theirs.reduce((s, x, i) => s + (x - a.mean) * (ours[i] - b.mean), 0) / 10 / a.sd / b.sd, 0.89, 0.005, 'correlation');
  assert.equal(theirs.indexOf(a.high), ours.indexOf(b.high)); assert.equal(M.DATA[theirs.indexOf(a.low)][0], 2020); assert.equal(M.DATA[ours.indexOf(b.low)][0], 2021);
});
console.log(n + ' tests passed');
