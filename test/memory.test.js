const test=require("node:test"),assert=require("node:assert");
const {createRng}=require("../src/generator.js");
const M=require("../src/memory.js");
const create=seed=>M.createHouseMemory(createRng(seed));
test("дом считает только реальные переходы между комнатами",()=>{const m=create(1);M.enterRoom(m,2);M.enterRoom(m,2);M.enterRoom(m,2);assert.deepStrictEqual(M.getRoomState(m,2),{visits:1,hides:0,haunted:0});M.enterRoom(m,3);M.enterRoom(m,2);assert.strictEqual(M.getRoomState(m,2).visits,2);});
test("повторные укрытия вооружают память, но не меняют планировку",()=>{const m=create(2);M.recordHide(m,4);M.recordHide(m,4);assert.deepStrictEqual(M.getRoomState(m,4),{visits:0,hides:2,haunted:0});});
test("аномалия появляется только после возвращения в часто используемое укрытие",()=>{const m=create(3);M.recordHide(m,1);M.recordHide(m,1);assert.strictEqual(M.enterRoom(m,1),null);M.enterRoom(m,2);const a=M.enterRoom(m,1);assert.ok(a);assert.strictEqual(a.roomId,1);assert.ok(["afterimage","misplaced","breath"].includes(a.kind));});
test("одинаковый seed воспроизводит аномалию",()=>{const run=()=>{const m=create(99);M.recordHide(m,7);M.recordHide(m,7);M.enterRoom(m,2);return M.enterRoom(m,7);};assert.deepStrictEqual(run(),run());});
test("эффект затухает и не изменяет объекты комнат",()=>{const m=create(5),rooms=[{id:0,x:0,furniture:[{x:10,w:20}]}],before=JSON.stringify(rooms);M.recordHide(m,0);M.recordHide(m,0);M.enterRoom(m,0);M.enterRoom(m,1);const a=M.enterRoom(m,0);assert.ok(a);for(let i=0;i<30;i++)M.update(m,.25,false);assert.strictEqual(m.active,null);assert.strictEqual(JSON.stringify(rooms),before);});
test("укрытие не создаёт повторный эффект и cooldown ограничивает события",()=>{const m=create(8);M.recordHide(m,0);M.recordHide(m,0);M.enterRoom(m,0);M.enterRoom(m,1);assert.ok(M.enterRoom(m,0));M.update(m,8,true);M.enterRoom(m,1);assert.strictEqual(M.enterRoom(m,0),null);});

test("профиль памяти находит самое частое укрытие и посещаемую комнату",()=>{
 const m=create(22),rooms=[{id:1,floor:0,x:0,w:300},{id:2,floor:0,x:300,w:300}];
 for(let i=0;i<3;i++)M.recordHide(m,2);
 for(let i=0;i<5;i++){M.enterRoom(m,1);M.enterRoom(m,2);}M.enterRoom(m,3);M.enterRoom(m,2);
 const p=M.getBehaviorProfile(m,rooms);
 assert.strictEqual(p.hideRoom.id,2);
 assert.strictEqual(p.visitedRoom.id,2);
 assert.strictEqual(p.hideRoom.hides,3);
});
