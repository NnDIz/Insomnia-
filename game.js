(() => {
"use strict";
const canvas=document.getElementById("game"),ctx=canvas.getContext("2d");
const startScreen=document.getElementById("startScreen"),startButton=document.getElementById("startButton");
const roomReadout=document.getElementById("roomReadout"),seedReadout=document.getElementById("seedReadout");
const message=document.getElementById("message"),hint=document.getElementById("hint"),touchControls=document.getElementById("touchControls");
const TYPES=[["Прихожая","coat"],["Гостиная","sofa"],["Кухня","kitchen"],["Столовая","table"],["Ванная","bath"],["Спальня","bed"],["Детская","toy"],["Кабинет","desk"],["Кладовая","shelf"],["Прачечная","washer"],["Комната отдыха","chair"],["Коридор","hall"]];
const state={running:false,width:0,height:0,dpr:1,camera:0,worldWidth:0,floorY:0,rooms:[],seed:0,lastTime:0,toastUntil:0};
const keys=new Set(),player={x:80,y:0,vx:0,vy:0,w:27,h:62,grounded:true,facing:1,speed:245,jump:-520};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function rng(seed){let t=seed>>>0;t+=0x6D2B79F5;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;}
function makeHouse(seed){
 let s=seed>>>0;const rnd=()=>{s=(s+0x6D2B79F5)>>>0;return rng(s);};
 const count=10+Math.floor(rnd()*3),pool=TYPES.slice();
 for(let i=pool.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}
 const rooms=[];
 for(let i=0;i<count;i++){const t=pool[i],w=470+Math.floor(rnd()*190),prev=rooms[i-1];rooms.push({id:i,name:t[0],kind:t[1],x:prev?prev.x+prev.w:0,w:w,window:rnd()>.32,done:false,propX:.22+rnd()*.55});}
 return rooms;
}
function resize(){const r=canvas.getBoundingClientRect();state.width=r.width;state.height=r.height;state.dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(r.width*state.dpr);canvas.height=Math.round(r.height*state.dpr);ctx.setTransform(state.dpr,0,0,state.dpr,0,0);state.floorY=state.height*.78;if(!state.running)player.y=state.floorY-player.h;}
function showMessage(t){message.textContent=t;message.classList.add("show");state.toastUntil=performance.now()+2600;}
function currentRoom(){const p=player.x+player.w*.5;return state.rooms.find(r=>p>=r.x&&p<r.x+r.w)||state.rooms[state.rooms.length-1];}
function start(){state.seed=Math.floor(Math.random()*0xfffffffe)+1;state.rooms=makeHouse(state.seed);const last=state.rooms[state.rooms.length-1];state.worldWidth=last.x+last.w;player.x=80;player.y=state.floorY-player.h;player.vx=player.vy=0;state.camera=0;state.running=true;seedReadout.textContent="SEED "+state.seed.toString(16).toUpperCase();startScreen.style.display="none";hint.style.display="";showMessage("Ты внутри. Осмотрись. Дом намного больше, чем кажется.");}
function drawBackground(){const w=state.width,h=state.height,g=ctx.createLinearGradient(0,0,0,h);g.addColorStop(0,"#090c14");g.addColorStop(.58,"#171b27");g.addColorStop(1,"#080a10");ctx.fillStyle=g;ctx.fillRect(0,0,w,h);ctx.save();ctx.translate(-state.camera*.12,0);ctx.fillStyle="#0c1019";for(let i=0;i<18;i++){const x=i*210-60,y=state.floorY-150-(i%3)*28;ctx.fillRect(x,y,90,150+(i%3)*28);ctx.beginPath();ctx.moveTo(x-15,y);ctx.lineTo(x+45,y-70-(i%2)*30);ctx.lineTo(x+105,y);ctx.fill();}ctx.restore();}
function furniture(room,x,floor){const px=x+room.w*room.propX;ctx.save();ctx.translate(px,floor);ctx.fillStyle="#171820";ctx.strokeStyle="#514b4c";ctx.lineWidth=3;
switch(room.kind){
case"sofa":ctx.fillRect(-75,-65,150,55);ctx.strokeRect(-75,-65,150,55);ctx.fillRect(-85,-58,18,50);ctx.fillRect(67,-58,18,50);break;
case"kitchen":ctx.fillRect(-78,-94,156,94);ctx.strokeRect(-78,-94,156,94);ctx.fillStyle="#74717a";ctx.fillRect(-65,-82,130,7);ctx.fillStyle="#292e39";ctx.fillRect(-20,-120,42,26);break;
case"table":ctx.fillRect(-78,-54,156,12);ctx.fillRect(-68,-42,10,42);ctx.fillRect(58,-42,10,42);break;
case"bath":ctx.beginPath();ctx.roundRect(-78,-55,156,50,12);ctx.fill();ctx.stroke();ctx.fillStyle="#89909a";ctx.fillRect(-64,-65,128,8);break;
case"bed":ctx.fillRect(-90,-42,180,42);ctx.strokeRect(-90,-42,180,42);ctx.fillStyle="#77717c";ctx.fillRect(-78,-58,55,18);break;
case"toy":ctx.fillRect(-30,-42,60,38);ctx.fillStyle="#716b75";ctx.fillRect(-25,-60,50,18);break;
case"desk":ctx.fillRect(-76,-78,152,12);ctx.fillRect(-64,-66,10,66);ctx.fillRect(54,-66,10,66);ctx.fillStyle="#555b67";ctx.fillRect(-22,-112,44,32);break;
case"shelf":ctx.fillRect(-56,-130,112,130);ctx.strokeRect(-56,-130,112,130);for(let y=-95;y<0;y+=36){ctx.fillStyle="#51463e";ctx.fillRect(-50,y,100,5);}break;
case"washer":ctx.fillRect(-46,-90,92,90);ctx.strokeRect(-46,-90,92,90);ctx.beginPath();ctx.arc(0,-43,25,0,Math.PI*2);ctx.stroke();break;
case"chair":ctx.fillRect(-28,-70,56,12);ctx.fillRect(-22,-58,8,58);ctx.fillRect(14,-58,8,58);ctx.fillRect(-28,-110,56,40);break;
default:ctx.fillRect(-42,-70,84,70);ctx.strokeRect(-42,-70,84,70);
}ctx.restore();}
function drawRoom(room){const x=room.x-state.camera,top=state.height*.19,floor=state.floorY;if(x+room.w<0||x>state.width)return;const colors=["#242735","#292832","#252c32","#302a2a"];ctx.fillStyle=colors[room.id%colors.length];ctx.fillRect(x,top,room.w,floor-top);ctx.fillStyle="#34313a";ctx.fillRect(x,top,room.w,12);ctx.fillStyle="#151820";ctx.fillRect(x,top+12,room.w,8);
for(let px=x+26;px<x+room.w-12;px+=54){ctx.strokeStyle="rgba(170,170,180,.055)";ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(px,top+22);ctx.lineTo(px,floor-12);ctx.stroke();}
if(room.window){const wx=x+room.w*.68;ctx.fillStyle="#111a29";ctx.fillRect(wx,top+48,92,112);ctx.strokeStyle="#596477";ctx.lineWidth=5;ctx.strokeRect(wx,top+48,92,112);ctx.strokeStyle="#4a5365";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(wx+46,top+50);ctx.lineTo(wx+46,top+158);ctx.moveTo(wx+2,top+104);ctx.lineTo(wx+90,top+104);ctx.stroke();ctx.fillStyle="rgba(111,139,177,.10)";ctx.fillRect(wx+5,top+53,82,102);}
ctx.fillStyle="#090b11";ctx.fillRect(x-2,floor-160,22,160);ctx.fillRect(x+room.w-20,floor-160,22,160);ctx.strokeStyle="#5b5149";ctx.lineWidth=5;ctx.strokeRect(x+3,floor-156,room.w-6,156);furniture(room,x,floor);
ctx.fillStyle="rgba(7,9,14,.62)";ctx.fillRect(x+18,top+18,Math.min(190,room.w-36),25);ctx.fillStyle="#b9bdc8";ctx.font="11px ui-monospace,monospace";ctx.fillText(room.name.toUpperCase(),x+29,top+35);
ctx.fillStyle="#544b45";ctx.fillRect(x,floor-7,room.w,7);ctx.fillStyle="#171820";ctx.fillRect(x,floor,room.w,12);ctx.fillStyle="#39333a";ctx.fillRect(x,floor+12,room.w,8);}
function drawPlayer(){const x=player.x-state.camera,y=player.y;ctx.save();ctx.translate(x+player.w/2,y+player.h/2);ctx.scale(player.facing,1);ctx.fillStyle="rgba(0,0,0,.45)";ctx.beginPath();ctx.ellipse(0,player.h/2+2,18,5,0,0,Math.PI*2);ctx.fill();ctx.fillStyle="#171b25";ctx.beginPath();ctx.moveTo(-12,-7);ctx.lineTo(-10,-24);ctx.lineTo(-7,-31);ctx.lineTo(8,-31);ctx.lineTo(13,-18);ctx.lineTo(12,23);ctx.lineTo(-13,23);ctx.closePath();ctx.fill();ctx.fillStyle="#a9a4a0";ctx.beginPath();ctx.arc(0,-38,11,0,Math.PI*2);ctx.fill();ctx.fillStyle="#24242b";ctx.fillRect(-10,-48,20,7);ctx.fillStyle="#090b10";ctx.fillRect(-9,22,8,9);ctx.fillRect(3,22,8,9);ctx.restore();}
function drawLighting(){const px=player.x-state.camera+player.w/2,py=player.y+player.h/2;const glow=ctx.createRadialGradient(px,py,12,px,py,Math.max(state.width*.42,260));glow.addColorStop(0,"rgba(4,5,9,.02)");glow.addColorStop(.45,"rgba(4,5,9,.22)");glow.addColorStop(1,"rgba(2,3,7,.82)");ctx.fillStyle=glow;ctx.fillRect(0,0,state.width,state.height);const v=ctx.createRadialGradient(state.width/2,state.height/2,state.height*.15,state.width/2,state.height/2,state.width*.72);v.addColorStop(0,"rgba(0,0,0,0)");v.addColorStop(1,"rgba(0,0,0,.48)");ctx.fillStyle=v;ctx.fillRect(0,0,state.width,state.height);}
function draw(){drawBackground();for(const room of state.rooms)drawRoom(room);ctx.fillStyle="#0a0c12";ctx.fillRect(-state.camera,state.height*.19-20,state.worldWidth,20);drawPlayer();drawLighting();ctx.fillStyle="#070910";ctx.fillRect(-state.camera-200,state.floorY+20,200,100);ctx.fillRect(state.worldWidth-state.camera,state.floorY+20,300,100);}
function update(dt){if(!state.running)return;const left=keys.has("ArrowLeft")||keys.has("KeyA"),right=keys.has("ArrowRight")||keys.has("KeyD");player.vx=((right?1:0)-(left?1:0))*player.speed;if(player.vx)player.facing=Math.sign(player.vx);player.x=clamp(player.x+player.vx*dt,0,state.worldWidth-player.w);player.vy+=1450*dt;player.y+=player.vy*dt;const floor=state.floorY-player.h;if(player.y>=floor){player.y=floor;player.vy=0;player.grounded=true;}else player.grounded=false;const target=clamp(player.x+player.w/2-state.width*.42,0,Math.max(0,state.worldWidth-state.width));state.camera+=(target-state.camera)*Math.min(1,dt*5);const room=currentRoom();if(room)roomReadout.textContent=(room.id+1).toString().padStart(2,"0")+" / "+state.rooms.length+" · "+room.name;}
function interact(){if(!state.running)return;const room=currentRoom();if(!room)return;if(!room.done){room.done=true;showMessage("Ты осмотрел комнату «"+room.name+"». Пока ничего необычного.");}else showMessage("В «"+room.name+"» больше нечего осматривать.");}
function frame(now){const dt=Math.min((now-state.lastTime)/1000||0,.033);state.lastTime=now;update(dt);draw();if(message.classList.contains("show")&&now>state.toastUntil)message.classList.remove("show");requestAnimationFrame(frame);}
window.addEventListener("keydown",e=>{if(["ArrowLeft","ArrowRight","ArrowUp","Space"].includes(e.code))e.preventDefault();keys.add(e.code);if(e.code==="Space"&&!e.repeat&&state.running&&player.grounded){player.vy=player.jump;player.grounded=false;}if(e.code==="KeyE"&&!e.repeat)interact();});
window.addEventListener("keyup",e=>keys.delete(e.code));window.addEventListener("blur",()=>keys.clear());
touchControls.querySelectorAll("button").forEach(b=>{const code=b.dataset.key;const down=e=>{e.preventDefault();keys.add(code);if(code==="Space"&&player.grounded){player.vy=player.jump;player.grounded=false;}if(code==="KeyE")interact();};const up=e=>{e.preventDefault();keys.delete(code);};b.addEventListener("pointerdown",down);b.addEventListener("pointerup",up);b.addEventListener("pointercancel",up);b.addEventListener("pointerleave",up);});
startButton.addEventListener("click",start);window.addEventListener("resize",resize);resize();state.rooms=makeHouse(12345);state.worldWidth=state.rooms[state.rooms.length-1].x+state.rooms[state.rooms.length-1].w;hint.style.display="none";requestAnimationFrame(t=>{state.lastTime=t;frame(t);});
})();