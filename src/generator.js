/* Детерминированный генератор: четыре авторские планировки, декор меняется от seed. */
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

  const TYPES = {
    entry: ["Прихожая", [["shelf",84],["chair",80],["table",130]]],
    sofa: ["Гостиная", [["sofa",130],["table",130],["shelf",84],["chair",80]]],
    kitchen: ["Кухня", [["kitchen",130],["table",130],["washer",76]]],
    bath: ["Ванная", [["washer",76],["shelf",84]]],
    bed: ["Спальня", [["bed",150],["shelf",84],["desk",130]]],
    toy: ["Детская", [["bed",150],["chair",80],["shelf",84]]],
    desk: ["Кабинет", [["desk",130],["shelf",84],["chair",80]]],
    table: ["Столовая", [["table",130],["chair",80],["shelf",84]]],
    shelf: ["Кладовая", [["shelf",84],["chair",80]]],
    pantry: ["Кладовка", [["shelf",84],["table",130]]],
    washer: ["Прачечная", [["washer",76],["shelf",84],["table",130]]],
    hall: ["Коридор", [["chair",80],["shelf",84]]]
  };

  // Порядок комнат — авторский. Seed меняет декор, окна и детали, но не план дома.
  const LAYOUTS = [
    { name:"СТАРЫЙ ОСОБНЯК", floors:[["entry","sofa","kitchen","table"],["hall","bath","bed","desk"],["toy","pantry","washer","shelf"],["hall","sofa","bed"]], stairs:[0,2,0] },
    { name:"ДОХОДНЫЙ ДОМ", floors:[["entry","hall","kitchen"],["sofa","bath","desk","table"],["bed","toy","pantry","washer"],["hall","kitchen","sofa"]], stairs:[0,2,0] },
    { name:"ЗАГОРОДНЫЙ ДОМ", floors:[["entry","kitchen","table","bath"],["sofa","hall","washer"],["bed","toy","desk","pantry"],["entry","bed","table"]], stairs:[0,2,0] },
    { name:"ПЕРЕКОШЕННЫЙ ДОМ", floors:[["entry","sofa","bath"],["kitchen","hall","bed"],["desk","toy","pantry","washer"],["hall","sofa","kitchen"]], stairs:[0,2,0] }
  ];

  function buildHouse(seed) {
    const rng = createRng(seed);
    const occupiedByRoom = new Map();
    const layout = LAYOUTS[rng.int(0, LAYOUTS.length - 1)];
    const floors = [], rooms = [], stairs = [];
    layout.floors.forEach((kinds, level) => {
      const y = -level * SPACING;
      floors.push({ id:level, y, ceiling:y-HEIGHT, segments:[{x:0,w:WIDTH}] });
      const weights = kinds.map(() => 2 + rng.next() * 1.5);
      const sum = weights.reduce((a,b)=>a+b,0);
      const base = Math.floor(WIDTH / kinds.length), extra = WIDTH - base * kinds.length;
      let x = 0;
      kinds.forEach((kind,i) => {
        const w = i === kinds.length-1 ? WIDTH-x : base + Math.round(extra*weights[i]/sum);
        const id = rooms.length;
        rooms.push({ id, floor:level, name:TYPES[kind][0], kind, x, w, y, ceiling:y-HEIGHT,
          window:rng.next()>.35, light:rng.next()>.55, objects:[], furniture:[], checked:false });
        x += w;
      });
    });

    for (let level=0; level<floors.length-1; level++) {
      const room = rooms.filter(r=>r.floor===level)[layout.stairs[level]];
      const sx = Math.round(room.x + room.w/2 - STAIR/2);
      stairs.push({ id:level, x:sx, w:STAIR, from:level, to:level+1,
        lowerY:floors[level].y, upperY:floors[level+1].y });
    }

    for (const room of rooms) {
      const busy = stairs.filter(s=>s.from===room.floor || s.to===room.floor).map(s=>[s.x,s.x+s.w]);
      const free = (a,b)=>a>=room.x+12 && b<=room.x+room.w-12 && busy.every(z=>b<=z[0] || a>=z[1]);
      const place = width => {
        for(let tries=0;tries<60;tries++){
          const max=Math.max(12,room.w-width-12);
          const left=room.x+rng.int(12,max);
          if(free(left,left+width)){busy.push([left,left+width]);return left+width/2;}
        }
        return null;
      };
      occupiedByRoom.set(room.id,busy);
      const add=(type,label)=>{const x=place(30);if(x!==null)room.objects.push({type,label,x,used:false});};
      add("switch","Выключатель"); add("drawer","Ящик");if(room.kind==="pantry")add("pantry","Запасные лампочки");
      if(rng.next()>.5)add("note","Записка");
      for(const [kind,width] of rng.shuffle(TYPES[room.kind][1]).slice(0,rng.int(1,3))){
        const x=place(width); if(x!==null)room.furniture.push({kind,x,w:width});
      }
    }
    // На каждом этаже гарантированно есть хотя бы одна сюжетная записка.
    for (const floor of floors) {
      const levelRooms=rooms.filter(room=>room.floor===floor.id);
      if (!levelRooms.some(room=>room.objects.some(object=>object.type==="note"))) {
        let placed=false;
        for (const room of rng.shuffle(levelRooms)) {
          const busy=occupiedByRoom.get(room.id)||[];
          for (let x=room.x+30;x<=room.x+room.w-30;x+=12) {
            const interval=[x-15,x+15];
            if (busy.every(([a,b])=>interval[1]<=a||interval[0]>=b)) {
              busy.push(interval);
              room.objects.push({type:"note",label:"Записка",x,used:false});
              placed=true;
              break;
            }
          }
          if (placed) break;
        }
        if (!placed) throw new Error("Не удалось разместить сюжетную записку на этаже "+floor.id);
      }
    }
    return {seed:seed>>>0,floors,rooms,stairs,width:WIDTH,layoutName:layout.name,layoutId:LAYOUTS.indexOf(layout)};
  }

  const api={createRng,buildHouse,LAYOUTS};
  if(typeof module!=="undefined")module.exports=api;else root.House=api;
})(this);
