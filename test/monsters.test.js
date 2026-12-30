const test = require("node:test"), assert = require("node:assert");
const { createRng } = require("../src/generator.js");
const M = require("../src/monsters.js");
const player = o => Object.assign({ x: 500, floor: 0, room: { x: 0, w: 900 }, moving: false, hidden: false, tension: .5, doors: [], width: 2500 }, o);
const spawn = (kind, x) => { const m = M.createMonsters(createRng(1), 5); m.active = { kind, x, floor: 0, age: 3 }; return m; };

test("каждое существо рано или поздно уходит", () => {
  for (const kind of M.KINDS) { const m = spawn(kind, 1500); for (let i = 0; i < 400; i++) M.update(m, .1, player()); assert.strictEqual(m.active, null, kind); }
});
test("ползущий: шаги выдают, укрытие и дверь спасают", () => {
  const go = o => { const m = spawn("crawler", 700); let hit = 0; for (let i = 0; i < 100; i++) hit += M.update(m, .1, player(o)).hit; return hit; };
  assert.strictEqual(go({ moving: true }), 25);
  assert.strictEqual(go({ moving: true, hidden: true }), 0);
  assert.strictEqual(go({ moving: true, doors: [{ x: 600, floor: 0, open: false }] }), 0);
});
test("наблюдатель исчезает вблизи", () => { const m = spawn("watcher", 600); M.update(m, .1, player()); assert.strictEqual(m.active, null); });

test("фонарь отталкивает преследователя только если направлен на него", () => {
  const lit = spawn("stalker", 600);
  M.update(lit, .5, player({ flashlightOn: true, face: 1 }));
  assert.ok(lit.active.x > 600);
  const dark = spawn("stalker", 600);
  M.update(dark, .5, player({ flashlightOn: false, face: 1 }));
  assert.ok(dark.active.x < 600);
});
test("ползущий слышит шаги в темноте, но не находит спрятавшегося игрока", () => {
  const dark = spawn("crawler", 700);
  M.update(dark, .5, player({ moving: true, flashlightOn: false }));
  assert.ok(dark.active.x < 700);
  const hidden = spawn("crawler", 700);
  const out = M.update(hidden, .5, player({ moving: true, hidden: true, flashlightOn: false }));
  assert.strictEqual(out.hit, 0);
});
