/* Три существа с разными правилами. Одновременно в доме не больше одного. */
(function (root) {
  "use strict";
  const KINDS = ["watcher", "crawler", "mimic"];
  const SIGNS = { watcher: "Ты чувствуешь на себе взгляд.", crawler: "Что-то царапает пол. Оно слышит шаги.", mimic: "Здесь стало на одну вещь больше." };
  function createMonsters(rng, minutes) {
    return { rng, active: null, wait: minutes === 5 ? 35 : minutes === 10 ? 50 : 70 };
  }
  // p: {x, floor, room:{x,w}, moving, hidden, tension, doors, width}
  function update(m, dt, p) {
    const out = { drain: 0, hit: 0, events: [] };
    const leave = text => { m.active = null; m.wait = 30 + m.rng.next() * 40 * (1 - p.tension * .5); if (text) out.events.push(text); };
    const a = m.active;
    if (!a) {
      m.wait -= dt;
      if (m.wait > 0) return out;
      const kind = KINDS[m.rng.int(0, 2)];
      let x = p.x < p.width / 2 ? p.x + 420 : p.x - 420;
      if (kind === "mimic") x = p.x < p.room.x + p.room.w / 2 ? p.room.x + p.room.w - 40 : p.room.x + 40;
      m.active = { kind, x, floor: p.floor, age: 0 };
      out.events.push(SIGNS[kind]);
      return out;
    }
    a.age += dt;
    if (p.hidden) { if (a.age > 4) leave("Шаги затихли."); return out; }
    const same = a.floor === p.floor, dist = Math.abs(a.x - p.x);
    if (a.kind === "watcher") { // смотрит издалека, исчезает при приближении
      if (same && dist < 170) leave("Там никого нет.");
      else if (a.age > 20) leave();
      else if (same && dist < 600) out.drain = 1.2;
    } else if (a.kind === "crawler") { // идёт на звук шагов, закрытые двери его держат
      if (same && p.moving && !p.hidden) {
        const nx = a.x + Math.sign(p.x - a.x) * Math.min(dist, (120 + 60 * p.tension) * dt);
        if (!p.doors.some(d => !d.open && d.floor === a.floor && (d.x - a.x) * (d.x - nx) <= 0)) a.x = nx;
      }
      if (same) out.drain = .6;
      if (same && !p.hidden && a.age > 2 && Math.abs(a.x - p.x) < 24) { out.hit = 25; leave("Холодные пальцы сомкнулись на щиколотке!"); }
      else if (a.age > 25) leave("Царапанье стихло.");
    } else { // подменыш притворяется ящиком и подрагивает
      if (same && dist < 30) { out.hit = 15; leave("Это был не ящик."); }
      else if (a.age > 30) leave();
    }
    return out;
  }
  const api = { createMonsters, update, KINDS };
  if (typeof module !== "undefined") module.exports = api; else root.Monsters = api;
})(this);
