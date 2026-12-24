const test = require("node:test"), assert = require("node:assert");
const S = require("../src/stairs.js");
const s = { x: 500, w: 130, lowerY: 0, upperY: -205 };

test("лестница доступна обычным движением без прыжка", () => {
  assert.strictEqual(S.heightAt(s, 500), 0);
  assert.strictEqual(S.heightAt(s, 565), -102.5);
  assert.strictEqual(S.heightAt(s, 630), -205);
});
test("на пролёт можно войти с нижнего и верхнего этажей", () => {
  assert.deepStrictEqual(S.walk(s, 565), { cx: 565, y: -102.5, exit: false });
  assert.deepStrictEqual(S.walk(s, 631), { cx: 631, y: -205, exit: true });
  assert.deepStrictEqual(S.walk(s, 499), { cx: 499, y: 0, exit: true });
});
test("движение по лестнице не требует прыжка или отдельной кнопки", () => {
  let cx = 500, result;
  for (let i = 0; i < 10; i++) { cx += 10; result = S.walk(s, cx); }
  assert.strictEqual(result.exit, false);
  assert.strictEqual(result.y, S.heightAt(s, cx));
});
