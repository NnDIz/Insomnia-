/* Лестницы: обычный проход не перехватывается. Вход — только по отдельной команде. */
(function(root){
 "use strict";
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const heightAt=(s,cx)=>s.lowerY-(s.lowerY-s.upperY)*clamp((cx-s.x)/s.w,0,1);

 // Игрок может войти на пролёт, стоя у площадки и нажав ↑/↓.
 // Горизонтальное движение не требуется для самого входа.
 function findEntry(stairs,floorId,cx,intentUp,intentDown,feet,tolerance=42){
  for(const s of stairs){
   if(s.from===floorId&&intentUp&&Math.abs(feet-s.lowerY)<=16&&Math.abs(cx-s.x)<=tolerance)return {stair:s,side:"lower"};
   if(s.to===floorId&&intentDown&&Math.abs(feet-s.upperY)<=16&&Math.abs(cx-(s.x+s.w))<=tolerance)return {stair:s,side:"upper"};
  }
  return null;
 }

 // x растёт при подъёме; x уменьшается при спуске. Выход всегда фиксирует этаж.
 function walk(s,cx){
  if(cx>=s.x+s.w)return {cx:s.x+s.w+1,y:s.upperY,exit:true,floor:s.to};
  if(cx<=s.x)return {cx:s.x-1,y:s.lowerY,exit:true,floor:s.from};
  return {cx,y:heightAt(s,cx),exit:false,floor:null};
 }
 root.Stairs={heightAt,findEntry,walk};
 if(typeof module!=="undefined")module.exports=root.Stairs;
})(typeof globalThis!=="undefined"?globalThis:this);
