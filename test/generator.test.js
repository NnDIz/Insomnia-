const test = require("node:test"), assert = require("node:assert");
const { buildHouse } = require("../src/generator.js");

test("один seed — один дом", () => assert.deepStrictEqual(buildHouse(77), buildHouse(77)));

test("5000 домов проходимы и корректны", () => {
  for (let seed = 1; seed <= 5000; seed++) {
    const h = buildHouse(seed), where = "seed " + seed;
    assert.ok(h.rooms.length >= 10 && h.rooms.length <= 12, where);
    for (const kind of ["entry", "sofa", "kitchen", "bath", "bed"]) assert.ok(h.rooms.some(r => r.kind === kind), where + " " + kind);
    for (const f of h.floors) {
      let end = 0;
      for (const r of h.rooms.filter(r => r.floor === f.id)) { assert.strictEqual(r.x, end, where); assert.ok(r.w >= 400, where); end += r.w; }
      assert.strictEqual(end, h.width, where);
    }
    assert.deepStrictEqual(h.stairs.map(s => [s.from, s.to]), [[0, 1], [1, 2]], where);
    for (const r of h.rooms) {
      assert.ok(r.objects.some(o => o.type === "switch") && r.objects.some(o => o.type === "drawer"), where);
      const boxes = r.furniture.map(i => [i.x - i.w / 2, i.x + i.w / 2])
        .concat(r.objects.map(o => [o.x - 15, o.x + 15]))
        .concat(h.stairs.filter(s => s.from === r.floor || s.to === r.floor).map(s => [s.x, s.x + s.w]))
        .sort((a, b) => a[0] - b[0]);
      // лестницы вне комнаты не пересекаются с её предметами
      boxes.forEach((b, i) => i && assert.ok(b[0] >= boxes[i - 1][1], where + " пересечение в комнате " + r.id));
    }
  }
});
