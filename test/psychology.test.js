const test=require("node:test"),assert=require("node:assert");
const {createRng}=require("../src/generator.js");
const P=require("../src/psychology.js");
test("при хорошем рассудке галлюцинации не появляются",()=>{
 const p=P.createPsychology(createRng(7));
 for(let i=0;i<100;i++)assert.strictEqual(P.update(p,.25,90,false).event,null);
});
test("при низком рассудке возникает короткое визуальное событие",()=>{
 const p=P.createPsychology(createRng(12));let result=null;
 for(let i=0;i<100;i++){const next=P.update(p,.25,20,false);if(next.event){result=next;break;}}
 assert.ok(result&&["peripheral","double","shadow"].includes(result.event));
 assert.ok(result.active.remaining>0&&result.active.remaining<=2.7);
});
test("укрытие подавляет новые галлюцинации",()=>{
 const p=P.createPsychology(createRng(19));
 for(let i=0;i<100;i++)assert.strictEqual(P.update(p,.25,10,true).event,null);
});
test("эффект исчезает по таймеру",()=>{
 const p=P.createPsychology(createRng(22));let result=null;
 for(let i=0;i<100;i++){const next=P.update(p,.25,5,false);if(next.event){result=next;break;}}
 assert.ok(result&&result.active);
 for(let i=0;i<20;i++)result=P.update(p,.25,5,true);
 assert.strictEqual(result.active,null);
});
