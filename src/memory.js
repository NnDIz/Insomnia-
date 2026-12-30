/* Память дома: запоминает посещения и повторные укрытия только в текущем забеге. */
(function(root){
 "use strict";
 function createHouseMemory(rng){return{rng,rooms:Object.create(null),lastRoom:null,active:null,cooldown:0,sequence:0};}
 function roomRecord(memory,roomId){const key=String(roomId);return memory.rooms[key]||(memory.rooms[key]={visits:0,hides:0,haunted:0});}
 function enterRoom(memory,roomId){
  if(roomId===null||roomId===undefined||memory.lastRoom===roomId)return null;
  memory.lastRoom=roomId;const record=roomRecord(memory,roomId);record.visits++;
  if(record.visits<2||record.hides<2||memory.cooldown>0||memory.active)return null;
  record.haunted++;memory.sequence++;
  const kinds=["afterimage","misplaced","breath"],kind=kinds[(roomId+record.haunted+memory.rng.int(0,2))%kinds.length];
  memory.active={roomId,kind,remaining:4.2+memory.rng.next()*2.2,intensity:.12+Math.min(.18,record.hides*.025),phase:memory.rng.next()*Math.PI*2,sequence:memory.sequence};
  memory.cooldown=25+memory.rng.next()*18;
  return memory.active;
 }
 function recordHide(memory,roomId){if(roomId===null||roomId===undefined)return 0;const record=roomRecord(memory,roomId);record.hides++;return record.hides;}
 function update(memory,dt,hidden){
  memory.cooldown=Math.max(0,memory.cooldown-Math.max(0,dt));
  if(memory.active){memory.active.remaining-=Math.max(0,dt);if(memory.active.remaining<=0)memory.active=null;}
  if(hidden&&memory.active)memory.active.remaining=Math.max(0,memory.active.remaining-dt*.5);
  if(memory.active&&memory.active.remaining<=0)memory.active=null;
  return memory.active;
 }
 function getRoomState(memory,roomId){const r=memory.rooms[String(roomId)];return r?{visits:r.visits,hides:r.hides,haunted:r.haunted}:{visits:0,hides:0,haunted:0};}

 function getBehaviorProfile(memory,rooms){
  let hide=null,visited=null;
  for(const room of rooms||[]){
   const record=memory.rooms[String(room.id)];if(!record)continue;
   if(record.hides>=2&&(!hide||record.hides>hide.hides||(record.hides===hide.hides&&record.visits>hide.visits)))hide={id:room.id,floor:room.floor,x:room.x,w:room.w,hides:record.hides,visits:record.visits};
   if(record.visits>=2&&(!visited||record.visits>visited.visits))visited={id:room.id,floor:room.floor,x:room.x,w:room.w,visits:record.visits,hides:record.hides};
  }
  return{hideRoom:hide,visitedRoom:visited};
 }
 const api={createHouseMemory,enterRoom,recordHide,update,getRoomState,getBehaviorProfile};
 if(typeof module!=="undefined")module.exports=api;else root.HouseMemory=api;
})(this);
