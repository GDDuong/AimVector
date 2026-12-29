const assert = require("node:assert/strict");
const recommend = require("../ui/recommend.js");
function fixture() {
  const base = { sens: 1, parts: [48, 47], score: 47.5, accuracy: 0.9 };
  const leader = { sens: 1.25, parts: [52, 53], score: 52.5, accuracy: 0.88 };
  const run = (sens) => ({ sens, input: "Raw", metrics: [0.9, 3] });
  return {
    base,
    rows: [leader, base],
    pair: [1, 1.25],
    runs: [1, 1.25, 1.25, 1].map(run),
    verify: [run(1), run(1.25)],
  };
}
const result = (s = fixture(), history = [], checks = [48, 52]) =>
  recommend(s, checks, history, "setup", (v) => v);
const win = result();
assert.equal(win.conf, "Moderate");
assert.equal(win.best, 1.25);
assert.equal(result(fixture(), [win, win]).conf, "High");
const fail = result(fixture(), [], [50, 51]);
assert.equal(fail.best, 1);
const conflict = result(fixture(), [fail]);
assert.equal(conflict.conf, "Low");
assert.equal(result(fixture(), [conflict, fail]).best, 1.25);
assert.equal(
  result(fixture(), [{}, { evidence: { signature: "different" } }, win])
    .evidence.total,
  2,
);
assert.equal(result(fixture(), [win, win, win, win, fail]).evidence.total, 5);
for (const mutate of [
  (s) => (s.rows[0].parts[1] = 46),
  (s) => (s.rows[0].score = 48),
  (s) => (s.verify[1].metrics[0] = 0.82),
  (s) => (s.rows[0].accuracy = 0.8),
  (s) => (s.verify[0].input = "Compatibility"),
  (s) => s.runs.slice(2).forEach((r) => (r.metrics = [0.7, 2])),
]) {
  const s = fixture();
  mutate(s);
  assert.equal(result(s, [win, win]).best, 1);
}
const current = fixture();
current.base = current.rows[0];
assert.equal(result(current).best, 1.25);
assert.match(result(current).evidence.reason, /current setting won/);
const previous = (winner) => ({ evidence: { ...win.evidence, winner } });
assert.equal(result(fixture(), [previous(1.3)]).best, 1.25);
assert.equal(result(fixture(), [previous(1.32)]).best, 1);
assert.equal(result(fixture(), [previous(1)]).best, 1);
const reversed = fixture();
reversed.pair.reverse();
reversed.verify.reverse();
assert.equal(result(reversed, [], [52, 48]).best, 1.25);
const limits = fixture();
limits.rows[0].accuracy = 0.85;
limits.rows[0].score = 49;
assert.equal(result(limits).best, 1.25);
const third = fixture();
third.rows.splice(1, 0, { sens: 1.1, score: 51.5 });
third.runs.push(...[1, 2].map(() => ({ ...third.runs[0], sens: 1.1 })));
assert.equal(result(third).best, 1);
console.log("Recommendation checks passed");
