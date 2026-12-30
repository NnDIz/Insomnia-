const test=require("node:test"),assert=require("node:assert");
const S=require("../src/stairs.js");
const s={x:500,w:130,from:0,to:1,lowerY:0,upperY:-205};

test("наклон лестницы корректно интерполирует высоту",()=>{
 assert.strictEqual(S.heightAt(s,500),0);
 assert.strictEqual(S.heightAt(s,565),-102.5);
 assert.strictEqual(S.heightAt(s,630),-205);
});
test("на нижнюю площадку нельзя случайно заехать без команды вверх",()=>{
 assert.strictEqual(S.findEntry([s],0,500,210,false,false,0),null);
 assert.strictEqual(S.findEntry([s],0,500,210,false,true,0),null);
});
test("подъём начинается только у нижней площадки с явным намерением",()=>{
 const e=S.findEntry([s],0,500,210,true,false,0);
 assert.strictEqual(e.stair,s);assert.strictEqual(e.side,"lower");
 assert.strictEqual(S.findEntry([s],0,560,210,true,false,0),null);
});
test("спуск начинается только у верхней площадки с явным намерением",()=>{
 const e=S.findEntry([s],1,630,-210,false,true,-205);
 assert.strictEqual(e.stair,s);assert.strictEqual(e.side,"upper");
 assert.strictEqual(S.findEntry([s],1,630,-210,true,false,-205),null);
});
test("лестница не захватывает соседний этаж или неверную высоту",()=>{
 assert.strictEqual(S.findEntry([s],0,500,210,true,false,-205),null);
 assert.strictEqual(S.findEntry([s],1,630,-210,false,true,0),null);
});
test("движение по лестнице выходит на точные площадки обоих этажей",()=>{
 assert.deepStrictEqual(S.walk(s,631),{cx:631,y:-205,exit:true,floor:1});
 assert.deepStrictEqual(S.walk(s,499),{cx:499,y:0,exit:true,floor:0});
});
test("внутри пролёта персонаж следует по наклону и остаётся на лестнице",()=>{
 assert.deepStrictEqual(S.walk(s,565),{cx:565,y:-102.5,exit:false,floor:null});
});
