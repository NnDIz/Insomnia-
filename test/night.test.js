const test = require("node:test"), assert = require("node:assert");
const { buildHouse, createRng } = require("../src/generator.js");
const N = require("../src/night.js");
const make = (m, seed = 3) => N.createNight(buildHouse(seed), m, createRng(seed));
const run = (n, room, lit, sec) => { for (let i = 0; i < sec * 10 && !n.result; i++) N.update(n, .1, room, lit); };

test("все три режима заканчиваются победой, если избегать аномалий", () => {
  for (const m of [5, 10, 30]) { const n = make(m); run(n, -1, true, m * 60 + 1); assert.strictEqual(n.result, "won"); }
});
test("рассудок кончается рядом с фигурой в темноте", () => {
  const n = make(5); n.active.push({ type: "figure", room: 0, away: 0 }); run(n, 0, false, 100); assert.strictEqual(n.result, "lost");
});
test("аномалия устраняется только своим объектом, фигура пережидается", () => {
  const n = make(5); n.active.push({ type: "flicker", room: 1, away: 0 }, { type: "figure", room: 2, away: 0 });
  assert.ok(!N.resolve(n, 1, "drawer")); assert.ok(N.resolve(n, 1, "switch"));
  run(n, 0, true, 9); assert.ok(!n.active.some(a => a.type === "figure" && a.room === 2));
});
