/* Логика ночи без DOM: таймер, напряжение, рассудок, аномалии. */
(function (root) {
  "use strict";
  const MODES = { 5: { gap: [14, 24], max: 2 }, 10: { gap: [20, 34], max: 3 }, 30: { gap: [26, 48], max: 4 } };
  // drain — рассудок в секунду рядом; fix — объект, которым устраняется; wait — сколько не быть в комнате
  const ANOMALIES = {
    flicker: { drain: .7, fix: "switch", text: "Где-то трещит лампа." },
    rattle: { drain: .9, fix: "drawer", text: "Что-то скребётся внутри ящика." },
    figure: { drain: 2.2, wait: 8, text: "Тебе кажется, что в доме стоит кто-то ещё." }
  };
  function createNight(house, minutes, rng) {
    const mode = MODES[minutes];
    return { mode, rng, rooms: house.rooms.length, duration: minutes * 60, time: 0, sanity: 100, tension: 0,
      next: mode.gap[0], active: [], resolved: 0, result: null };
  }
  function update(n, dt, roomId, lit) {
    const events = [];
    if (n.result) return events;
    n.time = Math.min(n.duration, n.time + dt);
    n.tension = Math.min(1, n.time / n.duration * .7 + n.active.length * .1);
    n.next -= dt;
    if (n.next <= 0) {
      n.next = (n.mode.gap[0] + n.rng.next() * (n.mode.gap[1] - n.mode.gap[0])) * (1 - n.tension * .4);
      const free = [...Array(n.rooms).keys()].filter(id => id !== roomId && !n.active.some(a => a.room === id));
      if (n.active.length < n.mode.max && free.length) {
        const types = Object.keys(ANOMALIES), type = types[n.rng.int(0, types.length - 1)];
        n.active.push({ type, room: free[n.rng.int(0, free.length - 1)], away: 0 });
        events.push(ANOMALIES[type].text);
      }
    }
    let drain = lit ? 0 : .15;
    n.active = n.active.filter(a => {
      const def = ANOMALIES[a.type];
      if (a.room === roomId) { drain += def.drain; a.away = 0; return true; }
      a.away += dt;
      return !(def.wait && a.away >= def.wait);
    });
    // в освещённой спокойной комнате рассудок медленно возвращается
    n.sanity = Math.max(0, Math.min(100, n.sanity + (drain ? -drain : .5) * dt));
    if (n.sanity <= 0) n.result = "lost";
    else if (n.time >= n.duration) n.result = "won";
    return events;
  }
  function rewind(n, dt) {
    if (n.result) return;
    n.time = Math.max(0, n.time - dt * 2);
    n.next += dt * 2;
    n.tension = Math.max(0, n.time / n.duration * .7 + n.active.length * .1);
  }
  function resolve(n, roomId, object) {
    const i = n.active.findIndex(a => a.room === roomId && ANOMALIES[a.type].fix === object);
    if (i < 0) return false;
    n.active.splice(i, 1); n.resolved++; n.sanity = Math.min(100, n.sanity + 6);
    return true;
  }
  const api = { createNight, update, rewind, resolve, MODES, ANOMALIES };
  if (typeof module !== "undefined") module.exports = api; else root.Night = api;
})(this);
