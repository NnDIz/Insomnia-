/* Детерминированный генератор дома: один seed → один дом. Работает в браузере и Node. */
(function (root) {
  "use strict";
  const WIDTH = 2500, SPACING = 205, HEIGHT = 170, STAIR = 130;

  function createRng(seed) {
    let s = seed >>> 0;
    const next = () => {
      s = (s + 0x6D2B79F5) >>> 0;
      let t = Math.imul(s ^ (s >>> 15), s | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const int = (a, b) => a + Math.floor(next() * (b - a + 1));
    const shuffle = list => {
      const a = list.slice();
      for (let i = a.length - 1; i > 0; i--) { const j = int(0, i); [a[i], a[j]] = [a[j], a[i]]; }
      return a;
    };
    return { next, int, shuffle };
  }

  // тип: название, допустимая мебель [вид, ширина]
  const TYPES = {
    entry: ["Прихожая", [["shelf", 84], ["chair", 80], ["table", 130]]],
    sofa: ["Гостиная", [["sofa", 130], ["table", 130], ["shelf", 84], ["chair", 80]]],
    kitchen: ["Кухня", [["kitchen", 130], ["table", 130], ["washer", 76]]],
    bath: ["Ванная", [["washer", 76], ["shelf", 84]]],
    bed: ["Спальня", [["bed", 150], ["shelf", 84], ["desk", 130]]],
    toy: ["Детская", [["bed", 150], ["chair", 80], ["shelf", 84]]],
    desk: ["Кабинет", [["desk", 130], ["shelf", 84], ["chair", 80]]],
    table: ["Столовая", [["table", 130], ["chair", 80], ["shelf", 84]]],
    shelf: ["Кладовая", [["shelf", 84], ["chair", 80]]],
    washer: ["Прачечная", [["washer", 76], ["shelf", 84], ["table", 130]]],
    hall: ["Коридор", [["chair", 80], ["shelf", 84]]]
  };
  const REQUIRED = ["sofa", "kitchen", "bath", "bed"];
  const NAMES = ["СТАРЫЙ ОСОБНЯК", "ДОХОДНЫЙ ДОМ", "ЗАГОРОДНЫЙ ДОМ", "ПЕРЕКОШЕННЫЙ ДОМ"];

  function buildHouse(seed) {
    const rng = createRng(seed);
    const total = rng.int(10, 12);
    const counts = [3, 3, 3];
    for (const level of rng.shuffle([0, 1, 2]).slice(0, total - 9)) counts[level]++;

    const optional = rng.shuffle(Object.keys(TYPES).filter(k => k !== "entry" && !REQUIRED.includes(k)));
    const kinds = rng.shuffle(REQUIRED.concat(optional, rng.shuffle(["bed", "hall", "shelf"])).slice(0, total - 1));
    kinds.unshift("entry");

    const floors = [], rooms = [], stairs = [];
    counts.forEach((count, level) => {
      const y = -level * SPACING;
      floors.push({ id: level, y, ceiling: y - HEIGHT, segments: [{ x: 0, w: WIDTH }] });
      const weights = Array.from({ length: count }, () => 2 + rng.next() * 1.5);
      const sum = weights.reduce((a, b) => a + b, 0);
      let x = 0;
      weights.forEach((weight, i) => {
        const w = i === count - 1 ? WIDTH - x : Math.round(WIDTH * weight / sum);
        const id = rooms.length, kind = kinds[id];
        rooms.push({ id, floor: level, name: TYPES[kind][0], kind, x, w, y, ceiling: y - HEIGHT,
          window: rng.next() > .35, light: rng.next() > .55, objects: [], furniture: [], checked: false });
        x += w;
      });
    });

    for (let level = 0; level < floors.length - 1; level++) {
      // лестницы соседних пролётов не накладываются друг на друга
      let sx;
      do sx = rng.int(200, WIDTH - 200 - STAIR);
      while (stairs.some(s => Math.abs(s.x - sx) < STAIR + 120));
      stairs.push({ id: level, x: sx, w: STAIR, from: level, to: level + 1,
        lowerY: floors[level].y, upperY: floors[level + 1].y });
    }

    for (const room of rooms) {
      const busy = stairs.filter(s => s.from === room.floor || s.to === room.floor).map(s => [s.x, s.x + s.w]);
      const free = (a, b) => a >= room.x + 12 && b <= room.x + room.w - 12 && busy.every(z => b <= z[0] || a >= z[1]);
      const place = width => {
        for (let tries = 0; tries < 40; tries++) {
          const left = room.x + rng.int(12, Math.max(12, room.w - width - 12));
          if (free(left, left + width)) { busy.push([left, left + width]); return left + width / 2; }
        }
        return null;
      };
      const add = (type, label) => { const x = place(30); if (x !== null) room.objects.push({ type, label, x, used: false }); };
      add("switch", "Выключатель");
      add("drawer", "Ящик");
      if (rng.next() > .5) add("note", "Записка");
      for (const [kind, width] of rng.shuffle(TYPES[room.kind][1]).slice(0, rng.int(1, 3))) {
        const x = place(width);
        if (x !== null) room.furniture.push({ kind, x, w: width });
      }
    }
    return { seed: seed >>> 0, floors, rooms, stairs, width: WIDTH, layoutName: NAMES[rng.int(0, NAMES.length - 1)] };
  }

  const api = { createRng, buildHouse };
  if (typeof module !== "undefined") module.exports = api; else root.House = api;
})(this);
