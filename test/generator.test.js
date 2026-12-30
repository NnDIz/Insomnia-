const test=require("node:test"),assert=require("node:assert");
const {buildHouse,LAYOUTS}=require("../src/generator.js");

test("seed полностью определяет план и декор",()=>assert.deepStrictEqual(buildHouse(77),buildHouse(77)));
test("есть четыре авторские планировки с разным порядком комнат",()=>{
  assert.strictEqual(LAYOUTS.length,4);
  const plans=new Set(LAYOUTS.map(x=>x.floors.map(f=>f.join(",")).join("|")));
  assert.strictEqual(plans.size,4);
  for(const l of LAYOUTS){
    const all=l.floors.flat();
    for(const k of ["entry","sofa","kitchen","bath","bed"])assert.ok(all.includes(k),l.name);
    assert.ok(all.length>=13&&all.length<=15,l.name);
    assert.deepStrictEqual(l.floors.map(f=>f.length).reduce((a,b)=>a+b,0),all.length);
  }
});
test("5000 seed-домов имеют непрерывные этажи, две лестницы и свободные места",()=>{
  const seen=new Set();
  for(let seed=1;seed<=5000;seed++){
    const h=buildHouse(seed),where="seed "+seed;
    seen.add(h.layoutId);
    assert.ok(h.rooms.length>=13&&h.rooms.length<=15,where);
    assert.strictEqual(h.floors.length,4,where);
    assert.strictEqual(h.stairs.length,3,where);
    for(const f of h.floors){
      let end=0;
      for(const r of h.rooms.filter(r=>r.floor===f.id)){assert.strictEqual(r.x,end,where);assert.ok(r.w>=400,where);end+=r.w;}
      assert.strictEqual(end,h.width,where);
    }
    assert.deepStrictEqual(h.stairs.map(s=>[s.from,s.to]),[[0,1],[1,2],[2,3]],where);
    const entrance=h.rooms.find(r=>r.floor===0&&r.kind==="entry");
    assert.ok(entrance&&h.stairs[0].x>=entrance.x&&h.stairs[0].x+h.stairs[0].w<=entrance.x+entrance.w,where+" первая лестница должна быть доступна из прихожей");
    for(const r of h.rooms){
      assert.ok(r.objects.some(o=>o.type==="switch")&&r.objects.some(o=>o.type==="drawer"),where);
      const boxes=r.furniture.map(i=>[i.x-i.w/2,i.x+i.w/2])
        .concat(r.objects.map(o=>[o.x-15,o.x+15]))
        .concat(h.stairs.filter(s=>s.from===r.floor||s.to===r.floor).map(s=>[s.x,s.x+s.w]))
        .sort((a,b)=>a[0]-b[0]);
      boxes.forEach((b,i)=>{if(i)assert.ok(b[0]>=boxes[i-1][1],where+" пересечение в комнате "+r.id);});
    }
  }
  assert.strictEqual(seen.size,4,"все четыре планировки должны выпадать");
});
