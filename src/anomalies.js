/* Аномалии самого дома: редкие визуальные события без урона и влияния на навигацию. */
(function(root){
 "use strict";
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 function createAnomalies(rng){return{rng,cooldown:15+rng.next()*9,active:null,lastRoom:-1};}
 function update(state,dt,sanity,hidden,playerRoom,rooms){
  if(state.active){state.active.remaining-=dt;if(state.active.remaining<=0)state.active=null;}
  if(hidden||!playerRoom||sanity>76)return{active:state.active,event:null};
  state.cooldown-=dt;
  if(state.active||state.cooldown>0)return{active:state.active,event:null};
  const nearby=(rooms||[]).filter(r=>r.floor===playerRoom.floor&&Math.abs(r.id-playerRoom.id)<=1);
  if(!nearby.length){state.cooldown=5;return{active:null,event:null};}
  let choices=nearby.filter(r=>r.id!==state.lastRoom);if(!choices.length)choices=nearby;
  const room=choices[state.rng.int(0,choices.length-1)],kind=["portrait","mirror","clock"][room.id%3];
  const severity=clamp((76-sanity)/76,0,1),duration=3.2+state.rng.next()*(1.4+severity);
  state.active={roomId:room.id,kind,remaining:duration,duration,intensity:.35+severity*.45,phase:state.rng.next()*Math.PI*2};
  state.lastRoom=room.id;state.cooldown=24+state.rng.next()*(14-severity*7);
  const messages={portrait:"На портрете кто-то открыл глаза.",mirror:"В зеркале движение запоздало.",clock:"Часы на стене пошли не в ту сторону."};
  return{active:state.active,event:messages[kind]};
 }
 const api={createAnomalies,update};
 if(typeof module!=="undefined")module.exports=api;else root.Anomalies=api;
})(this);
