/* Лестницы: обычный пол остаётся проходимым; вход на пролёт — осознанное действие. */
(function (root) {
  "use strict";
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const heightAt=(s,cx)=>s.lowerY-(s.lowerY-s.upperY)*clamp((cx-s.x)/s.w,0,1);

  // Вход разрешён только с нужного этажа, у конкретной площадки и с явным намерением.
  // Нижняя площадка: ↑ + движение вправо. Верхняя: ↓ + движение влево.
  function findEntry(stairs,floorId,cx,dx,intentUp,intentDown,feet,tolerance=20){
    if(!dx)return null;
    for(const s of stairs){
      if(s.from===floorId&&intentUp&&dx>0&&Math.abs(feet-s.lowerY)<=12&&Math.abs(cx-s.x)<=tolerance)return {stair:s,side:"lower"};
      if(s.to===floorId&&intentDown&&dx<0&&Math.abs(feet-s.upperY)<=12&&Math.abs(cx-(s.x+s.w))<=tolerance)return {stair:s,side:"upper"};
    }
    return null;
  }

  // Движение вдоль пролёта. Выход с любого конца возвращает точную высоту площадки.
  function walk(s,cx){
    if(cx>=s.x+s.w)return {cx:s.x+s.w+1,y:s.upperY,exit:true,floor:s.to};
    if(cx<=s.x)return {cx:s.x-1,y:s.lowerY,exit:true,floor:s.from};
    return {cx,y:heightAt(s,cx),exit:false,floor:null};
  }
  const api={heightAt,findEntry,walk};
  if(typeof module!=="undefined")module.exports=api;else root.Stairs=api;
})(this);
