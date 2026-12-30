/* HD Pixel Art: ручные спрайты на единой 1px сетке, увеличиваем без сглаживания. */
(function(root){
"use strict";
const PX=4;
const C={k:"#080a10",K:"#171923",h:"#49352f",H:"#765047",s:"#d9b49a",d:"#a97968",c:"#526b91",b:"#344968",p:"#292d3b",P:"#45475a",w:"#c5c6cf",g:"#7e8291",e:"#f3e5bf",r:"#b84b48",R:"#71353c",W:"#946344",M:"#67432f",D:"#382720",F:"#78515d",G:"#4b3544",y:"#d8b46c",B:"#222a3b"};
const HERO=[
"......hhhh......",
".....hhhhhh.....",
".....hhsssh.....",
".....hsssssh....",
".....dssskss....",
"......dssss.....",
".......dd.......",
"....bbccccbb....",
"...bbccccccbb...",
"...bbccPcccb....",
"...bbccccccbb...",
"....bcccccc.....",
".....pppp.......",
".....pppp.......",
"....pp..pp......",
"....pp..pp......",
"....pp..pp......",
"....pp..pp......",
"...kk...kk......",
"..kkk...kkk....."
];
const HERO_RUN=[
"......hhhh......",
".....hhhhhh.....",
".....hhsssh.....",
".....hsssssh....",
".....dssskss....",
"......dssss.....",
".......dd.......",
"....bbccccbb....",
"...bbccccccbb...",
"...bbccPcccb....",
"...bbccccccbb...",
"....bcccccc.....",
".....pppp.......",
"....pppppp......",
"...pp....pp.....",
"..pp......pp....",
".pp........pp...",
"kk..........kk..",
"kkk........kkk..",
"................"
];
const WATCHER=[
".......kkkk.......",
".....kkkkkkkk.....",
"....kkkkkkkkkk....",
"...kkkekkkkekk....",
"...kkkkkkkkkkkk...",
"....kkkkkkkkkk....",
".....kkkkkkkk.....",
"......kkkkkk......",
".....kkkkkkkk.....",
"....kkkkkkkkkk....",
"...kk.kkkkkk.kk...",
"..kk..kkkkkk..kk..",
"..k...kkkkkk...k..",
"......kkkkkk......",
".....kk....kk.....",
"....kk......kk....",
"...kk........kk...",
"..kk..........kk..",
".kk............kk.",
"kk..............kk"
];
const CRAWLER=[
".......................",
"......kkkkkk...........",
"...kkkkkkkkkkkk........",
"..kkkkgkkkkkkkkkkk.....",
".kkkkkkkkkkkkkkkkkkk...",
"kkkkkkkkkkkkkkkkkkkkk..",
"kk..kk...kk...kk..wwk..",
"k...k.....k...k........",
"k..kk.....kk..kk.......",
"kk..kk....kk..kk.......",
".kk..kk..kk....kk......",
"..kk..kkkk......kk....."
];
const MIMIC=[
"................",
"....WWWWWW......",
"...WMMMMMMW.....",
"..WMMMMMMMMW....",
"..WMMKMMKMMW....",
"..WMMMMMMMMW....",
"..WMMMRRMMMW....",
"..WMMMMMMMMW....",
"..WMMWWWWMMW....",
"..WMMMMMMMMW....",
"...WWWWWWWW.....",
"...D......D.....",
"...D......D....."
];
const STALKER=[
"........kkkk........",
"......kkkkkkkk......",
".....kkkkkkkkkk.....",
"....kkkekkkkekk.....",
"...kkkkkkkkkkkkk....",
"...kkkkkkkkkkkkk....",
"....kkkkkkkkkkk.....",
".....kkkkkkkkk......",
".....kkkkkkkkk......",
"....kkkkkkkkkkk.....",
"...kkkkkkkkkkkkk....",
"..kkk..kkkkk..kkk...",
".kk....kkkkk....kk...",
"kk.....kkkkk.....kk..",
".......kkkkk.........",
"......kk...kk........",
".....kk.....kk.......",
"....kk.......kk......",
"...kk.........kk.....",
"..kk...........kk....",
".kk.............kk...",
"kk...............kk.."
];
const CRAWLER_STEP=[
".......................",
"......kkkkkk...........",
"...kkkkkkkkkkkk........",
"..kkkkgkkkkkkkkkkk.....",
".kkkkkkkkkkkkkkkkkkk...",
"kkkkkkkkkkkkkkkkkkkkk..",
"kk..kk...kk...kk..wwk..",
"k...k.....k...k........",
"k..kk.....kk..kk.......",
"kk..kk....kk..kk.......",
".kk..kk..kk....kk......",
"..kk..kkkk......kk....."
];
const FURNITURE={
bed:[50,20,"D0,0,3,20 D47,8,3,12 M3,11,44,4 w3,8,44,3 e5,5,11,3 F17,7,30,4 G17,11,30,2"],
sofa:[44,20,"G3,0,38,9 F4,1,17,7 F23,1,17,7 G0,5,5,11 G39,5,5,11 F5,9,34,4 G5,13,34,3 D2,16,3,4 D39,16,3,4"],
table:[44,17,"W0,0,44,2 M1,2,42,2 D3,4,3,13 D38,4,3,13 e19,-3,3,3 g18,-1,5,1"],
desk:[44,23,"W0,0,44,2 M1,2,42,2 M27,4,14,19 D29,6,10,4 D29,12,10,4 e33,8,2,1 D3,4,3,19 b8,-7,12,7 g13,-1,3,1"],
kitchen:[44,28,"w0,0,44,2 g0,2,44,1 M0,3,44,25 W2,6,12,20 W16,6,12,20 W30,6,12,20 e11,13,1,3 e18,13,1,3 e39,13,1,3 g6,-3,8,3"],
shelf:[28,37,"D0,0,28,37 M2,2,24,33 D2,11,24,2 D2,22,24,2 r4,4,3,7 c8,3,3,8 g12,5,2,6 e18,7,6,4 b5,15,4,7 F10,14,3,8 W16,17,8,5 w6,27,7,6 c18,25,3,8"],
washer:[26,26,"w0,0,26,26 g0,5,26,1 k3,2,8,2 r20,2,2,2 g7,8,12,14 g5,10,16,10 b8,10,10,10 c9,11,4,4"],
chair:[14,29,"W1,0,3,15 M4,2,8,3 M4,8,8,2 W1,15,13,3 D1,18,3,11 D11,18,3,11"]
};
const cache=new Map();
function make(key,w,h,paint){if(cache.has(key))return cache.get(key);const c=document.createElement("canvas");c.width=w;c.height=h;const g=c.getContext("2d");g.imageSmoothingEnabled=false;paint(g);cache.set(key,c);return c;}
function fromRows(key,rows){return make(key,rows[0].length,rows.length,g=>rows.forEach((row,y)=>[...row].forEach((ch,x)=>{if(C[ch]){g.fillStyle=C[ch];g.fillRect(x,y,1,1);}})));}
function put(ctx,img,x,y,flip){ctx.save();ctx.imageSmoothingEnabled=false;ctx.translate(Math.round(x),Math.round(y));if(flip)ctx.scale(-1,1);ctx.drawImage(img,-Math.round(img.width*PX/2),-img.height*PX,img.width*PX,img.height*PX);ctx.restore();}
const api={
 hero(ctx,x,y,face,step){put(ctx,fromRows("hero-"+step,step?HERO_RUN:HERO),x,y,face<0);},
 watcher(ctx,x,y){put(ctx,fromRows("watcher",WATCHER),x,y);},
 crawler(ctx,x,y,face,step){put(ctx,fromRows("crawler-"+(step%2),step%2?CRAWLER_STEP:CRAWLER),x,y,face<0);},
 stalker(ctx,x,y,phase=0){const img=fromRows("stalker",STALKER);put(ctx,img,x+Math.sin(phase*1.7)*2,y);},
 mimic(ctx,x,y){put(ctx,fromRows("mimic",MIMIC),x,y);},
 furniture(ctx,kind,x,y){
  const [w,h,rects]=FURNITURE[kind]||FURNITURE.chair;
  const img=make("f-"+kind,w,h+12,g=>{
   // Soft contact shadow and the original hand-built pixel silhouette.
   g.fillStyle="rgba(0,0,0,.42)";g.fillRect(2,h+7,w-4,3);
   rects.split(" ").forEach(part=>{const [a,b,c,d]=part.slice(1).split(",").map(Number);g.fillStyle=C[part[0]];g.fillRect(a,b+8,c,d);});
   g.fillStyle="rgba(8,10,16,.22)";
   if(kind==="bed"||kind==="sofa"){g.fillRect(4,17,w-8,1);g.fillRect(4,20,w-8,1);}
   if(kind==="shelf"){g.fillRect(3,19,w-6,1);g.fillRect(3,30,w-6,1);}
   if(kind==="desk"||kind==="table"){g.fillRect(3,10,w-6,1);}
   // Material-specific edge wear, stitching, grain and small household clutter.
   if(["bed","sofa"].includes(kind)){
    g.fillStyle="rgba(231,213,185,.22)";g.fillRect(7,10,w-14,1);g.fillRect(9,13,1,3);
    g.fillStyle="rgba(10,9,13,.42)";g.fillRect(8,18,w-16,1);
    g.fillStyle="#a58a78";g.fillRect(w-13,11,2,2);
   }
   if(["table","desk"].includes(kind)){
    g.fillStyle="rgba(225,183,128,.25)";g.fillRect(5,9,w-10,1);g.fillRect(8,12,Math.max(4,w-20),1);
    g.fillStyle="#29252a";g.fillRect(5,14,2,2);g.fillStyle="#c1a477";g.fillRect(w-9,11,2,1);
   }
   if(kind==="kitchen"){
    g.fillStyle="#272a30";g.fillRect(4,17,10,1);g.fillRect(18,17,10,1);g.fillRect(32,17,8,1);
    g.fillStyle="#b6b0a1";g.fillRect(4,5,8,1);g.fillRect(19,5,8,1);
    g.fillStyle="#11151d";g.fillRect(5,20,8,5);g.fillRect(19,20,8,5);g.fillRect(33,20,8,5);
   }
   if(kind==="shelf"){
    g.fillStyle="#a78b6b";g.fillRect(3,18,w-6,1);g.fillRect(3,29,w-6,1);
    g.fillStyle="#9b7770";g.fillRect(5,5,3,5);g.fillStyle="#64778b";g.fillRect(12,4,4,7);
    g.fillStyle="#c0ad85";g.fillRect(20,6,4,4);
   }
   if(kind==="washer"){
    g.fillStyle="#a9a9aa";g.fillRect(6,9,14,1);g.fillStyle="#18202c";g.fillRect(7,12,12,12);
    g.fillStyle="#52677a";g.fillRect(9,14,8,8);g.fillStyle="rgba(205,220,225,.35)";g.fillRect(10,15,2,2);
   }
   if(kind==="chair"){
    g.fillStyle="rgba(225,190,145,.24)";g.fillRect(4,17,7,1);g.fillStyle="#30251f";g.fillRect(3,26,2,3);
   }
  });put(ctx,img,x,y);
 }
};
root.Sprites=api;
})(this);
