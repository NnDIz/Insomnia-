const test=require("node:test"),assert=require("node:assert");
const S=require("../src/stairs.js");
const s={x:500,w:130,from:0,to:1,lowerY:0,upperY:-205};

test("наклон лестницы корректно интерполирует высоту",()=>{
 assert.strictEqual(S.heightAt(s,500),0);
 assert.strictEqual(S.heightAt(s,565),-102.5);
 assert.strictEqual(S.heightAt(s,630),-205);
});
test("обычное движение мимо лестницы не запускает подъём или спуск",()=>{
 assert.strictEqual(S.findEntry([s],0,500,false,false,0),null);
 assert.strictEqual(S.findEntry([s],0,500,false,true,0),null);
 assert.strictEqual(S.findEntry([s],1,630,false,false,-205),null);
});
test("подъём начинается отдельной командой у нижней площадки без движения",()=>{
 const e=S.findEntry([s],0,500,true,false,0);
 assert.strictEqual(e.stair,s);assert.strictEqual(e.side,"lower");
 assert.deepStrictEqual(S.findEntry([s],0,540,true,false,0),e);
 assert.strictEqual(S.findEntry([s],0,560,true,false,0),null);
});
test("спуск начинается отдельной командой у верхней площадки без движения",()=>{
 const e=S.findEntry([s],1,630,false,true,-205);
 assert.strictEqual(e.stair,s);assert.strictEqual(e.side,"upper");
 assert.deepStrictEqual(S.findEntry([s],1,590,false,true,-205),e);
 assert.strictEqual(S.findEntry([s],1,570,false,true,-205),null);
});
test("неверный этаж и неверная высота не активируют лестницу",()=>{
 assert.strictEqual(S.findEntry([s],1,500,true,false,0),null);
 assert.strictEqual(S.findEntry([s],0,630,false,true,-205),null);
 assert.strictEqual(S.findEntry([s],0,500,true,false,-205),null);
});
test("движение по лестнице заканчивается на точном этаже",()=>{
 assert.deepStrictEqual(S.walk(s,631),{cx:631,y:-205,exit:true,floor:1});
 assert.deepStrictEqual(S.walk(s,499),{cx:499,y:0,exit:true,floor:0});
});
test("внутри пролёта персонаж следует по наклону",()=>{
 assert.deepStrictEqual(S.walk(s,565),{cx:565,y:-102.5,exit:false,floor:null});
});
