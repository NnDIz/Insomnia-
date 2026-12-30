/* Психологические эффекты: только обман восприятия, без скрытого урона. */
(function(root){
 "use strict";
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 function createPsychology(rng){return{rng,cooldown:7,active:null,lastKind:null};}
 function update(p,dt,sanity,hidden){
  if(p.active){p.active.remaining-=dt;if(p.active.remaining<=0)p.active=null;}
  p.cooldown-=dt;
  if(p.cooldown>0||hidden||sanity>65)return{active:p.active,event:null};
  const severity=clamp((65-sanity)/65,0,1);
  const kinds=severity>.58?["peripheral","peripheral","double","shadow"]:["peripheral","shadow"];
  let kind=kinds[p.rng.int(0,kinds.length-1)];
  if(kind===p.lastKind&&p.rng.next()<.65)kind=kinds[(kinds.indexOf(kind)+1)%kinds.length];
  const side=p.rng.next()<.5?-1:1;
  const duration=1.15+p.rng.next()*(.65+severity*.75);
  p.active={kind,side,remaining:duration,duration,intensity:.22+severity*.38};
  p.lastKind=kind;
  p.cooldown=8+p.rng.next()*(12-severity*5);
  return{active:p.active,event:kind};
 }
 const api={createPsychology,update};
 if(typeof module!=="undefined")module.exports=api;else root.Psychology=api;
})(this);
