'use strict';
function wheatEar(green=false){
 const edge=green?'#284c29':'#774424',pale=green?'#c5de5a':'#ffe88b',husk=green?'#86b743':'#f6b634';
 line([0,17,0,-13],edge,4);line([0,17,0,-13],husk,1.8);
 for(let i=0;i<3;i++){
   const y=5-i*6;
   for(const d of [-1,1]){
     oval(d*4,y,3.3,6.1,d>0?husk:pale,edge,1.5,d*.73);
     line([d*4,y,d*6,y-2],pale,1)
   }
 }
 oval(0,-13,3.4,6,pale,edge,1.7)
}
function carrotLeaves(){
 for(const d of [-1,1])oval(d*5,-8,3.6,8,d<0?'#62b632':'#9bd943','#284c29',1.8,d*.72);
 oval(0,-10,3.4,8,'#94d945','#284c29',1.8);
 line([0,1,0,-12],'#407832',1.6)
}
function foodArt(i){
 if(i===28){
   for(const d of [-1,1])oval(d*8,3,10,13,'#ed7826',ink,2.4);
   oval(0,4,8,13,'#ff9b2b','#913e21',2);
   line([-3,-4,-4,1,-3,6],'#ffd065',2.4);
   line([0,-8,-1,-14,4,-17],ink,6);line([0,-8,-1,-14,4,-17],'#8cad4c',3);
   oval(7,-11,6,3,'#85c946',ink,1.8,.45)
 }else if(i===29){
   oval(0,5,17,13,'#965033',ink,2.6);
   oval(0,0,18,11,'#ffe7a4',ink,2.4);
   oval(0,1,15,8,'#f68924','#bd5b2b',1.8);
   line([-8,2,-3,-2,6,-1,4,3,-2,3],'#ffe69a',2);
   oval(6,1,4,2,'#83bc36','#355527',1.3,-.6);
   for(const x of [-6,4])line([x,-9,x-2,-14,x+1,-18],'#fff4cd',2)
 }else if(i===11){
   at(-6,1,.92,-.52);wheatEar();end();at(6,0,.98,.46);wheatEar();end();
   line([-5,10,5,12],brown,5);line([-5,10,5,12],'#ef8241',2)
 }else if(i===12){
   at(0,0,1,.68);carrotLeaves();
   poly([-9,-1,-6,-5,6,-5,9,-1,7,5,2,18,-2,18,-7,8],'#fb7e29',ink,2.4);
   line([-5,-1,-4,4,-1,13],'#ffbe5e',3);line([5,2,1,2],'#bb4b27',2);
   line([-4,7,1,7],'#c85326',1.7);end()
 }else if(i===13){
   at(0,0,1,-.54);
   box(-18,-12,36,26,12,'#b2602e',ink,2.8);
   box(-16,-11,32,20,10,'#ed9844');
   line([-13,1,-11,-4,-7,-7,8,-7,12,-4],'#ffca69',3);
   for(const x of [-7,1,9]){
     line([x-3,-8,x+1,-2,x+1,2],'#ad5326',3.6);
     line([x-1,-9,x+2,-4],'#ffd789',2.2)
   }
   end()
 }else if(i===14){
   line([7,0,17,-16],ink,7);line([7,0,17,-16],'#ffd596',3);
   oval(0,3,17,14,'#754332',ink,2.7);
   oval(0,0,18,11,'#ebac69',ink,2.4);
   oval(0,0,15,8.5,'#c45126',brown,1.8);
   for(const [x,y,a] of [[-8,-2,.2],[3,3,-.4],[8,-3,.5],[-5,4,.3]]){
     at(x,y,1,a);box(-3,-2,6,5,1,y>0?'#f9a344':'#ffe3b0','#873620',1.1);end()
   }
   oval(-1,-3,4,2,'#83bc36','#355527',1.3,-.6);
   line([-11,11,-5,14,4,14],'#c47b4f',2)
 }else if(i===15){
   oval(0,3,18,13,'#c87831',ink,2.5);
   oval(0,-1,18,13,'#f3b84c',ink,2.5);
   oval(0,-1,14,10,'#8147b7','#783734',1.8);
   for(const d of [-1,1]){
     line([-12,d*3-1,6,-d*9-1],'#ffcd68',3.3);
     line([-6,d*9-1,12,-d*3-1],'#ffcd68',3.3)
   }
   at(7,-7,.5);berries();end()
 }
}
function waterDrop(x,y,k=1){
 at(x,y,k);
 poly([0,-11,6,-2,7,3,5,7,1,9,-4,8,-7,4,-7,0],'#29bbf1','#213645',2.2);
 line([-4,1,-4,4,-1,6],'#c6fbff',1.8);end()
}
function canArt(){
 at(0,0,.95);
 line([-9,-7,-17,-10,-20,-6,-19,2,-11,7],ink,7);line([-9,-7,-17,-10,-20,-6,-19,2,-11,7],'#7fa6b6',3);
 poly([6,0,17,-10,20,-7,10,9,6,9],'#a2c6cb',ink,2.3);
 line([16,-12,22,-7],ink,6);line([16,-12,22,-7],'#ffcf83',2.5);
 box(-12,-10,23,25,4,'#497d8d',ink,2.7);
 box(-12,-10,23,6,2,'#9ccbd4',ink,2);
 line([-8,0,-8,10],'#80b3b8',2);waterDrop(1,4,.72);end()
}
// Share the static soil and plants across the entire map. The key has a
// bounded set of values, independent of the number of plots or game time.
const bedSprites=new Map();
function fieldBed(o,t){
 const ready=Farm.ready(o,t),wet=!!o.wet&&!ready;
 const progress=Farm.progress(o,t);
 const phase=ready?1:progress<.23?.12:progress<.4?.3:progress<.55?.48:progress<.74?.62:progress<.9?.81:.94;
 const key=(o.crop||0)*1000+Number(wet)*200+Math.round(phase*100);
 if(!bedSprites.has(key))bedSprites.set(key,offscreen(216,216,()=>{
   at(108,108,3);paintField(o,phase,wet,ready);end()
 }));
 c.drawImage(bedSprites.get(key),-36,-36,72,72);
 if(ready){
   for(const d of [-1,1])star(23*d,10*d-12,4+Math.sin(4*t+d+(o.id||0))*1.8,'#fff293')
 }
 const elapsed=t-o.wateredAt;
 if(elapsed>=0&&elapsed<.85){
   for(let i=0;i<6;i++){
     const a=(elapsed-i*.056)*1.8;
     if(a<0||a>1)continue;
     const x=-18+i%3*18,y=12-Math.floor(i/3)*22;
     if(a<.7)waterDrop(x,y-38+a*a*76,.55);
     else{at(x,y);c.globalAlpha*=(1-a)/.3;oval(0,0,(a-.65)*27,(a-.65)*10,null,'#a5efff',2);end()}
   }
 }
}
function paintField(o,progress,wet,ready){
 box(-31,-28,62,60,8,'#693b29','#422a22',3);
 box(-31,-31,62,58,8,'#c5834b','#422a22',3);
 box(-26,-26,52,48,5,wet?'#57392f':'#915232','#693520',2);
 for(const d of [-1,1]){
   line([-19,d*27-2,19,d*27-2],'#ffbd72',1.8);
   for(const y of [-25,21])dot(27*d,y,2,'#ffe19f','#5b3822',1.4)
 }
 for(let j=0;j<3;j++){
   const y=-18+j*16;
   line([-21,y,20,y],wet?'#382729':'#69391f',6);
   line([-20,y+4,18,y+4],wet?'#795040':'#b96d40',2);
   for(let i=0;i<4;i++)dot(-22+13*i+(j*7+i)%6,y+5,1.2,wet?'#332722':'#834028')
 }
 if(!o.crop)return;
 for(let j=0;j<3;j++)for(let i=0;i<3;i++){
   const x=(i-1)*16+(j===1?2:-1),y=j*16-15;
   at(x,y,.5+.44*progress);
   oval(0,2,9,4,'#351f2677');
   if(progress<.23){
     line([0,1,0,-6],'#345230',2);
     oval(-4,-5,5,3,'#9ad747',leaf,1.4,.46);oval(3,-7,5,3,'#c2f566',leaf,1.4,-.65)
   }else if(o.crop===11){
     at(0,-6,.62+.08*progress,.16*Math.sin(j*2+x*.12));
     wheatEar(!ready);end()
   }else if(o.crop===28){
     oval(-3,-2,8,4,'#81ba39',leaf,1.6,.6);oval(4,-4,7,5,'#59aa41',leaf,1.6,-.6);
     if(progress>.42){at(0,0,ready?.52:.32);foodArt(28);end()}
   }else if(o.crop===12){
     at(0,-2,.77);
     if(progress>.54){oval(0,0,8,6,ready?'#ff842f':'#ca7130','#642f24',1.9);line([-4,0,0,2],'#ffc85c',2)}
     carrotLeaves();end()
   }else{
     for(let k=0;k<4;k++){
       at(0,-4,1,k*TAU/4+.45);oval(0,-5,4,6,k%2?'#76c33f':'#519b3f',leaf,1.7);end()
     }
     if(ready){at(0,-3,.46);berries();end()}
     else if(progress>.55)dot(0,-6,3,'#fff5b4')
   }
   end()
 }
}
function stoneWell(t){
 dot(0,3,35,'#535867','#332b2b',3);
 dot(0,-2,34,'#9da4ac','#332b2b',3);
 dot(0,-2,24,'#1c344b','#363239',3);
 for(let i=0;i<12;i++){
   at(0,-2,1,i*TAU/12);
   poly([-6,-22,-9,-32,7,-33,6,-22],['#8c9cab','#bbc4c5','#a0acab'][i%3],'#46424a',1.7);
   line([-5,-31,5,-31],'#e1e4d8',1.65);end()
 }
 oval(0,2,21,17,'#278eb3');
 oval(-1,4,19,14,'#3ec8cb');
 for(let i=0;i<2;i++){
   const d=(t*.42+i*.5)%1;
   at(3,5);c.globalAlpha*=1-d;
   oval(0,0,d*16,d*10,null,'#c9ffff',1.9);end()
 }
 for(const d of [-1,1]){
   box(d*28-5,-24,10,33,3,'#a35731',ink,2.6);
   line([d*28-1,-21,d*28-1,4],'#dd9754',2)
 }
 box(-34,-20,68,9,4,'#a95f35',ink,2.7);
 line([-29,-17,27,-17],'#f4af64',2.2);
 line([33,-16,38,-16,38,-5,41,-5],ink,6);
 line([33,-16,38,-16,38,-5,41,-5],'#ffc872',2.3);
 for(let i=-2;i<=2;i++){line([i*3-1,-20,i*3,-11],'#663720',4);line([i*3-1,-20,i*3,-11],'#efbe73',2)}
 line([0,-10,0,2],brown,4);line([0,-10,0,2],'#ffd084',1.7);
 at(0,5+Math.sin(t*2));
 poly([-10,-3,10,-3,7,11,-7,11],'#ba7040',ink,2);
 oval(0,-3,10,4,'#85eeff',ink,2);
 line([-7,7,7,7],'#76452c',2.6);end();
 for(const a of [-2.32,.67,2.02]){
   at(0,-2,1,a);oval(0,29,7,4,'#659339',leaf,1.6);dot(-4,28,2.8,'#98c63c');end()
 }
}
function farmBuilding(o,ghost){
 at(o.x,o.y);
 if(!ghost)shadow(37,29,9);
 if(o.mode===Farm.well){
   stoneWell(T);
   if(o.pump){box(14,3,23,22,6,'#547385',ink,3);waterDrop(25,14,.91);dot(17,21,2.3,'#ffdf84')}
   const dt=s.time-o.usedAt;
   if(dt>=0&&dt<.68){
     at(0,0);c.globalAlpha*=1-dt/.68;dot(0,0,35+dt*56,null,'#b3f6ff',3);end()
   }
 }
 else fieldBed(o,s.time);
 if(o.hp<items[o.mode].hp)gauge(0,36,49,o.hp/items[o.mode].hp,'#81df54');
 end()
}
