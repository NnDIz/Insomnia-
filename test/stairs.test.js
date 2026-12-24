const test = require("node:test"), assert = require("node:assert");
const S = require("../src/stairs.js");
const s = { x: 500, w: 130, lowerY: 0, upperY: -205 };

test("пешком проходим мимо, прыжком заходим", () => {
  for (let cx = 490; cx < 640; cx += 3) assert.strictEqual(S.land([s], cx - 3, cx, 0, 7, false), null);
  assert.strictEqual(S.land([s], 527, 530, -60, -40, false), null, "падение без прыжка не должно подключать лестницу");
  assert.strictEqual(S.land([s], 527, 530, -60, -40, true), s, "только прыжок позволяет приземлиться на лестницу");
});
test("спуск только стоя над лестницей на верхнем этаже", () => {
  assert.strictEqual(S.below([s], 560, -205), s);
  assert.strictEqual(S.below([s], 700, -205), null);
  assert.strictEqual(S.below([s], 560, 0), null);
});
test("по лестнице можно дойти до обоих этажей", () => {
  assert.deepStrictEqual(S.walk(s, 631), { cx: 631, y: -205, exit: true });
  assert.deepStrictEqual(S.walk(s, 499), { cx: 499, y: 0, exit: true });
});
