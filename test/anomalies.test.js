const test=require("node:test"),assert=require("node:assert");
const {createRng,buildHouse}=require("../src/generator.js");
const A=require("../src/anomalies.js"),room={id:0,floor:0};
test("при устойчивом рассудке дом не показывает аномалии",()=>{
 const a=A.createAnomalies(createRng(1)),rooms=buildHouse(1).rooms;
 for(let i=0;i<500;i++)assert.strictEqual(A.update(a,.1,95,false,room,rooms).event,null);
});
test("при низком рассудке возникает безопасная аномалия рядом с игроком",()=>{
 const a=A.createAnomalies(createRng(4)),rooms=buildHouse(4).rooms;let out=null;
 for(let i=0;i<500&&!out;i++){const v=A.update(a,.1,20,false,room,rooms);if(v.event)out=v;}
 assert.ok(out);assert.ok(["portrait","mirror","clock"].includes(out.active.kind));
 assert.ok(out.active.remaining>0&&out.active.duration<=5.7);
 assert.ok(Math.abs(out.active.roomId-room.id)<=1);
});
test("укрытие не запускает новые события и не расходует ожидание",()=>{
 const a=A.createAnomalies(createRng(7)),rooms=buildHouse(7).rooms,initial=a.cooldown;
 for(let i=0;i<100;i++)assert.strictEqual(A.update(a,.1,5,true,room,rooms).event,null);
 assert.strictEqual(a.cooldown,initial);
});
test("аномалия заканчивается во время укрытия",()=>{
 const a=A.createAnomalies(createRng(9)),rooms=buildHouse(9).rooms;let out;
 for(let i=0;i<500;i++){out=A.update(a,.1,1,false,room,rooms);if(out.active)break;}
 assert.ok(out.active);
 for(let i=0;i<100;i++)out=A.update(a,.1,1,true,room,rooms);
 assert.strictEqual(out.active,null);
});
test("одинаковый seed воспроизводит тип и комнату события",()=>{
 const rooms=buildHouse(12).rooms,run=()=>{const a=A.createAnomalies(createRng(12));for(let i=0;i<500;i++){const v=A.update(a,.1,10,false,room,rooms);if(v.event)return[v.active.kind,v.active.roomId];}};
 assert.deepStrictEqual(run(),run());
});
