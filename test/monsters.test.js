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
  assert.strictEqual(go({ moving: true }), 22);
  assert.strictEqual(go({ moving: true, hidden: true }), 0);
  assert.strictEqual(go({ moving: true, doors: [{ x: 600, floor: 0, open: false }] }), 0);
});
test("наблюдатель исчезает вблизи", () => { const m = spawn("watcher", 600); M.update(m, .1, player()); assert.strictEqual(m.active, null); });

test("фонарь отталкивает преследователя только если направлен на него", () => {
  const lit = spawn("stalker", 600);
  M.update(lit, .5, player({ flashlightOn: true, face: 1 }));
  assert.ok(lit.active.x > 600);
  const dark = spawn("stalker", 600);
  M.update(dark, .5, player({ flashlightOn: false, face: -1 }));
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

test("стиль игрока влияет на выбор следующего существа", () => {
  const count = habits => {
    const out = Object.fromEntries(M.KINDS.map(k => [k, 0]));
    for (let seed = 1; seed <= 600; seed++) out[M.chooseKind(createRng(seed), null, habits)]++;
    return out;
  };
  const neutral = count({});
  const runner = count({ running: 1 });
  const hider = count({ hiding: 1 });
  const lampUser = count({ flashlight: 1 });
  assert.ok(runner.crawler > neutral.crawler * 1.7);
  assert.ok(hider.watcher > neutral.watcher * 1.7);
  assert.ok(lampUser.mimic > neutral.mimic * 1.7);
});
test("адаптация ограничена диапазоном и не повторяет существо подряд", () => {
  const rng = createRng(42);
  for (let i = 0; i < 80; i++) {
    const kind = M.chooseKind(rng, "crawler", { running: 50, hiding: -4, flashlight: 2 });
    assert.ok(M.KINDS.includes(kind));
    assert.notStrictEqual(kind, "crawler");
  }
});
test("ползущий быстрее реагирует на постоянный бег, но не проходит через укрытие", () => {
  const slow = spawn("crawler", 700), fast = spawn("crawler", 700);
  M.update(slow, .5, player({ moving: true, habits: { running: 0 } }));
  M.update(fast, .5, player({ moving: true, habits: { running: 1 } }));
  assert.ok(fast.active.x < slow.active.x);
  const hidden = spawn("crawler", 700);
  const out = M.update(hidden, .5, player({ moving: true, hidden: true, habits: { running: 1 } }));
  assert.strictEqual(out.hit, 0);
});

test("ползущий запоминает последние шаги бегущего игрока",()=>{
 const m=spawn("crawler",900);
 M.update(m,.5,player({moving:true,habits:{running:1}}));
 const before=m.active.x;
 M.update(m,.5,player({moving:false,x:500,habits:{running:1}}));
 assert.ok(m.active.x<before,"существо должно идти к последнему источнику шума");
});
test("подменыш не двигается внутри направленного луча, но крадётся вне него",()=>{
 const lit=spawn("mimic",700);
 for(let i=0;i<20;i++)M.update(lit,.1,player({x:400,flashlightOn:true,face:1,habits:{flashlight:1}}));
 assert.strictEqual(lit.active.x,700);
 const blind=spawn("mimic",700);
 for(let i=0;i<20;i++)M.update(blind,.1,player({x:400,flashlightOn:true,face:-1,habits:{flashlight:1}}));
 assert.ok(blind.active.x<700);
});
test("наблюдатель усиливает давление в комнате привычного укрытия",()=>{
 const m=spawn("watcher",1000);m.active.targetRoomId=4;
 const ordinary=M.update(m,.1,player({room:{id:2,x:0,w:900}})).drain;
 const marked=spawn("watcher",1000);marked.active.targetRoomId=4;
 const remembered=M.update(marked,.1,player({room:{id:4,x:0,w:900}})).drain;
 assert.ok(remembered>ordinary);
});

test("наблюдатель выбирает привычное укрытие как точку появления",()=>{
 const m=M.createMonsters(createRng(6),5);m.wait=0;
 const memoryProfile={hideRoom:{id:8,floor:0,x:0,w:300,hides:4,visits:7}};
 M.update(m,.1,player({x:500,room:{id:2,x:300,w:600},habits:{hiding:1},memoryProfile}));
 assert.strictEqual(m.active.kind,"watcher");
 assert.strictEqual(m.active.targetRoomId,8);
 assert.ok(m.active.x<300);
});
test("ползущий подаёт отдельный сигнал, когда продолжает идти на звук после остановки",()=>{
 const m=spawn("crawler",900);
 M.update(m,.5,player({moving:true,habits:{running:1}}));
 const out=M.update(m,.2,player({moving:false,habits:{running:1}}));
 assert.ok(out.events.some(e=>e.includes("не стих")));
 const again=M.update(m,.2,player({moving:false,habits:{running:1}}));
 assert.strictEqual(again.events.length,0);
});

test("сталкер замирает под взглядом и ускоряется, когда игрок отворачивается",()=>{
 const m=spawn("stalker",700);
 M.update(m,.5,player({flashlightOn:false,face:1}));
 assert.strictEqual(m.active.x,700);
 const turned=M.update(m,.5,player({flashlightOn:false,face:-1}));
 assert.ok(m.active.x<700);
 assert.ok(turned.events.some(e=>e.includes("За спиной")));
});
test("фонарь отталкивает сталкера сильнее, чем один только взгляд",()=>{
 const watched=spawn("stalker",700),lit=spawn("stalker",700);
 M.update(watched,.5,player({flashlightOn:false,face:1}));
 M.update(lit,.5,player({flashlightOn:true,face:1}));
 assert.ok(lit.active.x>watched.active.x);
});

test("закрытая дверь физически останавливает подменыша",()=>{
 const m=spawn("mimic",700);
 for(let i=0;i<30;i++)M.update(m,.1,player({flashlightOn:false,face:-1,doors:[{x:600,floor:0,open:false}]}));
 assert.ok(m.active.x>600,"подменыш не должен пройти сквозь закрытую дверь");
});
test("закрытая дверь физически останавливает сталкера",()=>{
 const m=spawn("stalker",700);
 for(let i=0;i<80;i++)M.update(m,.1,player({flashlightOn:false,face:-1,doors:[{x:600,floor:0,open:false}]}));
 assert.ok(m.active.x>600,"сталкер не должен пройти сквозь закрытую дверь");
});
test("открытая дверь не блокирует сталкера",()=>{
 const m=spawn("stalker",700);
 for(let i=0;i<20;i++)M.update(m,.1,player({flashlightOn:false,face:-1,doors:[{x:600,floor:0,open:true}]}));
 assert.ok(m.active.x<600,"через открытую дверь сталкер должен пройти");
});
test("ползущий реагирует на шум закрытой или открытой двери",()=>{
 const m=spawn("crawler",900);
 const out=M.update(m,.2,player({x:500,doors:[{x:600,floor:0,open:false,noiseX:590,noiseT:3}]}));
 assert.ok(m.active.x<900);
 assert.ok(out.events.some(e=>e.includes("двери")));
});
