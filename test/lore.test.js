const test=require("node:test"),assert=require("node:assert");
const {buildHouse}=require("../src/generator.js");
const Lore=require("../src/lore.js");
test("каждый этаж процедурного дома содержит хотя бы одну записку",()=>{
 for(let seed=1;seed<=120;seed++){
  const house=buildHouse(seed);
  for(const floor of house.floors){
   assert.ok(house.rooms.filter(r=>r.floor===floor.id).some(r=>r.objects.some(o=>o.type==="note")), "seed "+seed+", floor "+floor.id);
  }
 }
});
test("тексты записок и ящиков существуют для всех типов комнат",()=>{
 const kinds=["entry","sofa","kitchen","bath","bed","toy","desk","table","shelf","pantry","washer","hall"];
 for(const kind of kinds){
  const room={id:3,floor:1,kind};
  assert.ok(Lore.note(room).length>20,kind);
  assert.ok(Lore.drawer(room).length>20,kind);
 }
});
test("фрагменты истории воспроизводимы для одного seed-компоновки",()=>{
 const room={id:7,floor:2,kind:"bath"};
 assert.strictEqual(Lore.note(room),Lore.note(room));
 assert.strictEqual(Lore.drawer(room),Lore.drawer(room));
});
