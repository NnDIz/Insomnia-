/* Ложные звуковые следы: психологический обман без урона и изменения мира. */
(function(root){
 "use strict";
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 function createDeception(rng){return{rng,active:null,cooldown:18,lastKind:null,events:0};}
 function update(d,dt,sanity,hidden,monsterActive){
  const step=Math.max(0,dt);
  if(d.active){d.active.remaining-=step;if(d.active.remaining<=0)d.active=null;}
  d.cooldown=Math.max(0,d.cooldown-step);
  if(d.active||d.cooldown>0||hidden||monsterActive||sanity>48)return{active:d.active,event:null};
  const severity=clamp((48-sanity)/48,0,1);
  const kinds=severity>.72?["steps","steps","door","breath"]:["steps","door","breath"];
  let kind=kinds[d.rng.int(0,kinds.length-1)];
  if(kind===d.lastKind)kind=kinds[(kinds.indexOf(kind)+1)%kinds.length];
  const side=d.rng.next()<.5?-1:1;
  const duration=kind==="steps"?1.1:kind==="door"?1.7:2.2;
  d.active={kind,side,remaining:duration,intensity:.12+severity*.16,damage:0};
  d.lastKind=kind;d.events++;
  d.cooldown=20+d.rng.next()*(24-severity*8);
  return{active:d.active,event:kind};
 }
 const api={createDeception,update};
 if(typeof module!=="undefined")module.exports=api;else root.Deception=api;
})(this);
