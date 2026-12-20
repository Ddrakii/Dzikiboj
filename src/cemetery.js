'use strict';
// Static masonry is painted once, independently of the combat effects.
const graveInk='#1d1b29',braziers=[[-56,-171],[56,-171],[-56,189],[56,189]];
let cemeteryFloor;
function graveSkull(x,y,k){
 at(x,y,k);
 poly([-10,-2,-8,-8,0,-11,8,-8,10,-2,9,4,5,5,5,10,-5,10,-5,5,-9,4],'#d2ceb1',graveInk,2);
 for(const side of [-1,1]){
   oval(side*4,-1,3.2,3.5,graveInk);line([side*2,7,side*2,9],graveInk,1.3)
 }
 poly([0,2,-1.7,5,1.7,5],graveInk);end()
}
function grave(x,y,kind,lean,k){
 at(x,y,k);
 oval(3,10,30,13,'#10121f77');
 poly([-22,1,-17,-7,14,-9,24,1,18,14,4,17,-20,13],'#302b38','#21202c',2);
 at(0,0,1,lean);
 const face=kind===1?'#93929b':'#83838e';
 if(kind===1){
   poly([-7,6,-6,-18,-17,-18,-19,-29,-7,-29,-7,-40,6,-40,6,-29,18,-29,17,-18,6,-18,8,7],face,graveInk,3.5);
   line([-15,-22,-16,-26,-4,-26,-4,-37,3,-37],'#cbc9c5',2);
   line([-6,-9,-1,-12,1,-8,5,-10],graveInk,1.5);
   dot(0,-24,5,'#605972','#413d50',1.8);
 }else{
   const slab=kind===0?[-18,6,-17,-24,-13,-33,-6,-38,5,-38,14,-33,17,-26,14,-21,18,-19,18,6]:
      [-17,6,-17,-27,-9,-27,0,-39,8,-32,7,-28,17,-27,17,6];
   poly(slab,'#4e4e63',graveInk,3.6);
   at(-2,-1,.89);poly(slab,face);end();
   if(kind===0){
     line([-14,-14,-14,-24,-10,-31,-4,-34,5,-34],'#bdbbb9',2.4);
     line([-1,-25,-1,-10,-1,-21,-8,-21,6,-21],'#403e50',3);
     line([-8,-5,6,-5],'#535465',2.5);
     line([11,-34,7,-28,10,-25,7,-19],graveInk,1.6)
   }else{
     line([-14,-11,-14,-23,-7,-23,0,-32],'#b6b8bf',2);
     graveSkull(0,-15,.83);
     line([13,-11,9,-7,11,-4,7,1],graveInk,1.7)
   }
 }
 box(-21,2,42,10,2,'#57586c',graveInk,2.7);
 line([-18,4,0,4],'#919099',2);
 poly([-19,4,-21,-4,-14,-6,-11,-3,-5,-4,-3,2,-9,1,-11,8,-14,2],'#526943','#333c38',1.5);
 end();
 tuft(17,12,1.05,'#768454');tuft(-23,9,.85,'#40503d');
 if(kind===2){at(21,8,.95,-.35);graveSkull(0,0,.78);end()}
 end()
}
function urn(x,y){
 at(x,y);oval(2,11,30,13,'#19172577');
 poly([-24,1,-14,-8,15,-8,24,2,20,13,12,17,-13,17,-23,11],'#686975',graveInk,3);
 box(-13,-18,26,28,4,'#423e55',graveInk,3);
 line([-8,6,-8,-9],'#888498',3);
 poly([-23,-21,-12,-6,12,-6,23,-21],'#63516a',graveInk,3);
 line([-14,-11,14,-11],'#bc9456',3);
 oval(0,-21,23,7,'#292632',graveInk,3);
 poly([-6,-8,0,-14,6,-8,0,1],'#e7b553',graveInk,2);
 end()
}
function burialPlot(x,y,kind,lean,k,detail){
 at(x,y,k,lean*.27);
 // Each plot extends from its headstone towards the foot of the grave.
 box(-21,0,42,55,7,'#17192570');
 if(detail===1||detail===3){
   box(-18,1,36,49,4,'#484854',graveInk,2.4);
   box(-17,0,34,45,4,'#71717b','#373945',1.8);
   box(-13,4,26,37,2,'#62636e','#898891',1.4);
   line([15,23,7,25,9,30,3,33],'#383b44',1.55)
 }else{
   poly([-16,3,15,0,19,14,16,30,19,42,10,50,-13,48,-18,39,-15,21],detail===2?'#393033':'#51403e','#302932',2);
   for(let i=0;i<13;i++){
     const px=Math.sin(i*12.23)*12,py=11+i*2.7;
     oval(px,py,2+i%3,1.35,i%3?'#76584a':'#2e2a2a')
   }
 }
 if(kind===3){
   at(0,14,.82,1.25);
   poly([-18,12,-18,-16,-11,-25,0,-28,13,-23,18,-16,18,8,7,5,0,12,-7,4],'#747380',graveInk,3);
   line([0,-19,0,-5,-1,-13,-8,-13,8,-13],'#424354',3);end();
   tuft(-15,8,1.2,'#617849')
 }else grave(0,0,kind,lean,1);
 if(detail===0||detail===3){
   for(const [a,b] of [[-5,24],[3,21],[4,28]]){
     line([0,38,a,b],'#263d32',2.4);
     dot(a,b,4,detail===3?'#e1d3b4':'#bc445a','#492f40',1.2);
     dot(a-1,b-1,1.4,'#ffb486')
   }
 }else if(detail===1){
   line([0,19,0,35,0,24,-6,24,6,24],'#383846',2.3)
 }
 tuft(16,45,.84,'#667a49');end()
}
function familyCrypt(x,y){
 at(x,y);
 oval(3,8,55,20,'#14152182');
 box(-50,-2,100,21,3,'#45414f',graveInk,3);
 box(-45,-11,90,20,3,'#666675',graveInk,3);
 box(-39,-58,78,59,3,'#555462',graveInk,3);
 for(let i=-1;i<=1;i++)line([-36,i*13-24,36,i*13-24],'#343341',2);
 poly([-21,0,-21,-32,-14,-44,0,-52,14,-44,21,-32,21,0],'#151621',graveInk,4);
 for(let i=-2;i<=2;i++)line([i*7,0,i*7,-44+Math.abs(i)*7],'#494656',3);
 line([-19,-17,19,-17],'#494656',3);
 for(const side of [-1,1]){
   at(30*side,-27);
   box(-8,-28,16,54,2,'#898793',graveInk,2.6);
   line([3,-24,3,19],'#5b596b',4);
   box(-11,20,22,10,2,'#676678',graveInk,2.4);end()
 }
 poly([-49,-50,-44,-63,0,-86,43,-65,48,-52],'#767685',graveInk,3.8);
 poly([-33,-57,0,-76,33,-57],'#464354',graveInk,2);
 line([-46,-61,0,-86,44,-64],'#a9a7a5',2);
 graveSkull(0,-65,.86);
 poly([-45,-59,-31,-71,-20,-69,-25,-63,-32,-63,-31,-51,-37,-43,-40,-55],'#576a47','#303f35',2);
 line([17,-61,13,-54,18,-49,14,-46],graveInk,1.6);
 line([-26,5,26,5],'#99979d',2.2);line([-30,13,30,13],'#77727f',2);
 tuft(-39,17,1.3,'#728254');tuft(39,20,1.2,'#798558');end()
}
function ironFence(x,y,length,angle,rand){
 at(x,y,1,angle);
 for(const h of [0,8])line([0,h,length,h],graveInk,4);
 const count=Math.floor(length/12);
 for(let i=0;i<=count;i++){
   const px=i*length/count,top=-5-4*rand();
   if(i%6===0||i===count){
     box(px-6,-10,12,24,2,'#585868',graveInk,2.5);
     box(px-8,-13,16,6,1,'#85858f',graveInk,2);continue
   }
   if(rand()<.08)continue;
   line([px,11,px,top],graveInk,3);
   poly([px-3,top,px,top-6,px+3,top],'#555065',graveInk,1.5)
 }
 end()
}
function skeletonArcher(m){
 const bone=m.hit>0?'#fff':'#e5ddbd',shade='#a69d91',edge='#201d2a';
 const pull=m.windup>0?1-m.windup/.68:0;
 for(const side of [-1,1]){
   const y=side*17,hand=side>0?28-17*pull:32;
   line([-16,y,6,side*23,hand,side*7],edge,11);
   line([-16,y,6,side*23,hand,side*7],bone,5);
   dot(6,side*23,4,bone,edge,2);dot(hand,side*7,5,bone,edge,2)
 }
 poly([-12,-18,-34,-15,-26,-5,-37,6,-23,6,-29,18,-5,15,12,0],'#533c67',edge,3);
 for(let i=0;i<3;i++)line([-21+i*6,-11,-24+i*6,0,-21+i*6,11],shade,2.4);
 const bowX=34;
 line([bowX-8,-28,bowX-8-17*pull,0,bowX-8,28],'#e8dcc5',2);
 const curve=[bowX-8,-28,bowX+2,-19,bowX+8,0,bowX+2,19,bowX-8,28];
 line(curve,edge,8);line(curve,'#bd8751',4);
 line([17-12*pull,0,50,0],edge,5);line([17-12*pull,0,50,0],'#ffc981',2.4);
 poly([55,0,45,-5,45,5],pull?'#ff6436':bone,edge,1.8);
 poly([-20,-6,-16,-15,-6,-19,7,-17,13,-12,13,-7,19,-6,19,7,13,8,11,14,0,18,-12,16,-19,9],bone,edge,3);
 line([-14,-10,-16,-2,-12,8,-4,13],shade,3);
 for(const side of [-1,1]){
   oval(4,side*8,6,5.6,edge);
   dot(5,side*8,2.7,pull?'#ff4c34':'#87ffbf');
   line([15,side*2.7,19,side*2.7],edge,1.6)
 }
 poly([9,0,12,-2.5,12,2.5],edge);line([-11,-15,-8,-9,-11,-6,-5,-4],'#675c59',1.8)
}
function cemeteryLandscape(){
 const {w,h,rails,crypt}=Ruins.yard;
 const rand=rng(3119);
 // A rectangular, overgrown churchyard with two intersecting paths.
 for(let i=0;i<25;i++){
   const pad=64-i*2.5;
   box(-w-pad,-h-pad,w*2+pad*2,h*2+pad*2,28+pad,'rgba(34,43,47,'+(.008+i*.011)+')')
 }
 box(-w,-h,2*w,2*h,28,'#34413f');
 for(let i=0;i<1940;i++){
   const x=(rand()-.5)*(2*w+45),y=(rand()-.5)*(2*h+45);
   at(x,y,.4+rand()*.83,rand()*.5);
   if(i%7)poly(ring(4,6+rand()*12,7),i%2?'#1f252b27':'#8494561c');
   else tuft(0,0,.7+rand()*.5,'#182d31aa');
   end()
 }
 for(let axis=0;axis<2;axis++){
   at(0,0,1,axis*Math.PI/2);
   const length=Math.ceil((axis?h:w)/30)+1;
   box(-30*length,-43,60*length,86,7,'#24232bb0');
   for(let j=-length;j<length;j++)for(const side of [-1,1]){
     at(j*30+15,side*21+rand()*2,1,rand()*.10-.05);
     if(Math.abs(j+.5)>length-1)c.globalAlpha=.7;
     poly([-14,-17,7,-20,14,-15,14,13,8,19,-10,19,-14,13],rand()<.5?'#545564':'#4b4b58','#31313b',2);
     line([-11,-15,6,-17,11,-14],'#85829088',2);
     if(rand()>.65)line([-14,-4,-4,-6,1,1,7,0],'#34333e',2);
     end()
   }
   end()
 }
 // Gaps in the fence line up with the paths.
 for(const rail of rails){
   const x=rail.x-Ruins.cemetery.x,y=rail.y-Ruins.cemetery.y,vertical=rail.h>rail.w;
   if(vertical)ironFence(x,y-rail.h,2*rail.h,Math.PI/2,rand);
   else ironFence(x-rail.w,y,2*rail.w,0,rand)
 }
 for(const axis of [0,1])for(const side of [-1,1])for(const end of [-1,1]){
   const x=axis?end*Ruins.yard.gap:side*w,y=axis?side*h:end*Ruins.yard.gap;
   box(x-11,y-13,22,28,3,'#625871',graveInk,3);
   box(x-11,y-17,22,21,3,'#877f8b',graveInk,2);
   graveSkull(x,y-7,.74)
 }
 for(let i=0;i<85;i++){
   const x=(rand()-.5)*(w*2-45),y=(rand()-.5)*(h*2-45);
   if(Math.abs(x)<52||Math.abs(y)<47)continue;
   at(x,y,.5+rand()*.6,rand()*TAU);
   poly([-6,0,-2,-4,3,-4,6,0,1,2],'#64616a','#25242f',1.3);end()
 }
 familyCrypt(crypt.x,crypt.y);
 for(const [x,y] of braziers)urn(x,y);
 dot(0,0,99,'#262335',graveInk,5);
 for(let i=0;i<20;i++){
   at(0,0,1,TAU*i/20);
   poly([60,-9,93,-14,99,-6,98,14,60,9],i%3?'#3e3a4b':'#535062',graveInk,2);
   line([94,-9,97,-4,96,10],'#89838a',2);
   if(i%2)poly([67,0,78,-4,90,0,78,4],'#282337','#847462',1.5);
   end()
 }
 dot(0,0,59,'#201e2e',graveInk,3);
 // A tarnished crown remains in the floor once the king is gone.
 dot(0,0,47,'#302d40','#484151',2);
 poly([-26,9,-33,-17,-12,-6,0,-28,12,-6,33,-17,26,9],'#695646','#211d2b',3);
 line([-24,15,24,15],'#8b7453',4);
 poly([0,-13,6,-3,0,5,-6,-3],'#353242',graveInk,2);
 line([-13,46,-7,31,-13,21,-4,12,-8,2],graveInk,2.4);
}
function graveyard(){
 if(!cemeteryFloor)cemeteryFloor=offscreen(1260,1080,()=>{at(630,540,1.5);cemeteryLandscape();end()});
 c.drawImage(cemeteryFloor,-420,-360,840,720);
 for(const t of Ruins.yard.plots){
   const hp=s.graves[t.grave],x=t.x-Ruins.cemetery.x,y=t.y-Ruins.cemetery.y;
   if(hp>0){
     burialPlot(x,y,t.shape,t.lean,t.scale,t.detail);
     if(hp<3){
       line([x-9,y-7,x,y-14,x-4,y-19,x+6,y-25],graveInk,2.2);
       gauge(x,y+21,37,hp/3,'#b3c4d6')
     }
   }else{
     oval(x,y+14,21,29,'#27202c77');
     for(let i=0;i<6;i++){
       at(x+Math.sin(i*4)*16,y+12+Math.cos(i*13)*22,.75,2*i);
       poly([-8,2,-4,-7,3,-4,8,2,1,6],i%2?'#766e7a':'#5f5866',graveInk,2);end()
     }
   }
 }
}
function haunting(lord){
 if(!lord)return;
 const rage=lord.hp<=lord.max/2;
 const strength=lord.charge>0?1-lord.charge/.85:0;
 const color=rage?'#b4ff4e':'#55ffab';
 for(let i=0;i<10;i++){
   at(0,0,1,i*TAU/10);
   shrineLight(78,0,17+11*strength,'#00fa9740');
   line([75,6,86,0,75,-6,75,6,68,0],color,2.4);
   end()
 }
 dot(0,0,59,null,color,2);
 if(lord.charge>0)dot(0,0,98+strength*65,null,'#72ff9e80',2);
 for(const [x,y] of braziers){
   const f=.85+.08*Math.sin(T*6+x+y)+(rage?.23:0)+strength*.25;
   shrineLight(x,y-20,57*f,'#13ff9177');ghostFlame(x,y-30,f);
   for(let k=0;k<4;k++){
     const h=(k*.28+T*.6+Math.abs(x+y)*.12)%1;
     dot(x+Math.sin(k*2+T*3)*11,y-40-h*38,2.4-1.6*h,'#aaffb0')
   }
 }
 for(let i=0;i<18;i++){
   const a=i*2.39+T*.032,r=209+Math.sin(i*42)*43;
   at(Math.cos(a)*r,Math.sin(a)*r+Math.sin(T*1.6+i)*8);
   c.globalAlpha=.44+.28*Math.sin(T*2+i);
   shrineLight(0,0,11,'#1affba');dot(0,0,1.9,'#bcffce');end()
 }
}
