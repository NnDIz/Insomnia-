/* Авторская пиксельная графика Insomnia. Рисование в малой сетке без сглаживания. */
(function(root){
"use strict";
const SCALE=4;
const P={
  ".":null,k:"#08090e",K:"#171923",q:"#282936",g:"#3d414d",G:"#626574",
  s:"#d6ad91",S:"#f0cbb0",d:"#9d6f62",h:"#49352f",H:"#765047",
  b:"#28384d",B:"#405875",c:"#607b9c",C:"#9aafbd",w:"#d3d0c4",
  W:"#f0e5c9",r:"#8f393e",R:"#c35a52",o:"#b17b4e",O:"#d2a16a",
  y:"#d8b46c",Y:"#f1d99b",p:"#3b2b40",P:"#65465c",m:"#25212a",
  M:"#765e4c",n:"#a58a70",N:"#d1b995",x:"#11151d",z:"#202a32"
};
const HERO=[
"........kkkkkkkk........",
".......kkkkkkkkkk.......",
".......kkksssskkk.......",
"......kksssssssskk......",
"......kssSssssSssk......",
"......kssssssssssk......",
".......kssddssssk........",
"........ksssskk..........",
".........kddk...........",
"......bbbbbbbbbb........",
".....bbccccccccbb.......",
".....bbccBBBBccbb.......",
"......bccccccccb........",
".......bccccccb.........",
".......qqqqqqq..........",
"......qqqqqqqqq.........",
"......qqq..qqqq.........",
"......qqq..qqqq.........",
"......qqq..qqqq.........",
".....kkk...kkk..........",
"....kkkk...kkkk.........",
"....kkkk...kkkk.........",
"....kkkk...kkkk.........",
"....kkkk...kkkk.........",
"....kkk.....kkk........."
];
const HERO2=[
"........kkkkkkkk........",
".......kkkkkkkkkk.......",
".......kkksssskkk.......",
"......kksssssssskk......",
"......kssSssssSssk......",
"......kssssssssssk......",
".......kssddssssk........",
"........ksssskk..........",
".........kddk...........",
"......bbbbbbbbbb........",
".....bbccccccccbb.......",
".....bbccBBBBccbb.......",
"......bccccccccb........",
".......bccccccb.........",
".......qqqqqqq..........",
"......qqqqqqqqq.........",
".....qqqq..qqqq.........",
"....qqq......qqq........",
"...qqq........qqq.......",
"..kkk..........kkk......",
".kkkk..........kkkk.....",
"kkkk............kkkk....",
"........................."
];
const WATCHER=[
"........kkkkkkkk........",
".....kkkkkkkkkkkkkk.....",
"....kkkkkkkkkkkkkkkk....",
"...kkkkkkkkkkkkkkkkkk...",
"..kkkkkWWkkkkkkWWkkkkk..",
"..kkkkkWWkkkkkkWWkkkkk..",
"..kkkkkkkkkkkkkkkkkkkk..",
"...kkkkkkkrrkkkkkkkkk...",
"....kkkkkkkkkkkkkkkk....",
".....kkkkkkkkkkkkkk.....",
"......kkkkkkkkkkkk......",
".......kkkkkkkkkk.......",
"......kkkkkkkkkkkk......",
".....kkkkkkkkkkkkkk.....",
"....kkkkkkkkkkkkkkkk....",
"...kkkkkkkkkkkkkkkkkk...",
"..kkkkkkk......kkkkkkk..",
".kkkkkk..........kkkkkk.",
"kkkkkk............kkkkkk",
"kkkk................kkkk",
"kkk..................kkk",
"kk....................kk"
];
const CRAWLER=[
"..............................",
"........kkkkkkkk..............",
".....kkkkkkkkkkkkkk............",
"...kkkkkkkkkkkkkkkkkk..........",
"..kkkkkggkkkkkkkkkkkkk.........",
".kkkkkkkkkkkkkkkkkkkkkk........",
"kkkkkkkkkkkkkkkkkkkkkkkkk......",
"kkk..kkk..kkk..kkk..kkk.kk......",
"kk...kk...kk...kk...kk...kk.....",
".kk..kk....kk..kk....kk..kk.....",
"..kkkk......kkkk......kkkk......",
"...kk........kk........kk.......",
"..kk..........kk........kk......"
];
const MIMIC=[
".........ooooooooooo.........",
".......ooooooooooooooo.......",
"......oooMMMMMMMMMooooo......",
".....ooMMMMMMMMMMMMMooo......",
"....ooMMMkkMMMMMkkMMMooo.....",
"...ooMMMMMkkMMMMMkkMMMMoo....",
"...ooMMMMMMMMMMMMMMMMMMoo....",
"...ooMMMMrrMMMMMrrMMMMMoo....",
"...ooMMMMrrMMMMMrrMMMMMoo....",
"...ooMMMMMMMMMMMMMMMMMMoo....",
"....ooMMMMMMMMMMMMMMMMoo.....",
".....oooMMMMMMMMMMMMooo......",
"......oooOOOOOOOOOOO..........",
"......kkk..........kkk.........",
".....kkkk..........kkkk........",
"....kkkk............kkkk......."
];
const STALKER=[
"...........kkkkkkkkkk...........",
".........kkkkkkkkkkkkkk.........",
"........kkkkkkkkkkkkkkkk........",
".......kkkkkkkkkkkkkkkkkk.......",
"......kkkkkkWWkkkkWWkkkkkk......",
"......kkkkkkWWkkkkWWkkkkkk......",
"......kkkkkkkkkkkkkkkkkkkk......",
".......kkkkkkkkrrrrkkkkkk........",
"........kkkkkkkkkkkkkkkk..........",
"........kkkkkkkkkkkkkkkk..........",
".......kkkkkkkkkkkkkkkkkk.........",
"......kkkkkkk......kkkkkkk........",
".....kkkkkk..........kkkkkk.......",
"....kkkkkk............kkkkkk......",
"...kkkkkk..............kkkkkk.....",
"...kkkkk................kkkkk.....",
"....kkkk................kkkk......",
".....kkk................kkk........",
"....kkkk................kkkk.......",
"...kkkk..................kkkk......",
"..kkkk....................kkkk.....",
".kkkk......................kkkk....",
"kkkk........................kkkk..."
];
const WALL={
 portrait:[
"................................",
"..nnnnnnnnnnnnnnnnnnnnnnnnnn....",
"..nMMMMMMMMMMMMMMMMMMMMMMMMn....",
"..nMbbbbbbbbbbbbbbbbbbbbbbMn....",
"..nMbBbbbbbbbbbbbbbbbbbbB bMn...",
"..nMbbbbbkkkkkkkkkkbbbbbbbbMn....",
"..nMbbbkkkksssskkkkkbbbbbbbMn....",
"..nMbbkkksssssssskkkbbbbbbbMn....",
"..nMbbkkssssSssssskkbbbbbbbMn....",
"..nMbbkksssssssssskkbbbbbbbMn....",
"..nMbbbkkksssssskkkbbbbbbbMn....",
"..nMbbbbkkkkkkkkkkbbbbbbbbbMn....",
"..nMbbbbbqqqqqqqqbbbbbbbbbbMn....",
"..nMbbbbqqqqqqqqqqbbbbbbbbbMn....",
"..nMbbbbqqqqqqqqqqbbbbbbbbbMn....",
"..nMbbbbbbqqqqqqbbbbbbbbbbbMn....",
"..nMbbbbbbbqqqqbbbbbbbbbbbbMn....",
"..nMbbbbbbbbqqbbbbbbbbbbbbbMn....",
"..nMbbbbbbbbbbbbbbbbbbbbbbbMn....",
"..nMMMMMMMMMMMMMMMMMMMMMMMMMn....",
"..nnnnnnnnnnnnnnnnnnnnnnnnnnn...."
],
 mirror:[
"...............................",
"..nnnnnnnnnnnnnnnnnnnnnnnnnnn..",
"..nMMMMMMMMMMMMMMMMMMMMMMMMMn..",
"..nMbbbbbbbbbbbbbbbbbbbbbbbMn..",
"..nMbCbbbbbbbbbbbbbbbbbbbbbMn..",
"..nMbbCCbbbbbbbbbbbbbbbbbbbMn..",
"..nMbbbCCCbbbbbbbbbbbbbbbbbMn..",
"..nMbbbbCCCCbbbbbbbbbbbbbbbMn..",
"..nMbbbbbbCCCbbbbbbbbbbbbbbMn..",
"..nMbbbbbbbCCbbbbbbbbbbbbbbMn..",
"..nMbbbbbbbbCbbbbbbbbbbbbbbMn..",
"..nMbbbbbbbbbbbbbbbbbbbbbbbMn..",
"..nMbbbbbbbbbbbbbbbbbbbbbbbMn..",
"..nMbbbbbbbbbbbbbbbbbbbbbbbMn..",
"..nMbbbbbbbbbbbbbbbbbbbbbbbMn..",
"..nMbbbbbbbbbbbbbbbbbbbbbbbMn..",
"..nMMMMMMMMMMMMMMMMMMMMMMMMMn..",
"..nnnnnnnnnnnnnnnnnnnnnnnnnnn.."
],
 clock:[
".............nnnn.............",
"..........nnnMMMMnnn..........",
".........nMMMMMMMMMMn.........",
"........nMMMbbbbbbMMMn........",
".......nMMbbbbbbbbbbMMn.......",
"......nMMbbbWWWWWWbbbMMn......",
"......nMMbbWWWWWWWWbbMMn......",
"......nMMbbWWWWWWWWbbMMn......",
"......nMMbbWWWWWWWWbbMMn......",
"......nMMbbbWWWWWWbbbMMn......",
".......nMMbbbbbbbbbbMMn.......",
"........nMMMbbbbbbMMMn........",
".........nMMMMMMMMMMn.........",
"..........nnnMMMMnnn..........",
".............MMMM............."
]
};
const cache=new Map();
function canvas(key,w,h,paint){if(cache.has(key))return cache.get(key);const c=document.createElement("canvas");c.width=w;c.height=h;const g=c.getContext("2d");g.imageSmoothingEnabled=false;paint(g);cache.set(key,c);return c;}
function rows(key,data){return canvas(key,data[0].length,data.length,g=>{data.forEach((row,y)=>{for(let x=0;x<row.length;x++){const col=P[row[x]];if(col){g.fillStyle=col;g.fillRect(x,y,1,1);}}});});}
function blit(ctx,img,x,y,flip=false,scale=SCALE){ctx.save();ctx.imageSmoothingEnabled=false;ctx.translate(Math.round(x),Math.round(y));if(flip)ctx.scale(-1,1);ctx.drawImage(img,-Math.round(img.width*scale/2),-img.height*scale,img.width*scale,img.height*scale);ctx.restore();}
function furnitureArt(kind){
 const dims={bed:[48,25],sofa:[44,23],table:[44,19],desk:[44,25],kitchen:[46,29],shelf:[30,40],washer:[28,28],chair:[18,30]};
 const [w,h]=dims[kind]||dims.chair;
 return canvas("furniture-"+kind,w,h+4,g=>{
  const px=(x,y,c)=>{g.fillStyle=c;g.fillRect(x,y,1,1);};
  const rect=(x,y,ww,hh,c)=>{g.fillStyle=c;g.fillRect(x,y,ww,hh);};
  rect(2,h+2,w-4,2,"#08090e");
  if(kind==="bed"){
   rect(2,7,44,13,"#382720");rect(3,5,42,12,"#765047");rect(4,4,40,9,"#49352f");
   rect(5,5,12,7,"#d1b995");rect(6,5,10,2,"#f0e5c9");rect(18,6,24,7,"#3b2b40");
   rect(18,6,22,2,"#765e4c");rect(19,9,20,1,"#a58a70");
   rect(2,3,3,17,"#b17b4e");rect(43,3,3,17,"#b17b4e");
   rect(1,1,5,5,"#765e4c");rect(42,1,5,5,"#765e4c");
   for(let x=8;x<43;x+=5)px(x,17,"#a58a70");
   rect(4,20,3,4,"#28212a");rect(41,20,3,4,"#28212a");
  }else if(kind==="sofa"){
   rect(2,5,40,15,"#3b2b40");rect(3,2,38,12,"#65465c");rect(5,3,15,9,"#765e4c");rect(22,3,16,9,"#765e4c");
   rect(0,8,5,11,"#765e4c");rect(39,8,5,11,"#765e4c");rect(4,14,36,5,"#49352f");
   rect(5,3,14,1,"#d1b995");rect(23,3,14,1,"#d1b995");
   rect(5,20,4,3,"#28212a");rect(35,20,4,3,"#28212a");
   px(20,8,"#a58a70");px(21,8,"#a58a70");
  }else if(kind==="table"||kind==="desk"){
   rect(1,7,w-2,4,"#49352f");rect(2,6,w-4,2,"#b17b4e");rect(3,5,w-6,1,"#d2a16a");
   rect(4,11,4,h-11,"#382720");rect(w-8,11,4,h-11,"#382720");
   rect(7,12,2,h-13,"#765047");rect(w-7,12,2,h-13,"#765047");
   rect(10,9,12,1,"#d1b995");rect(11,10,10,2,"#a58a70");
   if(kind==="desk"){rect(27,1,13,6,"#765047");rect(29,2,9,3,"#b17b4e");rect(31,0,4,2,"#d1b995");rect(4,13,10,5,"#28212a");}
   else{rect(17,2,8,3,"#765e4c");rect(19,1,4,1,"#f0e5c9");}
  }else if(kind==="kitchen"){
   rect(1,5,w-2,h-7,"#765047");rect(1,3,w-2,3,"#d1b995");rect(2,7,13,h-11,"#49352f");rect(16,7,13,h-11,"#49352f");rect(30,7,14,h-11,"#49352f");
   rect(4,9,9,1,"#b17b4e");rect(18,9,9,1,"#b17b4e");rect(32,9,10,1,"#b17b4e");
   rect(5,13,7,1,"#28212a");rect(19,13,7,1,"#28212a");rect(33,13,8,1,"#28212a");
   rect(4,18,9,6,"#382720");rect(18,18,9,6,"#382720");rect(32,18,10,6,"#382720");
   rect(4,2,10,1,"#f0e5c9");rect(18,2,10,1,"#f0e5c9");rect(32,2,10,1,"#f0e5c9");
  }else if(kind==="shelf"){
   rect(2,0,w-4,h,"#382720");rect(4,1,w-8,h-2,"#765047");
   for(let y=9;y<h-2;y+=10){rect(3,y,w-6,2,"#b17b4e");rect(4,y+2,w-8,1,"#28212a");}
   rect(6,3,5,5,"#8f393e");rect(12,2,4,6,"#d1b995");rect(19,4,6,4,"#405875");
   rect(7,13,4,6,"#607b9c");rect(15,13,7,5,"#d2a16a");rect(23,12,3,6,"#8f393e");
   rect(5,24,6,6,"#b17b4e");rect(14,24,5,6,"#405875");rect(22,23,4,7,"#d1b995");
   rect(4,h-2,w-8,2,"#28212a");
  }else if(kind==="washer"){
   rect(2,1,w-4,h-2,"#d3d0c4");rect(3,2,w-6,2,"#f0e5c9");rect(4,5,w-8,2,"#626574");
   rect(5,10,w-10,h-14,"#626574");rect(7,12,w-14,h-18,"#202a32");
   rect(9,14,w-18,h-22,"#405875");rect(10,15,4,3,"#9aafbd");rect(17,7,2,1,"#8f393e");
   rect(4,h-4,w-8,2,"#626574");
  }else{
   rect(3,0,w-6,15,"#765047");rect(4,2,w-8,11,"#49352f");rect(2,13,w-4,4,"#b17b4e");
   rect(3,17,3,h-17,"#382720");rect(w-6,17,3,h-17,"#382720");rect(4,18,w-8,2,"#765047");
   rect(5,3,w-10,1,"#d1b995");rect(5,10,w-10,1,"#d1b995");
  }
  // Fine edge wear and wood grain, deliberately irregular rather than flat blocks.
  for(let x=3;x<w-3;x+=7){px(x,h-3,"#a58a70");if(x%2)px(x,Math.max(1,h-8),"#28212a");}
 });
}
const api={
 hero(ctx,x,y,face,step){blit(ctx,rows("hero-"+step,step?HERO2:HERO),x,y,face<0,2.5);},
 watcher(ctx,x,y){blit(ctx,rows("watcher",WATCHER),x,y+Math.sin((root.performance?root.performance.now():0)*.0017)*2);ctx.save();ctx.globalAlpha=.72;ctx.fillStyle="#f1d99b";ctx.fillRect(Math.round(x-15),Math.round(y-77),4,3);ctx.fillRect(Math.round(x+10),Math.round(y-77),4,3);ctx.restore();},
 crawler(ctx,x,y,face,step){const img=rows("crawler",CRAWLER);blit(ctx,img,x,y+(step%2?2:0),face<0,3.7);},
 stalker(ctx,x,y,phase=0){blit(ctx,rows("stalker",STALKER),x+Math.sin(phase*1.7)*3,y+Math.sin(phase*2.2)*1.5, false,3.8);},
 mimic(ctx,x,y){blit(ctx,rows("mimic",MIMIC),x,y+Math.sin((root.performance?root.performance.now():0)*.002)*1.5,false,3.8);},
 wall(ctx,x,y,w,h,variant=0){
  const tile=canvas("wallpaper-"+(variant%4),48,48,g=>{
   const rect=(a,b,ww,hh,col)=>{g.fillStyle=col;g.fillRect(a,b,ww,hh);};
   const base=["#292630","#30292e","#282d32","#33292b"][variant%4];
   rect(0,0,48,48,base);
   for(let xx=0;xx<48;xx+=12){rect(xx,0,1,48,"rgba(7,8,13,.22)");rect(xx+1,0,1,48,"rgba(184,158,127,.035)");}
   for(let yy=5;yy<48;yy+=12){rect(0,yy,48,1,"rgba(5,7,12,.18)");}
   for(let xx=5;xx<48;xx+=12){
    const cy=5+((xx/12|0)%2)*6;
    rect(xx,cy,2,1,"rgba(180,151,117,.13)");rect(xx-1,cy+1,4,1,"rgba(180,151,117,.10)");
    rect(xx,cy+2,2,2,"rgba(8,10,16,.20)");rect(xx+1,cy+4,1,1,"rgba(180,151,117,.08)");
   }
   rect(3,29,6,1,"rgba(5,7,12,.25)");rect(4,30,4,2,"rgba(5,7,12,.18)");
   rect(34,12,2,7,"rgba(8,9,14,.20)");rect(35,19,4,1,"rgba(8,9,14,.16)");
   rect(19,38,1,4,"rgba(190,164,132,.12)");rect(20,41,4,1,"rgba(190,164,132,.08)");
  });
  ctx.save();ctx.globalAlpha=.92;ctx.fillStyle=ctx.createPattern(tile,"repeat");ctx.fillRect(x,y,w,h);ctx.restore();
 },
 furniture(ctx,kind,x,y){const img=furnitureArt(kind);blit(ctx,img,x,y,false,4);},
 door(ctx,x,y,open){
  const img=canvas("door-"+open,24,32,g=>{
   const rect=(a,b,w,h,c)=>{g.fillStyle=c;g.fillRect(a,b,w,h);};
   rect(1,0,22,32,"#08090e");rect(3,1,18,30,"#382720");rect(4,2,16,28,"#765047");
   rect(6,3,1,26,"#b17b4e");rect(17,3,1,26,"#49352f");
   rect(7,4,10,9,"#49352f");rect(8,5,8,7,"#765047");rect(7,15,10,12,"#49352f");rect(8,16,8,10,"#765047");
   rect(9,6,6,1,"#b17b4e");rect(9,17,6,1,"#b17b4e");
   rect(19,15,2,3,"#f1d99b");rect(2,29,20,2,"#11151d");
   for(let yy=4;yy<28;yy+=6)rect(5,yy,1,2,"#d2a16a");
   if(open){rect(4,2,4,28,"#202a32");rect(5,3,2,26,"#405875");}
  });
  ctx.save();ctx.imageSmoothingEnabled=false;
  if(open){ctx.translate(x+12,y);ctx.transform(1,0,-.32,1,0,0);ctx.drawImage(img,0,0,8,116);}
  else ctx.drawImage(img,x-43,y,86,116);
  ctx.restore();
 },
 ceilingLamp(ctx,x,y,lit){
  const img=canvas("ceiling-lamp-"+lit,24,24,g=>{
   const rect=(a,b,w,h,c)=>{g.fillStyle=c;g.fillRect(a,b,w,h);};
   rect(11,0,2,9,"#171923");rect(8,8,8,2,"#49352f");rect(5,10,14,2,"#765047");
   rect(6,12,12,2,"#b17b4e");rect(8,14,8,4,"#d1b995");rect(9,18,6,2,lit?"#f1d99b":"#282936");
   rect(10,20,4,2,lit?"#d8b46c":"#171923");rect(7,11,2,3,"#d2a16a");rect(15,11,2,3,"#d2a16a");
  });
  ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(img,Math.round(x-16),Math.round(y-2),32,32);ctx.restore();
 },
 wallProp(ctx,kind,x,y){
  const key=kind==="portrait"?"portrait":kind==="mirror"?"mirror":"clock";
  const img=rows("wall-"+key,WALL[key]);ctx.save();ctx.imageSmoothingEnabled=false;
  const scale=1.5;ctx.drawImage(img,Math.round(x),Math.round(y),img.width*scale,img.height*scale);ctx.restore();
 },
 object(ctx,kind,x,y,used=false){
  const palettes={switch:["#282936","#d1b995","#d8b46c"],drawer:["#382720","#765047","#d2a16a"],note:["#d3d0c4","#9d6f62","#f0e5c9"],pantry:["#49352f","#b17b4e","#d1b995"]};
  const p=palettes[kind]||palettes.note;
  const w=kind==="switch"?18:kind==="drawer"?30:kind==="pantry"?24:20,h=kind==="switch"?32:kind==="drawer"?38:30;
  const img=canvas("obj-"+kind+"-"+used,w,h,g=>{
   g.fillStyle="#08090e";g.fillRect(1,h-3,w-2,3);
   g.fillStyle=p[0];g.fillRect(2,2,w-4,h-5);
   g.fillStyle=p[1];g.fillRect(4,4,w-8,h-10);
   g.fillStyle=p[2];
   if(kind==="switch"){g.fillRect(6,7,w-12,2);g.fillRect(w/2-2,12,4,9);g.fillRect(w/2-1,12,2,4);}
   else if(kind==="drawer"){g.fillRect(5,8,w-10,2);g.fillRect(5,19,w-10,2);g.fillRect(w/2-2,13,4,3);g.fillRect(w/2-2,24,4,3);if(used){g.fillStyle="#11151d";g.fillRect(5,28,w-10,4);}}
   else if(kind==="note"){g.fillRect(5,6,w-10,1);g.fillRect(5,11,w-10,1);g.fillRect(5,16,w-10,1);g.fillRect(5,21,w-10,1);}
   else{g.fillRect(4,8,w-8,2);g.fillRect(5,12,3,11);g.fillRect(w-8,12,3,11);}
   if(used){g.fillStyle="#f1d99b";g.fillRect(w-5,2,2,2);}
  });
  ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(img,Math.round(x-w*.75),Math.round(y-h*1.5),w*1.5,h*1.5);ctx.restore();
 }
};
root.Sprites=api;
})(this);
