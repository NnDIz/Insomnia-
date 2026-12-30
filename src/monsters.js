/* Существо — отдельная модель поведения. Одновременно в доме не больше одного. */
(function (root) {
  "use strict";
  const KINDS = ["watcher", "crawler", "mimic", "stalker"];
  const SIGNS = {
    watcher: "На стене шевельнулась чужая тень.",
    crawler: "По полу прокатился сухой скрежет. Оно услышало тебя.",
    mimic: "Кажется, в комнате появился лишний предмет.",
    stalker: "В дальнем конце коридора кто-то стоит."
  };
  function createMonsters(rng, minutes) {
    return { rng, active: null, wait: minutes === 5 ? 28 : minutes === 10 ? 42 : 58, lastKind: null };
  }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function doorStop(from, to, floor, doors) {
    let target = to;
    for (const door of doors || []) {
      if (door.open || door.floor !== floor) continue;
      const side = Math.sign(from - door.x);
      if (side && (door.x - from) * (door.x - target) <= 0) target = door.x + side * 22;
    }
    return target;
  }
  function moveMonster(a, target, p, out) {
    const next = clamp(target, 24, p.width - 24);
    const stopped = doorStop(a.x, next, a.floor, p.doors);
    const blocked = Math.abs(stopped - next) > 1;
    if (blocked && !a.doorBlocked) out.events.push(a.kind === "crawler" ? "С той стороны двери послышался скрежет." : "За дверью кто-то тяжело навалился на дерево.");
    a.doorBlocked = blocked;
    a.x = stopped;
  }
  function chooseKind(rng, lastKind, habits = {}) {
    const run = clamp(habits.running || 0, 0, 1);
    const hide = clamp(habits.hiding || 0, 0, 1);
    const light = clamp(habits.flashlight || 0, 0, 1);
    const weights = { watcher: 1 + hide * 2.6, crawler: 1 + run * 2.6,
      mimic: 1 + light * 2.6, stalker: 1 };
    const choices = KINDS.filter(kind => kind !== lastKind);
    const total = choices.reduce((sum, kind) => sum + weights[kind], 0);
    let roll = rng.next() * total;
    for (const kind of choices) { roll -= weights[kind]; if (roll < 0) return kind; }
    return choices[choices.length - 1];
  }
  function update(m, dt, p) {
    const out = { drain: 0, hit: 0, events: [] };
    const leave = text => {
      m.lastKind = m.active && m.active.kind;
      m.active = null;
      m.wait = 24 + m.rng.next() * 36 * (1 - clamp(p.tension || 0, 0, 1) * .45);
      if (text) out.events.push(text);
    };
    let a = m.active;
    if (!a) {
      m.wait -= dt;
      if (m.wait > 0) return out;
      const habits = p.habits || {};
      const kind = chooseKind(m.rng, m.lastKind, habits);
      const room = p.room || { x: 0, w: p.width };
      let x = p.x < p.width / 2 ? Math.min(p.width - 80, p.x + 420) : Math.max(80, p.x - 420);
      let targetRoomId = null;
      const hideRoom = p.memoryProfile && p.memoryProfile.hideRoom;
      if (kind === "watcher" && hideRoom && hideRoom.floor === p.floor) {
        const candidate = hideRoom.x + (p.x < hideRoom.x + hideRoom.w / 2 ? hideRoom.w - 52 : 52);
        if (Math.abs(candidate - p.x) > 180) { x = candidate; targetRoomId = hideRoom.id; }
      }
      if (kind === "mimic") x = p.x < room.x + room.w / 2 ? room.x + room.w - 42 : room.x + 42;
      if (kind === "stalker") x = p.x < p.width / 2 ? p.width - 90 : 90;
      m.active = { kind, x: clamp(x, 24, p.width - 24), floor: p.floor, age: 0, phase: 0, originX: x,
        targetRoomId, soundTargetX: p.x, soundT: 0,
        adaptation: { running: clamp(habits.running || 0, 0, 1), hiding: clamp(habits.hiding || 0, 0, 1), flashlight: clamp(habits.flashlight || 0, 0, 1) } };
      out.events.push(SIGNS[kind]);
      return out;
    }
    a.age = Number.isFinite(a.age) ? a.age + dt : dt;
    a.phase = Number.isFinite(a.phase) ? a.phase : 0;
    a.soundT = Number.isFinite(a.soundT) ? a.soundT : 0;
    a.soundTargetX = Number.isFinite(a.soundTargetX) ? a.soundTargetX : a.x;
    a.echoing = !!a.echoing;
    a.doorBlocked = !!a.doorBlocked;
    const same = a.floor === p.floor;
    const dist = Math.abs(a.x - p.x);
    const protectedByFurniture = !!p.hidden;
    if (protectedByFurniture) {
      if (a.kind === "watcher") out.drain = .15;
      if (a.age > 5) leave("Когда ты выбрался, коридор уже был пуст.");
      return out;
    }
    if (a.kind === "watcher") {
      // Он не атакует: долгое наблюдение постепенно ломает рассудок.
      if (same && dist < 155) leave("Ты моргнул — и силуэт исчез.");
      else if (a.age > 24) leave();
      else if (same && dist < 680) {
        const remembered = a.targetRoomId !== null && p.room && p.room.id === a.targetRoomId;
        out.drain = (1.05 + (1 - dist / 680) * .7) * (remembered ? 1.28 : 1);
      }
    } else if (a.kind === "crawler") {
      // Слышит шаги даже в темноте. Закрытая дверь действительно блокирует его.
      const running = clamp((p.habits || {}).running || 0, 0, 1);
      const noisyDoor = (p.doors || []).filter(d => d.floor === a.floor && d.noiseT > 0)
        .sort((left, right) => right.noiseT - left.noiseT)[0];
      if (same && p.moving) { a.soundTargetX = p.x; a.soundT = running > .3 ? 2.8 + running * 1.7 : 0; }
      else a.soundT = Math.max(0, (a.soundT || 0) - dt);
      if (noisyDoor) { a.soundTargetX = noisyDoor.noiseX; a.soundT = Math.max(a.soundT || 0, Math.min(noisyDoor.noiseT, 3.5)); }
      const hearsEcho = same && !p.moving && ((a.soundT > 0 && running > .3) || !!noisyDoor);
      if (hearsEcho && !a.echoing) out.events.push(noisyDoor ? "Скрежет направился к двери, которую ты тронул." : "Скрежет не стих, когда ты остановился.");
      a.echoing = hearsEcho;
      if (same && (p.moving || hearsEcho)) {
        const target = p.moving ? p.x : a.soundTargetX;
        const remaining = Math.abs(target - a.x);
        const visited = p.memoryProfile && p.memoryProfile.visitedRoom;
        const familiarRoute = visited && p.room && visited.id === p.room.id ? .12 : 0;
        const speed = (105 + 105 * clamp(p.tension || 0, 0, 1)) * (1 + running * .28 + familiarRoute);
        const nx = a.x + Math.sign(target - a.x) * Math.min(remaining, speed * dt);
        moveMonster(a, nx, p, out);
      }
      if (same) out.drain = .35;
      if (same && a.age > 2.5 && Math.abs(a.x - p.x) < 30) {
        out.hit = 22; leave("Что-то ледяное схватило тебя за ногу!");
      } else if (a.age > 28) leave("Скрежет медленно уползает под пол.");
    } else if (a.kind === "mimic") {
      // Подменыш замирает, пока на него смотрят, и меняет позицию в темноте.
      const beamCovers = !!p.flashlightOn && Math.sign(a.x - p.x) === (p.face || 1) && dist < 390;
      if (same && !beamCovers && a.age > 1) {
        a.phase += dt;
        const hesitation = 1.8 - clamp((p.habits || {}).flashlight || 0, 0, 1) * .55;
        if (a.phase > hesitation) {
          moveMonster(a, a.x + Math.sign(p.x - a.x) * Math.min(dist, 95), p, out);
          a.phase = 0;
        }
      }
      if (same && dist < 34) { out.hit = 18; leave("Предмет раскрылся, словно пасть. Это было живое."); }
      else if (a.age > 32) leave();
    } else if (a.kind === "stalker") {
      // Свет отталкивает его. В темноте он медленно сокращает дистанцию.
      if (same) {
        const inSight = Math.sign(a.x - p.x) === (p.face || 1) && dist < 520;
        const beamFacing = p.flashlightOn && inSight && dist < 460;
        let nextX = a.x;
        if (beamFacing) nextX -= Math.sign(p.x - a.x) * 185 * dt;
        else if (!inSight) {
          const multiplier = a.wasSeen ? 1.55 : 1;
          nextX += Math.sign(p.x - a.x) * Math.min(dist, (34 + 55 * clamp(p.tension || 0, 0, 1)) * multiplier * dt);
        }
        moveMonster(a, nextX, p, out);
        if (inSight && !a.wasSeen && !beamFacing) out.events.push("Он остановился, когда ты посмотрел в его сторону.");
        if (!inSight && a.wasSeen) out.events.push("За спиной послышался тяжёлый шаг.");
        a.wasSeen = inSight;
        a.x = clamp(a.x, 24, p.width - 24);
        if (dist < 42 && !beamFacing) { out.hit = 28; leave("Он оказался прямо перед тобой."); }
        else if (dist < 600 && !beamFacing) out.drain = 1.25;
      }
      if (a.age > 38) leave("Силуэт растворился в темноте.");
    }
    return out;
  }
  const api = { createMonsters, update, KINDS, chooseKind };
  if (typeof module !== "undefined") module.exports = api; else root.Monsters = api;
})(this);
