(()=>{
"use strict";
const canvas=document.getElementById("game"),displayCtx=canvas.getContext("2d"),renderCanvas=document.createElement("canvas"),ctx=renderCanvas.getContext("2d"),$=id=>document.getElementById(id);
const ui={start:$("startScreen"),pause:$("pauseScreen"),startBtn:$("startButton"),pauseBtn:$("pauseButton"),resume:$("resumeButton"),restart:$("restartButton"),room:$("roomReadout"),seed:$("seedReadout"),message:$("message"),hint:$("hint"),touch:$("touchControls")};
const state={doors:[],night:null,mode:"menu",w:0,h:0,dpr:1,cameraX:0,cameraY:0,floors:[],rooms:[],stairs:[],worldW:0,houseName:"",seed:0,last:0,toast:0,mouse:{x:0,y:0,active:false},time:0,near:null,hideCooldown:0,flashlightOn:true,bulbs:0,lampThreat:null,psychology:null,hallucination:null,houseAnomaly:null,houseEffect:null,houseMemory:null,memoryEffect:null,habits:{running:0,hiding:0,flashlight:0}};
const player={x:70,y:0,w:25,h:58,vx:0,vy:0,ground:true,face:1,speed:210,stair:null};
const keys=new Set(),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const buildHouse=House.buildHouse;
function resize(){const r=canvas.getBoundingClientRect();state.w=r.width;state.h=r.height;state.dpr=Math.min(window.devicePixelRatio||1,2);canvas.width=Math.max(1,Math.round(r.width*state.dpr));canvas.height=Math.max(1,Math.round(r.height*state.dpr));renderCanvas.width=Math.max(1,Math.ceil(r.width*.78));renderCanvas.height=Math.max(1,Math.ceil(r.height*.78));ctx.setTransform(renderCanvas.width/r.width,0,0,renderCanvas.height/r.height,0,0);ctx.imageSmoothingEnabled=false;displayCtx.imageSmoothingEnabled=false;}
function toast(t,duration=2700){ui.message.textContent=t;ui.message.classList.add("show");state.toast=performance.now()+duration;}
function floorFor(y){let best=state.floors[0];for(const f of state.floors)if(Math.abs(f.y-y)<Math.abs(best.y-y))best=f;return best;}
function roomAt(x=player.x+player.w/2,y=player.y+player.h){const f=floorFor(y);return state.rooms.find(r=>r.floor===f.id&&x>=r.x&&x<r.x+r.w)||state.rooms.find(r=>r.floor===f.id)||state.rooms[0];}
function start(){const fixed=Number(new URLSearchParams(location.search).get("seed"));state.seed=fixed>0?fixed>>>0:Math.floor(Math.random()*0xfffffffe)+1;const b=buildHouse(state.seed);state.floors=b.floors;state.stairs=b.stairs;state.rooms=b.rooms;for(const room of state.rooms)room.light=false;state.worldW=b.width;state.houseName=b.layoutName;player.x=65;player.y=state.floors[0].y-player.h;player.vx=player.vy=0;player.ground=true;state.hideCooldown=0;state.cameraX=0;state.cameraY=state.floors[0].y-state.h*.5;state.flashlightOn=true;state.bulbs=0;state.lampThreat=null;state.time=0;state.mode="playing";state.mouse.active=false;player.stair=null;ui.start.classList.add("hidden");ui.pause.classList.add("hidden");ui.hint.style.display="";ui.seed.textContent="SEED "+state.seed;state.doors=state.rooms.filter(r=>r.x>0).map(r=>({x:r.x,floor:r.floor,open:false,noiseT:0,noiseX:r.x}));state.night=Night.createNight(b,Number($("duration").value),House.createRng(state.seed^0x5bd1e995));$("endScreen").classList.add("hidden");state.monsters=Monsters.createMonsters(House.createRng(state.seed^0x2c1b3c6d),Number($("duration").value));state.psychology=Psychology.createPsychology(House.createRng(state.seed^0x71c3a9d5));state.hallucination=null;state.deception=Deception.createDeception(House.createRng(state.seed^0x39ac7e21));state.deceptionEffect=null;state.houseAnomaly=Anomalies.createAnomalies(House.createRng(state.seed^0x4a17c9e3));state.houseEffect=null;state.houseMemory=HouseMemory.createHouseMemory(House.createRng(state.seed^0x6d2b79f5));state.memoryEffect=null;state.loreFound=0;state.habits={running:0,hiding:0,flashlight:0};state.hidden=false;state.stepT=0;state.creakT=8;Sound.start();toast(state.houseName+". Четыре этажа связаны тремя лестницами.");}
function pause(){if(state.mode==="playing"){Sound.pause();state.mode="paused";ui.pause.classList.remove("hidden");keys.clear();}else if(state.mode==="paused")resume();}
function resume(){Sound.start();state.mode="playing";ui.pause.classList.add("hidden");}
function sy(y){return y-state.cameraY;}
function background(){
 ctx.fillStyle="#090d18";ctx.fillRect(0,0,state.w,state.h);
 // Pixel night sky: block stars, distant roofs and a cold moon.
 ctx.fillStyle="#c7c4b5";ctx.fillRect(state.w*.78,Math.max(28,state.h*.13),14,14);
 ctx.fillStyle="#9aa5b7";ctx.fillRect(state.w*.78+4,Math.max(28,state.h*.13)-4,6,6);
 for(let i=0;i<34;i++){
  const sx=(i*97+31)%Math.max(1,state.w),syy=(i*53+19)%Math.max(1,Math.floor(state.h*.48));
  ctx.fillStyle=i%5===0?"#8795ad":"#4d5a70";ctx.fillRect(sx,syy,2,2);
 }
 ctx.save();ctx.translate(-Math.floor(state.cameraX*.12/8)*8,0);
 for(let i=0;i<24;i++){
  const x=i*190-40,y=state.h*.48+(i%3)*30,h=90+(i*37)%95;
  ctx.fillStyle="#101725";ctx.fillRect(x,y-h,92,h+190);
  ctx.fillStyle="#151e2d";ctx.fillRect(x-8,y-h+10,108,8);
  ctx.fillStyle="#0b111c";ctx.fillRect(x+12,y-h-12,5,12);ctx.fillRect(x+66,y-h-20,5,20);
  for(let wy=y-h+26;wy<y+60;wy+=28)for(let wx=x+14;wx<x+84;wx+=24){
   ctx.fillStyle=((i+wx+wy)%4<1)?"#596077":"#222d40";ctx.fillRect(wx,wy,8,11);
  }
 }
 ctx.restore();
 ctx.fillStyle="#080b12";ctx.fillRect(0,state.h-18,state.w,18);
}
function furniture(r,x,y){Sprites.furniture(ctx,r.kind,x,y);}
function drawRoom(r){
 const x=r.x-state.cameraX,y=sy(r.y),top=sy(r.ceiling);
 if(x+r.w<0||x>state.w||top>state.h||y<0)return;
 const wall=["#252936","#2b2830","#252d32","#30292a"][r.id%4];
 ctx.fillStyle=wall;ctx.fillRect(x,top,r.w,y-top);
 // Pixel wall panels, seams and age marks.
 ctx.fillStyle="rgba(8,10,16,.24)";ctx.fillRect(x,top,r.w,5);
 // Layered, aged wallpaper with stains, nail marks and peeling seams.
 for(let px=Math.floor(x/34)*34;px<x+r.w;px+=34){
  const k=Math.abs(Math.floor(px/34)*17+r.id*31);
  ctx.fillStyle="rgba(174,165,150,.035)";ctx.fillRect(px,top+12,1,y-top-22);
  if(k%5===0){ctx.fillStyle="rgba(5,7,12,.16)";ctx.fillRect(px+4,top+38,12,2);ctx.fillRect(px+7,top+40,2,8);ctx.fillRect(px+9,top+48,5,1);}
  if(k%7===0){ctx.fillStyle="rgba(112,91,78,.10)";ctx.fillRect(px+11,top+66,7,13);ctx.fillRect(px+8,top+73,3,7);}
  if(k%9===0){ctx.fillStyle="rgba(190,177,151,.10)";ctx.fillRect(px+2,top+24,2,2);ctx.fillRect(px+5,top+28,1,1);}
 }
 ctx.fillStyle="rgba(9,10,15,.34)";ctx.fillRect(x,top+10,r.w,5);
 ctx.fillStyle="#39343a";ctx.fillRect(x,top+15,r.w,2);
 ctx.fillStyle="rgba(150,128,105,.12)";ctx.fillRect(x,top+17,r.w,1);
 // Window with a cold night outside, chunky frame and reflected moonlight.
 if(r.window){
  const wx=Math.round(x+r.w*.68),wy=Math.round(top+35);
  // Window glass, distant rooftops, condensation and heavy old curtains.
  ctx.fillStyle="#080e19";ctx.fillRect(wx,wy,72,86);
  ctx.fillStyle="#17283c";ctx.fillRect(wx+5,wy+5,62,76);
  ctx.fillStyle="#24364a";ctx.fillRect(wx+8,wy+48,56,29);
  ctx.fillStyle="#101a29";ctx.fillRect(wx+11,wy+53,12,24);ctx.fillRect(wx+28,wy+43,16,34);ctx.fillRect(wx+49,wy+57,12,20);
  ctx.fillStyle="#c1c8d0";ctx.fillRect(wx+49,wy+14,2,2);ctx.fillRect(wx+16,wy+27,1,1);
  ctx.fillStyle="#68758a";ctx.fillRect(wx-4,wy-4,80,5);ctx.fillRect(wx-4,wy+82,80,5);
  ctx.fillRect(wx-4,wy,5,82);ctx.fillRect(wx+71,wy,5,82);
  ctx.fillStyle="#596477";ctx.fillRect(wx+34,wy+3,4,78);ctx.fillRect(wx+4,wy+40,68,4);
  ctx.fillStyle="rgba(174,195,225,.16)";ctx.fillRect(wx+8,wy+8,3,27);
  ctx.fillStyle="#332b35";ctx.fillRect(wx-7,wy-2,13,91);ctx.fillRect(wx+66,wy-2,13,91);
  ctx.fillStyle="#55414a";ctx.fillRect(wx-5,wy+5,7,72);ctx.fillRect(wx+68,wy+5,7,72);
  ctx.fillStyle="#211d27";ctx.fillRect(wx-7,wy+80,86,5);
  ctx.fillStyle="#92775d";ctx.fillRect(wx-5,wy-7,76,3);
  // Old cast-iron radiator beneath the window.
  const rx=wx+10,ry=y-45;
  ctx.fillStyle="#171820";ctx.fillRect(rx-3,ry+3,58,8);
  ctx.fillStyle="#5c5b5a";ctx.fillRect(rx,ry,52,7);
  for(let rib=0;rib<8;rib++){
   ctx.fillStyle=rib%2?"#77716a":"#8a8074";ctx.fillRect(rx+2+rib*6,ry+1,4,5);
   ctx.fillStyle="#35343a";ctx.fillRect(rx+3+rib*6,ry+1,1,5);
  }
  ctx.fillStyle="#9a8b78";ctx.fillRect(rx+5,ry-2,2,3);ctx.fillRect(rx+45,ry-2,2,3);
 }
 // Individual worn floorboards with gaps, knots and scuffed highlights.
 ctx.fillStyle="#181a22";ctx.fillRect(x,y-9,r.w,9);
 ctx.fillStyle="#49372f";ctx.fillRect(x,y-7,r.w,7);
 ctx.fillStyle="#8b6a4d";ctx.fillRect(x,y-7,r.w,1);
 for(let px=Math.floor(x/52)*52;px<x+r.w;px+=52){
  const plank=(Math.floor(px/52)+r.id*3)%4;
  ctx.fillStyle=["#5b4438","#634a3b","#513d34","#70523f"][plank];ctx.fillRect(px,y-5,50,5);
  ctx.fillStyle="rgba(13,10,10,.48)";ctx.fillRect(px+50,y-6,2,7);
  ctx.fillStyle="rgba(205,166,119,.14)";ctx.fillRect(px+4,y-5,Math.max(4,18+plank*4),1);
  if(plank===2){ctx.fillStyle="rgba(20,12,10,.45)";ctx.fillRect(px+23,y-4,5,1);ctx.fillRect(px+25,y-3,2,1);}
 }
 ctx.fillStyle="#171820";ctx.fillRect(x,y-10,r.w,2);
 ctx.fillStyle="#9a7656";ctx.fillRect(x,y-2,r.w,1);
 for(const i of r.furniture)furniture(i,i.x-state.cameraX,y);
 // Objects are drawn as little pixel props, not generic flat rectangles.
 for(const o of r.objects){
  const ox=Math.round(o.x-state.cameraX);if(ox<x-20||ox>x+r.w+20)continue;
  if(o.type==="switch"){
   ctx.fillStyle="#171923";ctx.fillRect(ox-7,y-56,14,22);
   ctx.fillStyle="#a5a2a0";ctx.fillRect(ox-5,y-54,10,18);
   ctx.fillStyle=r.light?"#e9c77d":"#454957";ctx.fillRect(ox-2,y-50,4,9);
   ctx.fillStyle="#d8c7a2";ctx.fillRect(ox-1,y-57,2,2);
  }else if(o.type==="drawer"){
   ctx.fillStyle="#30231f";ctx.fillRect(ox-12,y-39,24,30);
   ctx.fillStyle="#80563d";ctx.fillRect(ox-10,y-37,20,25);
   ctx.fillStyle="#b18a62";ctx.fillRect(ox-8,y-34,16,2);ctx.fillRect(ox-8,y-23,16,2);
   ctx.fillStyle="#d2b17b";ctx.fillRect(ox-2,y-30,4,3);
   if(o.used){ctx.fillStyle="#14151b";ctx.fillRect(ox-10,y-11,20,3);}
  }else{
   ctx.fillStyle="#c6bda8";ctx.fillRect(ox-9,y-38,18,27);
   ctx.fillStyle="#746b62";ctx.fillRect(ox-6,y-34,12,2);
   ctx.fillStyle="#b49a77";ctx.fillRect(ox-6,y-26,3,2);
  }
  if(o.used){ctx.fillStyle="#e5d7b8";ctx.fillRect(ox+11,y-42,3,3);}
 }
 // Old ceiling moulding and exposed wiring.
 ctx.fillStyle="#171820";ctx.fillRect(x,top+3,r.w,3);
 ctx.fillStyle="rgba(156,132,105,.24)";ctx.fillRect(x,top+6,r.w,1);
 ctx.fillStyle="#171820";ctx.fillRect(x+r.w*.12,top+10,r.w*.76,2);
 ctx.fillStyle="rgba(130,113,91,.38)";ctx.fillRect(x+r.w*.12,top+12,r.w*.76,1);
 // Every room has its own wall object: portrait, tarnished mirror or stopped clock.
 const frameX=Math.round(x+r.w*.24),frameY=Math.round(top+48);
 if(r.id%3===0){
  ctx.fillStyle="#14151c";ctx.fillRect(frameX-3,frameY-3,42,49);
  ctx.fillStyle="#826b53";ctx.fillRect(frameX,frameY,36,43);
  ctx.fillStyle="#25303b";ctx.fillRect(frameX+4,frameY+4,28,35);
  ctx.fillStyle="#6e777c";ctx.fillRect(frameX+8,frameY+8,8,8);
  ctx.fillStyle="#303744";ctx.fillRect(frameX+6,frameY+21,24,13);
  ctx.fillStyle="#151923";ctx.fillRect(frameX+18,frameY+15,7,15);
  ctx.fillStyle="#d0b38b";ctx.fillRect(frameX+16,frameY+4,3,2);
 }else if(r.id%3===1){
  ctx.fillStyle="#171820";ctx.fillRect(frameX-4,frameY-4,43,49);
  ctx.fillStyle="#78644f";ctx.fillRect(frameX,frameY,35,41);
  ctx.fillStyle="#101722";ctx.fillRect(frameX+4,frameY+4,27,33);
  ctx.fillStyle="rgba(173,194,204,.42)";ctx.fillRect(frameX+7,frameY+7,4,23);
  ctx.fillStyle="rgba(173,194,204,.20)";ctx.fillRect(frameX+13,frameY+6,13,2);
  ctx.fillStyle="#c1a77e";ctx.fillRect(frameX+2,frameY+2,31,1);
 }else{
  ctx.fillStyle="#171820";ctx.fillRect(frameX+3,frameY+1,31,31);
  ctx.fillStyle="#8d795f";ctx.fillRect(frameX+5,frameY+3,27,27);
  ctx.fillStyle="#24242a";ctx.fillRect(frameX+8,frameY+6,21,21);
  ctx.fillStyle="#d4c3a1";ctx.fillRect(frameX+18,frameY+8,1,9);
  ctx.fillRect(frameX+18,frameY+17,7,1);
  ctx.fillStyle="#a08b6c";ctx.fillRect(frameX+17,frameY+4,3,2);
 }
 // A small ceiling pendant makes the rooms feel inhabited, even when unlit.
 const lampX=Math.round(x+r.w*.5),lampY=top+20;
 ctx.fillStyle="#14151c";ctx.fillRect(lampX-1,top+3,2,13);
 ctx.fillStyle="#665440";ctx.fillRect(lampX-9,lampY+12,18,3);
 ctx.fillStyle="#a18a69";ctx.fillRect(lampX-6,lampY+15,12,4);
 ctx.fillStyle=r.light?"#e7c98b":"#37323a";ctx.fillRect(lampX-3,lampY+19,6,2);
 // Hairline plaster cracks around old nails.
 if(r.id%3===0){ctx.strokeStyle="rgba(5,6,10,.48)";ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x+r.w*.78,top+18);ctx.lineTo(x+r.w*.77,top+29);ctx.lineTo(x+r.w*.79,top+35);ctx.lineTo(x+r.w*.775,top+43);ctx.stroke();}
 // Room plaque.
 ctx.fillStyle="rgba(7,9,14,.82)";ctx.fillRect(x+12,top+12,Math.min(170,r.w-24),24);
 ctx.fillStyle="#8b7967";ctx.fillRect(x+12,top+12,2,24);
 ctx.fillStyle="#d2c2a8";ctx.font="bold 10px ui-monospace";ctx.fillText(r.name.toUpperCase(),x+21,top+28);
 if(r.light){
  const lx=x+65,ly=top+26;
  ctx.save();ctx.globalCompositeOperation="screen";
  const glow=ctx.createRadialGradient(lx,ly,4,lx,ly,125);
  glow.addColorStop(0,"rgba(255,215,145,.22)");glow.addColorStop(1,"rgba(255,190,100,0)");
  ctx.fillStyle=glow;ctx.fillRect(lx-125,ly-125,250,250);ctx.restore();
 }
}
function drawArchitecture(){for(const f of state.floors){const y=sy(f.y),top=sy(f.ceiling);if(y<-30||top>state.h+30)continue;for(const seg of f.segments){
 const x=Math.round(seg.x-state.cameraX);if(x+seg.w<0||x>state.w)continue;
 ctx.fillStyle="#211d20";ctx.fillRect(x,y,seg.w,21);
 ctx.fillStyle="#765a45";ctx.fillRect(x,y,seg.w,5);
 ctx.fillStyle="#a17c5c";ctx.fillRect(x,y,seg.w,2);
 for(let px=Math.floor(x/48)*48;px<x+seg.w;px+=48){
  ctx.fillStyle="#594335";ctx.fillRect(px,y+5,2,7);
  ctx.fillStyle="#8c694d";ctx.fillRect(px+3,y+6,40,2);
  ctx.fillStyle="#30272a";ctx.fillRect(px+3,y+13,42,2);
  ctx.fillStyle="#b18c68";ctx.fillRect(px+7,y+3,2,2);ctx.fillRect(px+37,y+3,2,2);
 }
 ctx.fillStyle="#171820";ctx.fillRect(x,y+21,seg.w,5);
 ctx.fillStyle="#34313a";ctx.fillRect(x,top,seg.w,8);
}}
 for(const s of state.stairs){
 const x=Math.round(s.x-state.cameraX),lo=Math.round(sy(s.lowerY)),hi=Math.round(sy(s.upperY));
 if(x+s.w<0||x>state.w)continue;
 const steps=12,sw=Math.ceil(s.w/steps),sh=(lo-hi)/steps;
 for(let i=0;i<steps;i++){
  const px=x+i*sw,py=Math.round(lo-(i+1)*sh);
  ctx.fillStyle="#604b3d";ctx.fillRect(px,py,sw,Math.max(3,Math.round(sh)));
  ctx.fillStyle="#a17d5d";ctx.fillRect(px,py,sw,3);
  ctx.fillStyle="#302923";ctx.fillRect(px,py+3,sw,2);
 }
 ctx.fillStyle="#b18c68";ctx.fillRect(x-4,hi-4,5,lo-hi+8);
 ctx.fillRect(x+s.w-1,hi-4,5,lo-hi+8);
}
 for(const f of state.floors){const y=sy(f.y);if(y<-50||y>state.h+50)continue;ctx.fillStyle="#a08a70";ctx.font="10px ui-monospace";ctx.fillText("ЭТАЖ "+(f.id+1),12,y-15);}
}
function drawPlayer(){const step=player.vx&&player.ground?Math.floor(state.time*7)%2:player.ground?0:1;Sprites.hero(ctx,player.x-state.cameraX+player.w/2,sy(player.y+player.h),player.face,step);}
function flashlightTarget(){return{x:player.x-state.cameraX+player.face*390,y:sy(player.y)+player.h*.25};}
function drawLight(){const px=player.x-state.cameraX+player.w/2,py=sy(player.y)+player.h*.34;ctx.save();ctx.globalCompositeOperation="multiply";const darkness=ctx.createRadialGradient(px,py,12,px,py,Math.max(state.w*.9,650));darkness.addColorStop(0,state.flashlightOn?"rgba(0,0,0,.52)":"rgba(0,0,0,1)");darkness.addColorStop(.38,state.flashlightOn?"rgba(0,0,0,.86)":"rgba(0,0,0,1)");darkness.addColorStop(1,"rgba(0,0,0,1)");ctx.fillStyle=darkness;ctx.fillRect(0,0,state.w,state.h);ctx.restore();if(!state.flashlightOn)return;ctx.save();ctx.globalCompositeOperation="screen";const cone=ctx.createRadialGradient(px,py,5,px+player.face*145,py,390);cone.addColorStop(0,"rgba(255,235,190,.48)");cone.addColorStop(.55,"rgba(180,190,210,.17)");cone.addColorStop(1,"rgba(120,140,175,0)");ctx.fillStyle=cone;ctx.beginPath();ctx.moveTo(px,py);ctx.arc(px,py,390,player.face>0?-.48:Math.PI-.48,player.face>0?.48:Math.PI+.48);ctx.closePath();ctx.fill();ctx.restore();}
function stairSurfaceAt(x,feet){for(const s of state.stairs){if(x<s.x-12||x>s.x+s.w+12)continue;const t=clamp((x-s.x)/s.w,0,1),y=s.lowerY-(s.lowerY-s.upperY)*t;if(Math.abs(feet-y)<42)return y;}return null;}
function surfaceAt(x,oldFeet,newFeet){const f=state.floors.find(f=>oldFeet<=f.y+1&&newFeet>=f.y);return f?{y:f.y}:null;}
function onStair(dt){const t=Stairs.walk(player.stair,player.x+player.w/2+player.vx*.6*dt);player.x=t.cx-player.w/2;player.y=t.y-player.h;player.vy=0;player.ground=true;if(t.exit){player.stair=null;Sound.play("ladder");}}
function nearestInteractable(){const cx=player.x+player.w/2,py=player.y+player.h;let best=null,dist=Infinity;for(const r of state.rooms){if(Math.abs(r.y-py)>35)continue;for(const o of r.objects){const d=Math.abs(o.x-cx);if(d<dist){best={kind:"object",ref:o,room:r,distance:d};dist=d;}}}return best&&dist<62?best:null;}
function update(dt){if(state.mode!=="playing")return;state.time+=dt;state.hideCooldown=Math.max(0,state.hideCooldown-dt);for(const door of state.doors)door.noiseT=Math.max(0,(door.noiseT||0)-dt);const left=keys.has("ArrowLeft")||keys.has("KeyA"),right=keys.has("ArrowRight")||keys.has("KeyD");player.vx=((right?1:0)-(left?1:0))*player.speed;const oldX=player.x,oldFeet=player.y+player.h;player.x=clamp(player.x+player.vx*dt,0,state.worldW-player.w);if(player.vx)player.face=Math.sign(player.vx);if(player.stair){player.x=oldX;onStair(dt);}else{for(const d of state.doors){if(d.open||d.floor!==floorFor(oldFeet).id)continue;const was=oldX+player.w/2<d.x;if(was!==(player.x+player.w/2<d.x)||Math.abs(player.x+player.w/2-d.x)<14)player.x=d.x+(was?-14:14)-player.w/2;}
const cx=player.x+player.w/2;
const stairEntry=state.stairs.find(s=>(player.vx>0&&Math.abs(oldFeet-s.lowerY)<14&&cx>=s.x&&cx<=s.x+14)||(player.vx<0&&Math.abs(oldFeet-s.upperY)<14&&cx<=s.x+s.w&&cx>=s.x+s.w-14));
if(stairEntry){player.stair=stairEntry;player.x=clamp(cx,stairEntry.x+1,stairEntry.x+stairEntry.w-1)-player.w/2;player.y=Stairs.heightAt(stairEntry,player.x+player.w/2)-player.h;player.vy=0;player.ground=true;Sound.play("ladder");}
else{player.vy+=1450*dt;const nextY=player.y+player.vy*dt,newFeet=nextY+player.h;const surface=player.vy>=0?surfaceAt(player.x+player.w*.5,oldFeet,newFeet):null;if(surface){player.y=surface.y-player.h;player.vy=0;player.ground=true;}else{player.y=nextY;player.ground=false;}}} const tx=clamp(player.x+player.w/2-state.w*.5,0,Math.max(0,state.worldW-state.w));state.cameraX+=(tx-state.cameraX)*Math.min(1,dt*5);const targetY=player.y+player.h/2-state.h*.5;state.cameraY+=(targetY-state.cameraY)*Math.min(1,dt*4);const r=roomAt();if(r&&state.houseMemory)HouseMemory.enterRoom(state.houseMemory,r.id);if(state.houseMemory){HouseMemory.update(state.houseMemory,dt,state.hidden);state.memoryEffect=state.houseMemory.active;state.memoryProfile=HouseMemory.getBehaviorProfile(state.houseMemory,state.rooms);}if(r)ui.room.textContent=state.houseName+" · ЭТАЖ "+(r.floor+1)+" · "+(state.night.sanity<40&&Math.sin(state.time*1.7)>.4?state.rooms[(r.id+3)%state.rooms.length].name:r.name);const n=state.night;if(state.hidden){Night.rewind(n,dt);}else if(r){for(const t of Night.update(n,dt,r.id,r.light)){toast(t);Sound.play("anomaly");}}const left_=Math.ceil(n.duration-n.time);$("stats").textContent=Math.floor(left_/60)+":"+String(left_%60).padStart(2,"0")+" · рассудок "+Math.ceil(n.sanity)+" · лампочки "+state.bulbs;if(n.result){state.mode="ended";keys.clear();$("endTitle").textContent=n.result==="won"?"Ты дожил до утра":"Рассудок не выдержал";$("endText").textContent="Устранено аномалий: "+n.resolved+" · seed "+state.seed;$("endScreen").classList.remove("hidden");}trackHabits(dt);haunt(dt,r);const falseSignal=Deception.update(state.deception,dt,n.sanity,state.hidden,!!(state.monsters&&state.monsters.active));state.deceptionEffect=falseSignal.active;if(falseSignal.event)Sound.play(falseSignal.event==="steps"?"distantSteps":falseSignal.event==="door"?"falseDoor":"breath",falseSignal.active.side*.88);const mind=Psychology.update(state.psychology,dt,n.sanity,state.hidden);state.hallucination=mind.active;if(mind.event){if(mind.event==="peripheral")Sound.play("whisper",mind.active.side*.75);else if(mind.event==="double")Sound.play("heartbeat");else Sound.play("creak",mind.active.side*.8);}const houseMind=Anomalies.update(state.houseAnomaly,dt,n.sanity,state.hidden,r,state.rooms);state.houseEffect=houseMind.active;if(houseMind.event){toast(houseMind.event,3600);Sound.play(houseMind.active.kind==="mirror"?"whisper":"creak",houseMind.active.kind==="portrait"?-.35:.35);}for(const room of state.rooms){if(room.light&&!room.lampBroken){room.lightTime=(room.lightTime||0)+dt;if(room.lightTime>=65&&!state.lampThreat){state.lampThreat={room:room.id,remaining:2.2};toast("В освещённой комнате кто-то появился. Он идёт к лампе!");Sound.play("anomaly");}}}if(state.lampThreat){state.lampThreat.remaining-=dt;if(state.lampThreat.remaining<=0){const target=state.rooms[state.lampThreat.room];target.light=false;target.lampBroken=true;target.lightTime=0;state.lampThreat=null;toast("Монстр разбил лампу. Нужна новая лампочка из кладовки.");Sound.play("hit");}}state.near=nearestInteractable();const touch=matchMedia("(pointer:coarse)").matches;ui.hint.textContent=player.stair?"A / D — двигаться по лестнице":(touch?(state.near?"ДЕЙСТВИЕ — "+state.near.ref.label:"Подойди к краю лестницы"):(state.near?"E — "+state.near.ref.label:"A / D — идти · у края лестницы продолжай движение · E — действие"));}
function trackHabits(dt){
 const h=state.habits,k=Math.min(1,dt/18);
 h.running+=((player.vx!==0&&player.ground?1:0)-h.running)*k;
 h.hiding+=((state.hidden?1:0)-h.hiding)*k;
 h.flashlight+=((state.flashlightOn?1:0)-h.flashlight)*k;
}
function haunt(dt,r){if(state.mode!=="playing")return;const n=state.night,cx=player.x+player.w/2,pan=x=>clamp((x-cx)/600,-1,1);if(player.vx&&state.hidden){state.hidden=false;state.hideCooldown=25;toast("Ты покинул укрытие. Следующее укрытие будет доступно через 25 сек.");}const o=Monsters.update(state.monsters,dt,{x:cx,floor:floorFor(player.y+player.h).id,room:r,moving:!!player.vx||!player.ground,hidden:state.hidden,flashlightOn:state.flashlightOn,face:player.face,tension:n.tension,doors:state.doors,width:state.worldW,habits:state.habits,memoryProfile:state.memoryProfile}),a=state.monsters.active;n.sanity=Math.max(0,n.sanity-o.drain*dt-o.hit);if(o.hit)Sound.play("hit");for(const t of o.events){toast(t);if(a)Sound.play(a.kind,pan(a.x));}if(player.vx&&player.ground&&(state.stepT-=dt)<0){state.stepT=.33;Sound.play("step");}if((state.creakT-=dt)<0){state.creakT=7+Math.random()*(n.sanity<40?5:16);if(n.sanity<45){Sound.play("heartbeat");Sound.play("whisper",Math.random()*2-1);}else{Sound.play(Math.random()<.35?"creak2":"creak",Math.random()*2-1);}}}
function drawMonster(){const a=state.monsters&&state.monsters.active;if(!a)return;const x=a.x-state.cameraX,y=sy(state.floors[a.floor].y),t=state.time;if(x<-180||x>state.w+180)return;if(a.kind==="watcher")Sprites.watcher(ctx,x,y);else if(a.kind==="crawler")Sprites.crawler(ctx,x,y,player.x>a.x?1:-1,Math.floor(t*8)%2);else if(a.kind==="stalker")Sprites.stalker(ctx,x,y,t);else{const j=Math.sin(t*3)>.8?Math.sin(t*50)*3:0;Sprites.mimic(ctx,x+j,y);}}
function hide(){const cx=player.x+player.w/2,level=floorFor(player.y+player.h).id;const spot=state.rooms.filter(r=>r.floor===level).flatMap(r=>r.furniture).find(i=>(i.kind==="bed"||i.kind==="shelf")&&Math.abs(i.x-cx)<i.w/2);if(!spot)return false;if(!state.hidden&&state.hideCooldown>0){toast("Нужно подождать "+Math.ceil(state.hideCooldown)+" сек. перед следующим укрытием.");return true;}state.hidden=!state.hidden;if(state.hidden&&state.houseMemory){const room=roomAt();if(room)HouseMemory.recordHide(state.houseMemory,room.id);}if(!state.hidden)state.hideCooldown=25;toast(state.hidden?"Ты затаился.":"Ты выбрался из укрытия.");return true;}
function interact(){if(state.mode!=="playing")return;Sound.play("interact");const dx=player.x+player.w/2,door=state.doors.find(d=>d.floor===floorFor(player.y+player.h).id&&Math.abs(d.x-dx)<40);if(door){door.open=!door.open;door.noiseX=dx;door.noiseT=4.2;Sound.play("door");toast(door.open?"Дверь со скрипом открылась.":"Дверь закрыта. Теперь за ней ничего не слышно.");return;}if(hide())return;const t=nearestInteractable();if(!t){const r=roomAt();if(r&&!r.checked){r.checked=true;toast("Ты осмотрел комнату «"+r.name+"». На полу видны свежие царапины.");}else toast("Здесь больше ничего интересного.");return;}const o=t.ref,r=t.room;if(Night.resolve(state.night,r.id,o.type)){toast("Стало тихо.");return;}if(o.type==="pantry"){if(!o.used){o.used=true;state.bulbs+=2;toast("В кладовке нашлись две запасные лампочки. В запасе: "+state.bulbs+".");}else toast("Запас лампочек иссяк.");}else if(o.type==="switch"){if(r.lampBroken){if(state.bulbs>0){state.bulbs--;r.lampBroken=false;r.light=true;r.lightTime=0;toast("Ты заменил лампочку. Осталось: "+state.bulbs+".");}else toast("Лампа разбита. Нужна лампочка из кладовки.");}else{r.light=!r.light;r.lightTime=r.light?0:(r.lightTime||0);o.used=!o.used;toast(r.light?"Старая лампа вспыхнула жёлтым светом.":"Лампа погасла.");}}else if(o.type==="drawer"){if(!o.used){o.used=true;toast(Lore.drawer(r),6200);}else toast("Ящик пуст.");}else if(o.type==="note"){if(!o.used){o.used=true;state.loreFound++;toast("ЗАПИСЬ №"+state.loreFound+"\n"+Lore.note(r),7200);}else toast("Бумага размокла. Больше ничего не разобрать.");}}
function drawDoors(){for(const d of state.doors){
 const x=Math.round(d.x-state.cameraX),y=Math.round(sy(state.floors[d.floor].y));
 ctx.fillStyle="#17151a";ctx.fillRect(x-13,y-116,26,116);
 ctx.fillStyle="#604333";ctx.fillRect(x-10,y-112,20,112);
 ctx.fillStyle="#8b6548";ctx.fillRect(x-8,y-109,2,105);ctx.fillRect(x+6,y-109,2,105);
 if(d.open){ctx.fillStyle="#1b2635";ctx.fillRect(x+7,y-110,5,106);ctx.fillStyle="#76513a";ctx.fillRect(x+10,y-108,3,101);ctx.fillStyle="#c5a16d";ctx.fillRect(x+8,y-56,3,5);}
 else{
  ctx.fillStyle="#392820";ctx.fillRect(x-7,y-104,14,96);
  ctx.fillStyle="#76513a";ctx.fillRect(x-5,y-99,10,37);ctx.fillRect(x-5,y-55,10,39);
  ctx.fillStyle="#c5a16d";ctx.fillRect(x+4,y-56,3,5);ctx.fillRect(x-12,y-116,24,4);
 }
}}
function drawAnomalies(){if(!state.night)return;const t=state.time;for(const a of state.night.active){const r=state.rooms[a.room],x=r.x+r.w*.4-state.cameraX,y=sy(r.y);if(a.type==="flicker"){if(Math.sin(t*23)+Math.sin(t*7)>.6){ctx.fillStyle="rgba(255,220,160,.13)";ctx.fillRect(r.x-state.cameraX,sy(r.ceiling),r.w,170);}}else if(a.type==="rattle"){const o=r.objects.find(o=>o.type==="drawer");ctx.fillStyle="#8a5a45";ctx.fillRect(o.x-state.cameraX-10+Math.sin(t*40)*3,y-38,20,8);}else{ctx.fillStyle="#020204";ctx.beginPath();ctx.ellipse(x,y-45,13,45,0,0,7);ctx.arc(x,y-98,11,0,7);ctx.fill();ctx.fillStyle="#cfd6e6";ctx.fillRect(x-5,y-100,2,2);ctx.fillRect(x+4,y-100,2,2);}}}
function drawDeception(){
 const a=state.deceptionEffect;if(!a||state.mode!=="playing"||state.hidden||a.kind!=="breath")return;
 const x=a.side<0?18:state.w-18,y=state.h*.56+Math.sin(state.time*2.7)*7;
 const alpha=a.intensity*Math.min(1,a.remaining/.45);
 ctx.save();ctx.globalAlpha=alpha;ctx.strokeStyle="rgba(180,190,205,.7)";ctx.lineWidth=1;
 for(let i=0;i<4;i++){const drift=Math.sin(state.time*1.7+i*.8)*9;ctx.beginPath();ctx.moveTo(x,y+i*7);ctx.quadraticCurveTo(x+a.side*(18+drift),y-13+i*7,x+a.side*(4+drift),y-22+i*7);ctx.stroke();}
 ctx.restore();
}
function drawPsychology(){
 const a=state.hallucination;if(!a||state.mode!=="playing")return;
 const fade=Math.min(1,a.remaining/.45,a.duration?1:0),alpha=a.intensity*clamp(fade,0,1);
 const x=a.kind==="double"?(player.x-state.cameraX+player.w/2+a.side*62):(a.side<0?34:state.w-34);
 const floorY=sy(state.floors[floorFor(player.y+player.h).id].y);
 const y=a.kind==="double"?floorY:clamp(floorY-state.h*.12,90,state.h-34);
 ctx.save();ctx.globalAlpha=alpha;ctx.fillStyle="#030409";
 if(a.kind==="shadow"){
  ctx.beginPath();ctx.ellipse(x,y-48,9,38,0,0,Math.PI*2);ctx.fill();
  ctx.beginPath();ctx.arc(x,y-91,9,0,Math.PI*2);ctx.fill();
 }else{
  const w=a.kind==="double"?13:10,h=a.kind==="double"?52:43;
  ctx.fillRect(Math.round(x-w/2),Math.round(y-h),w,h);
  ctx.fillRect(Math.round(x-w/2-3),Math.round(y-h+5),w+6,5);
  ctx.beginPath();ctx.arc(x,y-h-7,a.kind==="double"?9:7,0,Math.PI*2);ctx.fill();
  ctx.fillStyle="rgba(170,185,205,.55)";
  ctx.fillRect(Math.round(x-4),Math.round(y-h-9),2,2);
  ctx.fillRect(Math.round(x+2),Math.round(y-h-9),2,2);
 }
 ctx.restore();
}
function drawHouseAnomaly(){
 const a=state.houseEffect;if(!a||state.mode!=="playing"||state.hidden)return;
 const r=state.rooms.find(room=>room.id===a.roomId);if(!r)return;
 const x=Math.round(r.x-state.cameraX+r.w*.24),top=Math.round(sy(r.ceiling)+48);
 if(x<-60||x>state.w+60||top<-60||top>state.h+80)return;
 const fade=Math.min(1,a.remaining/.55),pulse=.72+.28*Math.sin(state.time*7+a.phase);
 ctx.save();ctx.globalAlpha=a.intensity*fade*pulse;
 if(a.kind==="portrait"){
  ctx.fillStyle="#080a10";ctx.fillRect(x+10,top+14,4,3);ctx.fillRect(x+22,top+14,4,3);
  ctx.fillStyle="#d8d5c8";ctx.fillRect(x+11,top+15,2,2);ctx.fillRect(x+23,top+15,2,2);
  ctx.fillStyle="#090a0f";ctx.fillRect(x+12,top+15,1,2);ctx.fillRect(x+24,top+15,1,2);
 }else if(a.kind==="mirror"){
  ctx.fillStyle="rgba(2,4,9,.78)";ctx.fillRect(x+13,top+10,9,23);
  ctx.fillRect(x+10,top+16,15,4);ctx.fillRect(x+12,top+30,3,7);ctx.fillRect(x+20,top+30,3,7);
  ctx.fillStyle="rgba(183,195,205,.55)";ctx.fillRect(x+15,top+8,5,2);
 }else{
  const angle=-state.time*1.7+a.phase;
  ctx.strokeStyle="#17151a";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x+18,top+17);ctx.lineTo(x+18+Math.cos(angle)*9,top+17+Math.sin(angle)*9);ctx.stroke();
  ctx.fillStyle="#d4c2a0";ctx.fillRect(x+16,top+15,4,4);
  ctx.fillStyle="rgba(160,25,25,.75)";ctx.fillRect(x+17,top+5,2,2);
 }
 ctx.restore();
}
function drawMemory(){
 const a=state.memoryEffect;if(!a||state.mode!=="playing"||state.hidden)return;
 const r=state.rooms.find(room=>room.id===a.roomId);if(!r)return;
 const x=r.x-state.cameraX,top=sy(r.ceiling),floor=sy(r.y);
 if(x+r.w<0||x>state.w||top>state.h||floor<0)return;
 const fade=Math.min(1,a.remaining/.8),pulse=.72+.28*Math.sin(state.time*2.1+a.phase);
 ctx.save();ctx.globalAlpha=a.intensity*fade*pulse;
 if(a.kind==="afterimage"){
  const px=x+r.w*.72,py=floor-8;
  ctx.fillStyle="#05070c";ctx.fillRect(px-5,py-48,10,37);ctx.fillRect(px-7,py-55,14,9);
  ctx.fillStyle="rgba(190,198,210,.48)";ctx.fillRect(px-3,py-51,2,2);ctx.fillRect(px+2,py-51,2,2);
  ctx.fillStyle="rgba(5,7,12,.5)";ctx.fillRect(px-13,py-3,26,2);
 }else if(a.kind==="misplaced"){
  const furniture=r.furniture.length?r.furniture[Math.abs(a.phase|0)%r.furniture.length]:null;
  const px=furniture?furniture.x-state.cameraX:x+r.w*.72;
  ctx.fillStyle="rgba(5,7,12,.62)";ctx.fillRect(px-12,floor-12,24,3);
  ctx.fillRect(px-7,floor-17,2,2);ctx.fillRect(px+5,floor-19,2,2);
  ctx.fillStyle="rgba(185,171,145,.4)";ctx.fillRect(px-2,floor-14,4,1);
 }else{
  const px=x+r.w*.5,py=top+105;
  ctx.strokeStyle="rgba(176,190,204,.42)";ctx.lineWidth=1;
  for(let i=0;i<3;i++){const drift=Math.sin(state.time*1.3+i+a.phase)*5;ctx.beginPath();ctx.moveTo(px-9+drift,py+i*8);ctx.quadraticCurveTo(px+13-drift,py-8+i*8,px+5+drift,py-17+i*8);ctx.stroke();}
 }
 ctx.restore();
}
function drawLampGlows(){ctx.save();ctx.globalCompositeOperation="screen";for(const room of state.rooms){if(!room.light||room.lampBroken)continue;const x=room.x-state.cameraX+room.w*.5,y=sy(room.ceiling)+80;const radius=Math.min(250,room.w*.55);const glow=ctx.createRadialGradient(x,y,5,x,y,radius);glow.addColorStop(0,"rgba(255,205,125,.30)");glow.addColorStop(.55,"rgba(255,180,95,.12)");glow.addColorStop(1,"rgba(255,160,80,0)");ctx.fillStyle=glow;ctx.fillRect(x-radius,y-radius,radius*2,radius*2);}ctx.restore();}
function drawAtmosphere(){
 ctx.save();ctx.globalCompositeOperation="screen";
 for(let i=0;i<42;i++){
  const px=(i*173+Math.sin(state.time*.22+i)*19)%state.w;
  const py=(i*83+state.time*(5+i%4))%state.h;
  const alpha=.035+((i*7)%5)*.012;
  ctx.fillStyle="rgba(207,197,173,"+alpha+")";ctx.fillRect(px,py,1+(i%3===0?1:0),1);
 }
 ctx.restore();
 const v=ctx.createRadialGradient(state.w*.5,state.h*.48,state.h*.18,state.w*.5,state.h*.48,Math.max(state.w,state.h)*.76);
 v.addColorStop(0,"rgba(0,0,0,0)");v.addColorStop(.72,"rgba(0,0,0,.12)");v.addColorStop(1,"rgba(0,0,0,.62)");
 ctx.fillStyle=v;ctx.fillRect(0,0,state.w,state.h);
 ctx.fillStyle="rgba(150,165,190,.025)";
 for(let y=0;y<state.h;y+=4)ctx.fillRect(0,y,state.w,1);
}
function draw(){background();ctx.save();ctx.translate(state.w*.5,state.h*.5);ctx.scale(1.28,1.28);ctx.translate(-state.w*.5,-state.h*.5);for(const r of state.rooms)drawRoom(r);drawArchitecture();drawDoors();ctx.globalAlpha=state.hidden?.25:1;drawPlayer();ctx.globalAlpha=1;if(state.mode!=="menu"){drawAnomalies();drawHouseAnomaly();drawMemory();drawMonster();if(state.lampThreat){const rr=state.rooms[state.lampThreat.room];Sprites.watcher(ctx,rr.x+rr.w*.5-state.cameraX,sy(rr.y));}drawLight();drawLampGlows();drawDeception();drawPsychology();}ctx.restore();drawAtmosphere();}
function frame(now){const dt=Math.min((now-state.last)/1000||0,.033);state.last=now;update(dt);draw();displayCtx.setTransform(1,0,0,1,0,0);displayCtx.imageSmoothingEnabled=false;displayCtx.clearRect(0,0,canvas.width,canvas.height);displayCtx.drawImage(renderCanvas,0,0,canvas.width,canvas.height);if(ui.message.classList.contains("show")&&now>state.toast)ui.message.classList.remove("show");requestAnimationFrame(frame);}
window.addEventListener("keydown",e=>{if(["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(e.code))e.preventDefault();if(e.code==="Escape"&&!e.repeat){pause();return;}if(e.code==="KeyE"&&!e.repeat){interact();return;}keys.add(e.code);});
window.addEventListener("keyup",e=>keys.delete(e.code));window.addEventListener("keydown",e=>{if(e.code==="KeyF"&&!e.repeat&&state.mode==="playing"){state.flashlightOn=!state.flashlightOn;toast(state.flashlightOn?"Фонарик включён.":"Фонарик выключен. В темноте тебя труднее заметить.");}});window.addEventListener("blur",()=>{keys.clear();if(state.mode==="playing")pause();});

["selectstart","contextmenu","dragstart"].forEach(t=>ui.touch.addEventListener(t,e=>e.preventDefault()));
ui.touch.querySelectorAll("[data-key]").forEach(b=>{const code=b.dataset.key,down=e=>{e.preventDefault();if(b.setPointerCapture&&e.pointerId!==undefined){try{b.setPointerCapture(e.pointerId);}catch(_){}}keys.add(code);},up=e=>{e.preventDefault();keys.delete(code);};b.addEventListener("pointerdown",down);b.addEventListener("pointerup",up);b.addEventListener("pointercancel",up);b.addEventListener("lostpointercapture",up);b.addEventListener("pointerleave",up);});
ui.touch.querySelector('[data-action="inspect"]').addEventListener("pointerdown",e=>{e.preventDefault();interact();});
$("againButton").addEventListener("click",()=>{$("endScreen").classList.add("hidden");ui.start.classList.remove("hidden");state.mode="menu";});ui.startBtn.addEventListener("click",start);ui.pauseBtn.addEventListener("click",pause);ui.resume.addEventListener("click",resume);ui.restart.addEventListener("click",start);window.addEventListener("resize",resize);
resize();const b=buildHouse(12345);state.floors=b.floors;state.stairs=b.stairs;state.rooms=b.rooms;state.worldW=b.width;player.y=state.floors[0].y-player.h;state.cameraY=state.floors[1].y-state.h*.58;ui.hint.style.display="none";requestAnimationFrame(t=>{state.last=t;frame(t);});
})();