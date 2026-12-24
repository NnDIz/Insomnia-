/* Лестницы: подняться — запрыгнуть, спуститься — встать над пролётом и нажать «вниз». */
(function (root) {
  "use strict";
  const heightAt = (s, cx) => s.lowerY - (s.lowerY - s.upperY) * Math.max(0, Math.min(1, (cx - s.x) / s.w));
  // приземление на ступени сверху; пешком по полу сюда не попасть
  const land = (stairs, oldCx, cx, oldFeet, feet, jumping = false) => jumping ? stairs.find(s =>
    cx > s.x + 8 && cx < s.x + s.w && oldFeet <= heightAt(s, oldCx) + 1 && oldFeet <= s.lowerY && feet >= heightAt(s, cx) && oldFeet > s.upperY) || null : null;
  const below = (stairs, cx, floorY) => stairs.find(s => s.upperY === floorY && cx >= s.x && cx <= s.x + s.w) || null;
  // шаг по лестнице; exit — этаж, на который сошли
  function walk(s, cx) {
    if (cx >= s.x + s.w) return { cx: s.x + s.w + 1, y: s.upperY, exit: true };
    if (cx <= s.x) return { cx: s.x - 1, y: s.lowerY, exit: true };
    return { cx, y: heightAt(s, cx), exit: false };
  }
  const api = { heightAt, land, below, walk };
  if (typeof module !== "undefined") module.exports = api; else root.Stairs = api;
})(this);
