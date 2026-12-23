(()=>{
"use strict";
const canvas=document.getElementById("game"),ctx=canvas.getContext("2d"),$=id=>document.getElementById(id);
const ui={start:$("startScreen"),pause:$("pauseScreen"),startBtn:$("startButton"),pauseBtn:$("pauseButton"),resume:$("resumeButton"),restart:$("restartButton"),room:$("roomReadout"),seed:$("seedReadout"),message:$("message"),hint:$("hint"),touch:$("touchControls")};
const TYPES=[["Прихожая","entry"],["Гостиная","sofa"],["Кухня","kitchen"],["Столовая","table"],["Ванная","bath"],["Спальня","bed"],["Детская","toy"],["Кабинет","desk"],["Кладовая","shelf"],["Прачечная","washer"],["Комната отдыха","chair"],["Коридор","hall"]];
const state={mode:"menu",w:0,h:0,dpr:1,cameraX:0,cameraY:0,floors:[],rooms:[],stairs:[],worldW:0,houseName:"",seed:0,last:0,toast:0,mouse:{x:0,y:0,active:false},time:0,near:null};
const player={x:70,y:0,w:25,h:58,vx:0,vy:0,ground:true,face:1,speed:210,jump:-490};
const keys=new Set(),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function random(seed){let t=seed>>>0;t+=0x6D2B79F5;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;}
function buildHouse(seed){
 const layouts=[
  {name:"СТАРЫЙ ОСОБНЯК",stairs:[620,1580,850],floors:[
   [["Прихожая","entry",0,420],["Гостиная","sofa",420,200],["Столовая","table",810,470],["Кабинет","desk",1280,380],["Кладовая","shelf",1850,650]],
   [["Спальня","bed",0,430],["Детская","toy",430,420],["Коридор","hall",850,430],["Ванная","bath",1280,300],["Комната отдыха","chair",1770,730]],
   [["Кухня","kitchen",0,520],["Прачечная","washer",520,330],["Коридор","hall",1040,270],["Спальня","bed",1310,500],["Кабинет","desk",1810,690]],
   [["Чердак","shelf",0,620],["Старая спальня","bed",620,430],["Коридор","hall",1050,430],["Запертая комната","desk",1480,520],["Кладовая","shelf",2000,500]]
  ]},
  {name:"УЗКИЙ ДОХОДНЫЙ ДОМ",stairs:[1510,560,1660],floors:[
   [["Подъезд","entry",0,470],["Общая комната","chair",470,480],["Кухня","kitchen",950,560],["Коридор","hall",1700,800]],
   [["Комната 1","bed",0,560],["Комната 2","desk",750,230],["Общая кухня","kitchen",980,530],["Ванная","bath",1700,800]],
   [["Комната 3","bed",0,450],["Детская","toy",450,470],["Коридор","hall",920,430],["Комната 4","chair",1350,310],["Кладовая","shelf",1850,650]],
   [["Чердак","shelf",0,550],["Комната смотрителя","desk",550,480],["Коридор","hall",1030,470],["Пустая комната","chair",1500,1000]]
  ]},
  {name:"СТАРЫЙ ЗАГОРОДНЫЙ ДОМ",stairs:[920,1320,520],floors:[
   [["Тамбур","entry",0,500],["Гостиная","sofa",500,420],["Столовая","table",920,500],["Кухня","kitchen",1420,500],["Веранда","chair",1920,580]],
   [["Спальня","bed",0,600],["Кабинет","desk",600,420],["Коридор","hall",1020,300],["Ванная","bath",1510,340],["Гостевая","bed",1850,650]],
   [["Игровая","toy",0,520],["Комната отдыха","chair",710,310],["Коридор","hall",1020,400],["Прачечная","washer",1420,430],["Кладовая","shelf",1850,650]],
   [["Чердак","shelf",0,700],["Старая детская","toy",700,450],["Коридор","hall",1150,400],["Голубиная комната","chair",1550,950]]
  ]},
  {name:"ПЕРЕКОШЕННЫЙ ДОМ",stairs:[1180,720,1510],floors:[
   [["Прихожая","entry",0,520],["Гостиная","sofa",520,660],["Коридор","hall",1180,420],["Столовая","table",1600,430],["Кухня","kitchen",2030,470]],
   [["Кладовая","shelf",0,420],["Спальня","bed",420,300],["Коридор","hall",910,270],["Детская","toy",1180,470],["Кабинет","desk",1650,850]],
   [["Ванная","bath",0,520],["Прачечная","washer",520,460],["Коридор","hall",980,300],["Комната отдыха","chair",1280,230],["Спальня","bed",1700,800]],
   [["Чердак","shelf",0,600],["Коридор","hall",600,580],["Комната с часами","desk",1180,520],["Пустая комната","chair",1700,800]]
  ]}
 ];
 const layout=layouts[(seed>>>0)%layouts.length],width=2500,spacing=205,floors=[],stairs=[],rooms=[];
 let rngState=seed>>>0;const rnd=()=>{rngState=(rngState+0x6D2B79F5)>>>0;return random(rngState);};
 for(let level=0;level<4;level++){
  const y=-level*spacing,stairX=layout.stairs[level]??null,stairW=190;
  const segments=stairX===null?[{x:0,w:width}]:[{x:0,w:stairX},{x:stairX+stairW,w:width-stairX-stairW}];
  floors.push({id:level,y,stairX,stairW,ceiling:y-170,segments});
  for(const entry of layout.floors[level]){
   const [name,kind,x,w]=entry;
   const room={id:rooms.length,floor:level,name,kind,x,w,y,window:rnd()>.35,light:rnd()>.55,objects:[],checked:false};
   room.objects=[{type:"switch",x:x+65,label:"Выключатель",used:false},{type:"drawer",x:x+w*.55,label:"Ящик",used:false}];
   if(rnd()>.48)room.objects.push({type:"note",x:x+w*.78,label:"Записка",used:false});
   rooms.push(room);
  }
  if(level<3)stairs.push({id:level,x:stairX,w:stairW,lowerY:y,upperY:y-spacing,from:level,to:level+1});
 }
 return{floors,stairs,rooms,width,layoutName:layout.name};
}
function resize(){const r=canvas.getBoundingClientRect();state.w=r.width;state.h=r.height;state.dpr=Math.min(window.devicePixelRatio||1,2);canvas.width=Math.max(1,Math.round(r.width*state.dpr));canvas.height=Math.max(1,Math.round(r.height*state.dpr));ctx.setTransform(state.dpr,0,0,state.dpr,0,0);}
function toast(t){ui.message.textContent=t;ui.message.classList.add("show");state.toast=performance.now()+2700;}
function floorFor(y){let best=state.floors[0];for(const f of state.floors)if(Math.abs(f.y-y)<Math.abs(best.y-y))best=f;return best;}
function roomAt(x=player.x+player.w/2,y=player.y+player.h){const f=floorFor(y);return state.rooms.find(r=>r.floor===f.id&&x>=r.x&&x<r.x+r.w)||state.rooms.find(r=>r.floor===f.id)||state.rooms[0];}
function start(){state.seed=Math.floor(Math.random()*0xfffffffe)+1;const b=buildHouse(state.seed);state.floors=b.floors;state.stairs=b.stairs;state.rooms=b.rooms;state.worldW=b.width;state.houseName=b.layoutName;player.x=65;player.y=state.floors[0].y-player.h;player.vx=player.vy=0;player.ground=true;state.cameraX=0;state.cameraY=state.floors[1].y-state.h*.58;state.time=0;state.mode="playing";state.mouse.active=false;ui.start.classList.add("hidden");ui.pause.classList.add("hidden");ui.hint.style.display="";ui.seed.textContent="SEED "+state.seed.toString(16).toUpperCase();toast(state.houseName+". Четыре этажа связаны лестницами.");}
function pause(){if(state.mode==="playing"){state.mode="paused";ui.pause.classList.remove("hidden");keys.clear();}else if(state.mode==="paused")resume();}
function resume(){state.mode="playing";ui.pause.classList.add("hidden");}
function sy(y){return y-state.cameraY;}
function background(){const g=ctx.createLinearGradient(0,0,0,state.h);g.addColorStop(0,"#090c14");g.addColorStop(.58,"#171b27");g.addColorStop(1,"#080a10");ctx.fillStyle=g;ctx.fillRect(0,0,state.w,state.h);ctx.save();ctx.translate(-state.cameraX*.12,0);for(let i=0;i<20;i++){const x=i*190-40,y=state.h*.48+(i%3)*30;ctx.fillStyle="#0c1019";ctx.fillRect(x,y,80,170);ctx.beginPath();ctx.moveTo(x-15,y);ctx.lineTo(x+40,y-65);ctx.lineTo(x+95,y);ctx.fill();}ctx.restore();}
function furniture(r,x,y){ctx.save();ctx.translate(x,y);ctx.fillStyle="#171820";ctx.strokeStyle="#514b4c";ctx.lineWidth=3;switch(r.kind){case"sofa":ctx.fillRect(-65,-55,130,48);ctx.strokeRect(-65,-55,130,48);break;case"kitchen":ctx.fillRect(-65,-76,130,76);ctx.strokeRect(-65,-76,130,76);ctx.fillStyle="#74717a";ctx.fillRect(-55,-68,110,7);break;case"table":ctx.fillRect(-65,-43,130,10);ctx.fillRect(-55,-33,9,33);ctx.fillRect(46,-33,9,33);break;case"bed":ctx.fillRect(-75,-36,150,36);ctx.strokeRect(-75,-36,150,36);ctx.fillStyle="#77717c";ctx.fillRect(-65,-50,48,15);break;case"shelf":ctx.fillRect(-42,-105,84,105);ctx.strokeRect(-42,-105,84,105);for(let yy=-75;yy<0;yy+=30)ctx.fillRect(-37,yy,74,4);break;case"washer":ctx.fillRect(-38,-72,76,72);ctx.strokeRect(-38,-72,76,72);ctx.beginPath();ctx.arc(0,-35,20,0,Math.PI*2);ctx.stroke();break;case"desk":ctx.fillRect(-65,-62,130,10);ctx.fillRect(-55,-52,9,52);ctx.fillRect(46,-52,9,52);break;default:ctx.fillRect(-40,-55,80,55);ctx.strokeRect(-40,-55,80,55);}ctx.restore();}
function drawRoom(r){const x=r.x-state.cameraX,y=sy(r.y),top=sy(r.ceiling);if(x+r.w<0||x>state.w||top>state.h||y<0)return;const shades=["#242735","#292832","#252c32","#302a2a"];ctx.fillStyle=shades[r.id%4];ctx.fillRect(x,top,r.w,y-top);ctx.fillStyle="#34313a";ctx.fillRect(x,top,r.w,10);ctx.fillStyle="#151820";ctx.fillRect(x,top+10,r.w,7);for(let px=x+25;px<x+r.w;px+=54){ctx.strokeStyle="rgba(170,170,180,.055)";ctx.beginPath();ctx.moveTo(px,top+18);ctx.lineTo(px,y-8);ctx.stroke();}
 if(r.window){const wx=x+r.w*.68;ctx.fillStyle="#111a29";ctx.fillRect(wx,top+35,72,86);ctx.strokeStyle="#596477";ctx.lineWidth=4;ctx.strokeRect(wx,top+35,72,86);ctx.beginPath();ctx.moveTo(wx+36,top+36);ctx.lineTo(wx+36,top+119);ctx.moveTo(wx+2,top+78);ctx.lineTo(wx+70,top+78);ctx.stroke();}
 furniture(r,x+r.w*.55,y);
 for(const o of r.objects){const ox=o.x-state.cameraX;if(ox<x-20||ox>x+r.w+20)continue;ctx.fillStyle=o.type==="switch"?"#737c8c":o.type==="drawer"?"#493b35":"#d0c8ac";ctx.fillRect(ox-9,y-37,18,29);ctx.strokeStyle="#827064";ctx.strokeRect(ox-9,y-37,18,29);if(o.used){ctx.fillStyle="#b9bdc8";ctx.font="10px monospace";ctx.fillText("✓",ox-3,y-43);}}
 ctx.fillStyle="rgba(7,9,14,.62)";ctx.fillRect(x+12,top+12,Math.min(170,r.w-24),22);ctx.fillStyle="#b9bdc8";ctx.font="10px ui-monospace";ctx.fillText(r.name.toUpperCase(),x+21,top+27);
 if(r.light){const lx=x+65,ly=top+26;ctx.save();ctx.globalCompositeOperation="screen";const glow=ctx.createRadialGradient(lx,ly,4,lx,ly,125);glow.addColorStop(0,"rgba(255,215,145,.22)");glow.addColorStop(1,"rgba(255,190,100,0)");ctx.fillStyle=glow;ctx.fillRect(lx-125,ly-125,250,250);ctx.restore();}
}
function drawArchitecture(){for(const f of state.floors){const y=sy(f.y),top=sy(f.ceiling);if(y<-30||top>state.h+30)continue;for(const seg of f.segments){const x=seg.x-state.cameraX;if(x+seg.w<0||x>state.w)continue;ctx.fillStyle="#514b49";ctx.fillRect(x,y,seg.w,12);ctx.fillStyle="#171820";ctx.fillRect(x,y+12,seg.w,9);ctx.fillStyle="#34313a";ctx.fillRect(x,top,seg.w,8);}}
 for(const s of state.stairs){const x=s.x-state.cameraX,lo=sy(s.lowerY),hi=sy(s.upperY);if(x+s.w<0||x>state.w)continue;ctx.fillStyle="#191820";ctx.beginPath();ctx.moveTo(x,lo);ctx.lineTo(x+s.w,hi);ctx.lineTo(x+s.w,hi+13);ctx.lineTo(x,lo+13);ctx.closePath();ctx.fill();ctx.strokeStyle="#8b7869";ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x,lo);ctx.lineTo(x+s.w,hi);ctx.stroke();const steps=12;for(let i=0;i<=steps;i++){const px=x+s.w*i/steps,py=lo-(lo-hi)*i/steps;ctx.strokeStyle="#766354";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px+9,py+5);ctx.stroke();}ctx.strokeStyle="#62574e";ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(x+8,lo-22);ctx.lineTo(x+s.w-2,hi-22);ctx.stroke();}
 for(const f of state.floors){const y=sy(f.y);if(y<-50||y>state.h+50)continue;ctx.fillStyle="#a08a70";ctx.font="10px ui-monospace";ctx.fillText("ЭТАЖ "+(f.id+1),12,y-15);}
}
function drawPlayer(){const x=player.x-state.cameraX,y=sy(player.y);ctx.save();ctx.translate(x+player.w/2,y+player.h/2);ctx.scale(player.face,1);ctx.fillStyle="rgba(0,0,0,.5)";ctx.beginPath();ctx.ellipse(0,player.h/2+2,18,5,0,0,Math.PI*2);ctx.fill();ctx.fillStyle="#171b25";ctx.beginPath();ctx.moveTo(-12,-7);ctx.lineTo(-10,-24);ctx.lineTo(-7,-31);ctx.lineTo(8,-31);ctx.lineTo(13,-18);ctx.lineTo(12,23);ctx.lineTo(-13,23);ctx.closePath();ctx.fill();ctx.fillStyle="#a9a4a0";ctx.beginPath();ctx.arc(0,-38,11,0,Math.PI*2);ctx.fill();ctx.fillStyle="#24242b";ctx.fillRect(-10,-48,20,7);ctx.fillStyle="#090b10";ctx.fillRect(-9,22,8,9);ctx.fillRect(3,22,8,9);ctx.restore();}
function flashlightTarget(){return state.mouse.active?{x:state.mouse.x,y:state.mouse.y}:{x:player.x-state.cameraX+player.face*260,y:sy(player.y)+player.h*.25};}
function drawLight(){const px=player.x-state.cameraX+player.w/2,py=sy(player.y)+player.h*.34,t=flashlightTarget(),dx=t.x-px,dy=t.y-py,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len;ctx.save();ctx.globalCompositeOperation="screen";const cone=ctx.createRadialGradient(px,py,8,px,py,390);cone.addColorStop(0,"rgba(255,235,190,.25)");cone.addColorStop(.55,"rgba(180,190,210,.10)");cone.addColorStop(1,"rgba(120,140,175,0)");ctx.fillStyle=cone;ctx.beginPath();ctx.moveTo(px,py);ctx.arc(px,py,390,Math.atan2(uy,ux)-.32,Math.atan2(uy,ux)+.32);ctx.closePath();ctx.fill();ctx.restore();ctx.save();ctx.globalCompositeOperation="multiply";const d=ctx.createRadialGradient(px,py,35,px,py,Math.max(state.w*.7,500));d.addColorStop(0,"rgba(0,0,0,.04)");d.addColorStop(.48,"rgba(0,0,0,.65)");d.addColorStop(1,"rgba(0,0,0,.96)");ctx.fillStyle=d;ctx.fillRect(0,0,state.w,state.h);ctx.restore();}
function surfaceAt(x,oldFeet,newFeet){let best=null;for(const f of state.floors){if(f.segments.some(g=>x>=g.x&&x<=g.x+g.w)&&oldFeet<=f.y+8&&newFeet>=f.y-3)if(!best||f.y<best.y)best={y:f.y,type:"floor"};}for(const s of state.stairs){if(x>=s.x-4&&x<=s.x+s.w+4){const y=s.lowerY-(x-s.x)/s.w*(s.lowerY-s.upperY);if(oldFeet<=y+14&&newFeet>=y-5&&(!best||y<best.y))best={y,type:"stair"};}}return best;}
function nearestInteractable(){const cx=player.x+player.w/2,py=player.y+player.h;let best=null,dist=Infinity;for(const r of state.rooms){if(Math.abs(r.y-py)>35)continue;for(const o of r.objects){const d=Math.abs(o.x-cx);if(d<dist){best={kind:"object",ref:o,room:r,distance:d};dist=d;}}}return best&&dist<62?best:null;}
function update(dt){if(state.mode!=="playing")return;state.time+=dt;const left=keys.has("ArrowLeft")||keys.has("KeyA"),right=keys.has("ArrowRight")||keys.has("KeyD");player.vx=((right?1:0)-(left?1:0))*player.speed;const oldX=player.x,oldFeet=player.y+player.h;player.x=clamp(player.x+player.vx*dt,0,state.worldW-player.w);if(player.vx)player.face=Math.sign(player.vx);player.vy+=1450*dt;const nextY=player.y+player.vy*dt,newFeet=nextY+player.h;const surface=player.vy>=0?surfaceAt(player.x+player.w*.5,oldFeet,newFeet):null;if(surface){player.y=surface.y-player.h;player.vy=0;player.ground=true;}else{player.y=nextY;player.ground=false;}
 const tx=clamp(player.x+player.w/2-state.w*.4,0,Math.max(0,state.worldW-state.w));state.cameraX+=(tx-state.cameraX)*Math.min(1,dt*5);const targetY=player.y+player.h/2-state.h*.55;state.cameraY+=(targetY-state.cameraY)*Math.min(1,dt*4);const r=roomAt();if(r)ui.room.textContent=state.houseName+" · ЭТАЖ "+(r.floor+1)+" · "+r.name;state.near=nearestInteractable();ui.hint.textContent=state.near?"E — "+state.near.ref.label:"A / D — идти · Space — прыжок · клик — фонарь · E — взаимодействие";}
function interact(){if(state.mode!=="playing")return;const t=nearestInteractable();if(!t){const r=roomAt();if(r&&!r.checked){r.checked=true;toast("Ты осмотрел комнату «"+r.name+"». На полу видны свежие царапины.");}else toast("Здесь больше ничего интересного.");return;}const o=t.ref,r=t.room;if(o.type==="switch"){r.light=!r.light;o.used=!o.used;toast(r.light?"Старая лампа вспыхнула жёлтым светом.":"Лампа погасла.");}else if(o.type==="drawer"){if(!o.used){o.used=true;toast("В ящике лежит старый снимок. На обороте выцарапано: «12».");}else toast("Ящик пуст.");}else{o.used=true;r.checked=true;toast("Записка: «Не открывай дверь, если за ней кто-то дышит»");}}
function jump(){if(state.mode==="playing"&&player.ground){player.vy=player.jump;player.ground=false;}}
function draw(){background();for(const r of state.rooms)drawRoom(r);drawArchitecture();drawPlayer();if(state.mode!=="menu")drawLight();}
function frame(now){const dt=Math.min((now-state.last)/1000||0,.033);state.last=now;update(dt);draw();if(ui.message.classList.contains("show")&&now>state.toast)ui.message.classList.remove("show");requestAnimationFrame(frame);}
window.addEventListener("keydown",e=>{if(["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Space"].includes(e.code))e.preventDefault();if(e.code==="Escape"&&!e.repeat){pause();return;}if((e.code==="KeyE"||e.code==="KeyF")&&!e.repeat){interact();return;}keys.add(e.code);if(e.code==="Space"&&!e.repeat)jump();});
window.addEventListener("keyup",e=>keys.delete(e.code));window.addEventListener("blur",()=>keys.clear());
canvas.addEventListener("pointerdown",e=>{if(state.mode!=="playing")return;const r=canvas.getBoundingClientRect();state.mouse.x=e.clientX-r.left;state.mouse.y=e.clientY-r.top;state.mouse.active=true;});
canvas.addEventListener("pointermove",e=>{if(e.pointerType==="mouse"&&state.mode==="playing"){const r=canvas.getBoundingClientRect();state.mouse.x=e.clientX-r.left;state.mouse.y=e.clientY-r.top;state.mouse.active=true;}});
["selectstart","contextmenu","dragstart"].forEach(t=>ui.touch.addEventListener(t,e=>e.preventDefault()));
ui.touch.querySelectorAll("[data-key]").forEach(b=>{const code=b.dataset.key,down=e=>{e.preventDefault();if(b.setPointerCapture&&e.pointerId!==undefined){try{b.setPointerCapture(e.pointerId);}catch(_){}}keys.add(code);},up=e=>{e.preventDefault();keys.delete(code);};b.addEventListener("pointerdown",down);b.addEventListener("pointerup",up);b.addEventListener("pointercancel",up);b.addEventListener("lostpointercapture",up);b.addEventListener("pointerleave",up);});
ui.touch.querySelector('[data-action="inspect"]').addEventListener("pointerdown",e=>{e.preventDefault();interact();});ui.touch.querySelector('[data-action="jump"]').addEventListener("pointerdown",e=>{e.preventDefault();jump();});
ui.startBtn.addEventListener("click",start);ui.pauseBtn.addEventListener("click",pause);ui.resume.addEventListener("click",resume);ui.restart.addEventListener("click",start);window.addEventListener("resize",resize);
resize();const b=buildHouse(12345);state.floors=b.floors;state.stairs=b.stairs;state.rooms=b.rooms;state.worldW=b.width;player.y=state.floors[0].y-player.h;state.cameraY=state.floors[1].y-state.h*.58;ui.hint.style.display="none";requestAnimationFrame(t=>{state.last=t;frame(t);});
})();