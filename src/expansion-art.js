'use strict';
function expansionStock(type){
 if(type===22||type===27){
   const red=type===27;
   oval(0,0,13,18,red?'#843536':'#f1cb92',ink,2.4);
   oval(-2,-3,10,14,red?'#ee663b':'#fff4d5');
   if(red)for(const [x,y] of [[-5,-8],[4,-2],[-3,7],[6,9]])poly([x-4,y,x,y-5,x+4,y,x,y+4],'#ffcf53','#932e26',1.3);
   oval(-5,-9,2,4,'#fff9');
 }else if(type===23){
   poly([-6,-15,6,-15,6,-8,12,-2,12,16,-12,16,-12,-2,-6,-8],'#cef4ff',ink,2.5);
   box(-8,-18,16,6,2,'#ac6544',ink,2);box(-10,1,20,13,3,'#fffdec');
   poly([0,2,4,8,2,12,-2,12,-4,8],'#62c4e7')
 }else if(type===24){
   for(let j=0;j<7;j++)dot(Math.cos(j*.9)*9,Math.sin(j*.9)*9,9,'#eeead7',ink,2);
   dot(0,-1,12,'#fff9ed');line([-12,2,-6,9,3,11,11,5],'#cbbda3',3)
 }else if(type===25){
   box(-6,-1,12,18,5,'#ffecbe',ink,2.5);
   poly([-17,0,-13,-10,-6,-15,4,-16,13,-10,17,0,14,4,-13,4],'#d8503b',ink,2.6);
   dot(-6,-6,3,'#ffeeae');dot(6,-8,2,'#ffeeae')
 }else{
   for(let i=0;i<3;i++){at((i===2?0:i?8:-8),i===2?6:-4,.85);
     poly([0,14,-10,2,-9,-10,0,-14,10,-10,11,2],'#a03827',ink,2.4);
     poly([0,10,0,-10,9,-7,8,1],'#ff7b32');line([-6,-7,0,-10,6,-7],'#ffe071',2);end()}
 }
}
function drawPasses(me){
 for(const b of Ruins.relief.bridges){
   if(Math.abs(me.x-b.x)>W/Z/2+460||Math.abs(me.y-b.y)>H/Z/2+180)continue;
   at(b.x,b.y);
   const length=b.end-b.x;
   box(0,-44,length+8,137,19,'#19232563');
   for(let i=-1;i<=18;i++){
     const x=i*length/18,y=Math.sin(i*.1745)*7;
     box(x,y-62,19,124,3,i%3?'#ac6238':'#c37c45',ink,2.6);
     line([x+3,y-53,x+3,y+55],'#f4b967',2);
     line([x+11,y-36,x+9,y-12,x+13,y+11,x+10,y+38],'#743a2a',1.6);
     for(const side of [-1,1])dot(x+9,y+side*48,2.6,'#332832')
   }
   for(const side of [-1,1]){
     for(let i=0;i<3;i++){
       const x=length*i/3,d=length/3,y=side*65;
       for(const [color,width] of [[ink,9],['#ecb968',4]]){
         c.beginPath();c.moveTo(x,y-11);c.quadraticCurveTo(x+d/2,y+22,x+d,y-11);paint(null,color,width)
       }
     }
     for(let i=0;i<4;i++){const x=i*length/3,y=side*65;
       box(x-11,y-13,22,32,5,'#663926',ink,3);dot(x,y-11,13,'#c18346',ink,3);dot(x,y-11,8,'#ffdb8d','#804622',1.6);
       for(const v of [3,7])line([x-11,y+v,x+11,y+v-2],'#f2c56c',2)
     }
   }
   end()
 }
 for(const t of Ruins.relief.tiers)if(t.summit&&t.level===1){
   const x=t.x+(t.summit>0?1:-1)*t.w*.52,y=t.y+t.d*.97;
   if(Math.abs(x-me.x)>W/Z/2+180||Math.abs(y-me.y)>H/Z/2+210)continue;
   at(x,y);
   oval(0,70,95,51,'#207e8f',ink,4);oval(-3,68,85,42,'#4abed5');oval(0,66,63,29,'#80e5eb');
   oval(0,-76,62,49,'#38697a',ink,3);oval(0,-77,56,42,'#35b2d3');
   poly([-45,-82,42,-84,54,46,43,71,-53,71,-50,13],'#43b9dc','#28658b',3);
   for(let i=0;i<15;i++){
     const u=(i*35+T*114)%122-76,v=-41+6*i;
     line([v,u,v+2,u+15+(i%3)*7],i%2?'#b7fcfd':'#73e8ff',2+i%4)
   }
   for(let i=0;i<18;i++)dot(Math.sin(i*12)*50,54+Math.cos(i+T*5)*11,8+i%6,i%2?'#c2faff':'#f2ffff');
   for(const side of [-1,1])for(let i=0;i<5;i++){at(side*(56+i%2*13),i*32-69,.46+i%2*.18);rock(1,false);end()}
   end()
 }
}
function oldVillage(t){
 at(t.x,t.y);
 const random=rng(t.x^t.y);
 for(let i=0;i<130;i++){
   const x=random()*530-265,y=random()*418-209;
   oval(x,y,6+random()*15,4+random()*7,'#70543233')
 }
 for(const [x,y,d] of [[-171,-96,0],[156,88,Math.PI],[-140,153,.08]]){
   at(x,y,1,d);
   box(-90,-79,180,158,5,'#48382e78');
   for(let j=0;j<9;j++){
     const v=-72+16*j;
     box(-81,v,163-(j%3)*12,16,2,j%2?'#a77951':'#97694a','#593f31',2);
     if(j%2)line([-74,v+7,27,v+9,43,v+6],'#714834',1.5)
   }
   for(let i=0;i<13;i++){
     if(i===2||i===7)continue;
     const a=i<7?i*26-78:i<10?-81:81,b=i<7?-70:i<10?(i-8)*29-11:(i-10)*30+10;
     box(a-14,b-10,28,30,4,'#5f5954',ink,2.8);
     box(a-13,b-14,26,23,4,'#999284',ink,2);line([a-8,b-10,a+6,b-10],'#d1c9a8',3)
   }
   for(let j=0;j<3;j++){
     at(-62,20+j*17,.86,.75);box(-29,-6,61+j*9,13,2,'#855035',ink,2.5);line([-23,-3,24,-3],'#dc9961',2);end()
   }
   end()
 }
 dot(0,6,45,'#24151666');dot(0,0,42,'#252434',ink,4);dot(0,4,29,'#2d637b');
 for(let i=0;i<10;i++){at(0,0,1,i*TAU/10);box(-12,-44,24,17,3,i%2?'#898b80':'#aba89c',ink,2.5);end()}
 line([-37,-12,36,-12],ink,11);line([-36,-13,36,-13],'#a57845',6);line([3,-12,7,9],'#efd191',3);box(-2,3,18,15,2,'#b67a46',ink,2.5);
 label('Stara studnia',0,62,14,'#ffe9ae','center',4);end()
}
function ladderArt(t,up){
 at(t.x,t.y);
 if(!up)box(-30,-32,60,64,7,'#191719',ink,4);
 for(const d of [-1,1]){
   box(d*21-5,-31,10,64,2,'#b76d34',ink,2.6);
   line([d*21-2,-26,d*21-2,26],'#ffd28b',2)
 }
 for(let i=-2;i<=2;i++)box(-22,i*12-3,44,7,2,'#d7a163',ink,2);
 at(0,0,1,up?Math.PI:0);
 line([-12,-2,0,7,12,-2],ink,9);line([-12,-2,0,7,12,-2],up?'#72ffd9':'#ffe78e',4);
 end();end()
}
function dragonArt(m){
 at(m.x,m.y,1,m.angle);
 const wing=Math.sin(T*3.4)*9;
 if(m.breath||m.flame?.until>s.time){
   const hit=!m.breath,b=m.breath||m.flame;
   if(b.ring)dot(0,0,154,hit?'#ff8e339e':'#ff412c40','#ff744a',3);
   else{
     c.beginPath();c.moveTo(0,0);c.arc(0,0,335,-.676,.676);c.closePath();
     paint(hit?'#ff8a37a6':'#fc493837','#ff8a59',3)
   }
   if(hit)for(let i=0;i<62;i++){const a=b.ring?i*TAU/62:Math.sin(i*42)*.63,d=(b.ring?135:300)*((i*.31+T*2)%1);dot(Math.cos(a)*d,Math.sin(a)*d,5+i%11,i%2?'#ffdd5d':'#ff6e27')}
 }
 oval(-3,13,92,55,'#1d101955');
 poly([-26,24,-95,30,-136,8,-159,-20,-128,-8,-79,-13,-22,-22],'#ad3b31',ink,5);
 for(let i=0;i<4;i++){const x=-68-i*17;poly([x,-8,x-22,-27,x-14,-4],'#ffd284',ink,3)}
 for(const side of [-1,1]){
   c.save();c.scale(1,side);
   poly([28,20,4,74+wing,-51,113+wing,-43,84+wing,-101,91+wing,-82,55,-130,48,-46,17],'#742333',ink,5);
   for(const [x,y] of [[-52,109+wing],[-96,88+wing],[-124,48]]){
     poly([8,34,x,y,x+20,y-25],'#d85236','#481f25',2.5);
     line([15,23,-15,54,x,y],'#f6944d',3)
   }
   line([28,23,5,71+wing,-45,106+wing],'#ee7442',8);
   poly([3,66+wing,14,89+wing,-8,78+wing],'#ffe1a0',ink,3);
   oval(14,32,22,14,'#c14b2d',ink,4);
   for(let i=0;i<3;i++)poly([24,22+i*8,43,27+i*8,24,31+i*8],'#ffe2ae',ink,2);
   c.restore()
 }
 oval(-12,0,65,41,m.hit>0?'#ffe6b4':'#ab3427',ink,5);
 for(let i=0;i<5;i++){const x=-48+i*17;poly([x-19,0,x,-18,x+7,0,x,18],'#eb642f','#722432',3)}
 for(const d of [-1,1])poly([42,d*9,-11,d*49,8,d*11],'#ffe0a2',ink,4);
 poly([18,-23,38,-35,63,-29,84,-10,85,14,57,31,34,32,17,19],'#dc4f2c',ink,5);
 for(const d of [-1,1]){
   poly([39,d*24,60,d*12,56,d*26],'#ffeb60',ink,3);dot(55,d*21,2.5,ink);
   poly([68,d*13,82,d*25,81,d*8],'#fff4be',ink,2.5)
 }
 box(60,-14,28,31,8,'#8e2924',ink,3);
 for(const d of [-1,1])dot(79,d*7,4,m.breath?'#ffdb5b':ink);
 end();label('Smok · +3',m.x,m.y-127,19,'#ffcd79','center',5);
 gauge(m.x,m.y-107,152,m.hp/m.max,'#f75134')
}
function farmCreature(kind){
 oval(0,4,24,16,'#30242150');
 if(kind==='hen'){
   oval(-4,0,18,14,'#ffecb6',ink,3);oval(-6,6,12,6,'#dfa86c',ink,2);
   dot(9,0,11,'#fff6dc',ink,2.6);dot(6,-8,5,'#e44533',ink,2);dot(12,2,2,ink);
   poly([17,-4,27,0,17,5],'#ffad2e',ink,2)
 }else{
   const cow=kind==='cow';
   oval(-5,0,26,19,'#fff1c8',ink,3);
   if(cow){oval(-13,-7,11,8,'#593e37');oval(3,10,8,7,'#593e37')}
   else{
     for(let i=0;i<8;i++)dot(-6+Math.cos(i*.79)*18,Math.sin(i*.79)*13,9,'#f3eddf',ink,2);
     oval(-7,0,18,15,'#fff8ea')
   }
   for(const side of [-1,1]){
     oval(14,side*13,8,6,'#ac765c',ink,2);
     if(cow)poly([15,side*9,8,side*22,23,side*9],'#fff4cd',ink,2)
   }
   oval(19,0,13,12,cow?'#ede0c5':'#695456',ink,2.5);
   for(const d of [-1,1])dot(20,d*6,2.5,ink);
   oval(28,0,6,8,'#ea9883',ink,2)
 }
}
function penArt(p){
 at(p.x,p.y);
 box(-107,-83,214,166,19,'#c5aa61','#6b5832',4);
 for(let i=0;i<90;i++){
   const x=Math.sin(i*53)*91,y=Math.sin(i*39)*68;
   line([x-3,y,x+4,y-2],'#eed49399',2.4)
 }
 for(let j=0;j<p.n;j++){
   at((j%3-1)*63+Math.sin(j*3+T*.6)*9,(j<3?-1:1)*32+Math.cos(j*16+T*.54)*8,j===p.n-1&&p.n>2?.69:.83,Math.sin(T*.62+j*13)*1.6+j*2);farmCreature(p.kind);end()
 }
 for(let j=0;j<4;j++){
   const w=j%2?82:108,h=j%2?108:82;
   at(0,0,1,j*Math.PI/2);
   box(-w,h-6,w*2,12,3,'#90532c',ink,3);line([-w,h-3,w,h-3],'#e9ad61',2);
   for(let i=0;i<4;i++){const x=-w+i*w/2;dot(x,h,10,'#b67a46',ink,2.5);dot(x,h-2,5,'#ffcd88')}
   end()
 }
 const ready=p.at&&s.time>=p.at;
 label(!p.kind?'Zagroda':Expansion.animals[p.kind][0]+' × '+p.n+(ready?' · odbierz':p.birth?' · młode w drodze':''),0,-108,15,ready?'#ffeb79':'#fff3ca','center',4);
 end()
}
function floorArt(b){
 at(b.x,b.y);
 if(b.stair)ladderArt({x:0,y:0},true);
 else{
   for(let i=0;i<4;i++){
     box(-32,i*16-32,64,16,1,b.balcony?'#aa7049':'#df9f5d','#613b2a',1.8);
     line([-26,i*16-28,27,i*16-28],'#ffd59966',2)
   }
   if(b.wall||b.door){
     box(-31,-22,62,47,5,'#774330',ink,3);
     for(const i of [-1,1])dot(i*23,0,8,'#be8751',ink,2);
     if(b.door){box(-17,-20,34,41,3,'#399082',ink,3);dot(9,2,4,'#ffe086',ink,2)}
   }
   if(b.balcony)for(let j=0;j<4;j++){
     at(0,0,1,j*Math.PI/2);
     const x=b.x-Math.round(Math.sin(j*Math.PI/2))*64,y=b.y+Math.round(Math.cos(j*Math.PI/2))*64;
     if(!Expansion.deckAt(s,{x,y})){
       box(-32,25,64,8,2,'#7f4c2b',ink,2);
       for(const d of [-1,1])dot(26*d,29,6,'#efb568',ink,2)
     }
     end()
   }
 }
 end()
}
function cellarArt(a){
 const b=a.bottom,t=a.cellar;
 at((b.x+t.x)/2,(b.y+t.y)/2);
 box(-72,-72,144,144,6,'#392c2a',ink,3);
 for(let i=0;i<9;i++){
   const y=-71+i*16,j=(i*41)%95-47;
   box(-70,y,140,15,1,['#82573f','#80523b','#925f40'][i%3],'#503429',1.6);
   line([j,y,j,y+15],'#392c2a',2);
   line([-60,y+4,-28,y+4],'#c997603b',2);
   for(const x of [-5,5])dot(j+x,y+7,1.3,'#493531')
 }
 for(const d of [-66,66]){
   box(d-5,-71,10,142,2,'#ac713c',ink,2.4);
   for(const y of [-63,63])dot(d,y,3,'#bdc1b4',ink,1.7)
 }
 for(const u of [-1,1]){
   const x=u*Math.sign(t.x-b.x)*44,y=-u*Math.sign(t.y-b.y)*45;
   at(x,y,.9,.16*u);
   if(u===1){
     box(-18,-18,36,36,3,'#c1894c',ink,3);
     box(-13,-13,26,26,1,'#774529','#5c3622',2);
     line([-13,13,13,-13],'#d99d57',6)
   }else{
     dot(0,0,18,'#8e552c',ink,3);dot(0,0,14,'#ce9045','#5f3b2b',3);
     for(const j of [-7,1,7])line([-10,j,10,j],'#915024',1.8);
     dot(4,-4,3,'#603923')
   }
   end()
 }
 end()
}
function drawExpansion(p,visible){
 const z=s.plus;
 if(!z)return;
 if(!p.cave&&!Ruins.below(p)){
   drawPasses(p);
   for(const a of z.villages)if(dist(a,p)<Math.max(W,H)/Z+450)oldVillage(a);
   for(const a of z.pens)if(visible(a))penArt(a);
   if(z.nest&&visible(z.nest)){
     at(z.nest.x,z.nest.y);oval(0,0,138,114,'#30232a65');
     for(let i=0;i<30;i++){
       at(0,0,1,i*TAU/30);
       line([-33,92,13,87,46,99],ink,12);line([-33,92,13,87,46,99],i%2?'#976037':'#bc8446',7);
       dot(52*Math.sin(i),62,7,'#ffbf3e','#80492b',2);end()
     }
     if(!p.egg){at(0,0,2.2);expansionStock(27);end()}
     end()
   }
 }else if(p.cave){
   for(const f of z.fungi)if(visible(f)&&s.time>=f.ready){
     at(f.x,f.y,.74);expansionStock(25);at(18,9,.6);expansionStock(25);end();end()
   }
 }
 for(const a of z.routes){
   const b=Ruins.below(p)?a.bottom:a.top;
   if(a.cellar&&b===a.bottom&&visible(b))cellarArt(a);
   if(visible(b)){ladderArt(b,b===a.bottom);if(dist(b,p)>76)label(b===a.bottom?'Powrót':a.kind==='ruin'?'Piwnica':'Tunele I',b.x,b.y+48,13,'#ffe6af','center',4)}
 }
 for(const b of z.boxes)if(visible(b))chest(b,b.open);
 for(const t of z.tracks)if(visible(t)){
   at(t.x,t.y);
   if(t.rail){
     const peers=z.tracks.filter(b=>b.rail&&dist(b,t)===72);
     for(const b of peers.length?peers:[{x:t.x+1,y:t.y},{x:t.x-1,y:t.y}]){
       at(0,0,1,Math.atan2(b.y-t.y,b.x-t.x));
       for(let j=0;j<3;j++)box(3+12*j,-24,8,48,1,'#975537',ink,2);
       for(const d of [-16,16]){line([0,d,36,d],ink,7);line([0,d,36,d],'#bec6cc',4)}
       end()
     }
   }
   if(t.support)for(const d of [-29,29]){box(-30,d-4,60,8,2,'#b77743',ink,2);for(const x of [-26,26])dot(x,d,6,'#ffc177',ink,2)}
   if(t.tram&&!Object.values(s.players).some(a=>a.tram?.id===t.tram))tramArt();
   end()
 }
}
function tramArt(){
 box(-28,-20,56,40,6,'#4e5864',ink,3);box(-21,-14,42,28,3,'#232132','#b8cad5',4);
 for(const x of [-20,20])for(const y of [-20,20])dot(x,y,6,'#ac8c68',ink,2)
}
function expansionFloors(p,visible){
 if(Ruins.below(p)||p.cave||!s.plus)return;
 const near=s.plus.floors.filter(visible);
 if(!p.deck&&near.some(b=>aboveActor(b,p))){
   for(const t of near)if(t.stair)ladderArt(t,true);
   return
 }
 for(const t of near)floorArt(t);
 function aboveActor(b,a){return Math.abs(b.x-a.x)<=49&&Math.abs(b.y-a.y)<=49}
}
function batArt(m){
 at(m.x,m.y+Math.sin(T*8)*3,1,m.angle);
 const f=9*Math.sin(T*17);
 for(const d of [-1,1]){
   c.save();c.scale(1,d);
   poly([-9,3,-17,18,-7,17,-16,31,8,28+f,16,11,5,4],'#684d87',ink,2.5);
   line([0,5,6,18,-7,17],'#c18cd8',2);c.restore()
 }
 dot(0,0,12,'#42364c',ink,2.4);for(const d of [-1,1])dot(6,d*5,2.6,'#ff7737');
 end();gauge(m.x,m.y+34,38,m.hp/m.max,'#ec7660')
}
function enemyKit(m){
 if(!m.kit)return;
 at(m.x,m.y,1,m.angle);
 if(m.kit===13){
   const open=m.exposedUntil>s.time;
   if(open)combatArc(32,-1.1,-1.1+2.2*clamp((m.exposedUntil-s.time)/1.65,0,1),'#ffd269',4);
   at(open?-10:m.windup?8:23,21,.78,open?2.55:Math.PI/2);shield();end()
 }
 if(m.kit===14)for(const d of [-1,1]){
   at(-2,24*d);box(-15,-8,28,16,5,'#9b5b39',ink,3);line([-11,-5,9,-5],'#c39466',3);
   for(const x of [-9,7])dot(x,2,2,'#ffca77');end()
 }
 if(m.kit===27||m.kit===30){at(29,20,1.14,1.32);extraArt(m.kit);end()}
 end()
}
function weatherArt(p){
 const kind=Expansion.weather(s,Forest.landscape.biomes.at(p.x,p.y));
 if(!kind)return;
 const fog=kind==='Mgła',snow=kind==='Zamieć',sand=kind==='Burza piaskowa',storm=kind==='Burza';
 const amount=clamp(Math.min((s.time-55)%105,48-(s.time-55)%105)/4,0,1);
 c.save();c.globalAlpha=amount;
 c.fillStyle=fog?'#aabfc84a':sand?'#ca7c2840':snow?'#d8f6ff33':storm?'#1e2c5659':'#254a6b30';c.fillRect(0,0,W,H);
 const n=Math.min(450,W*H/(graphics==='fast'?12500:3250));
 if(fog||snow||sand){
   shadeScreen('weather'+kind,.87*amount,80,Math.max(180,Math.hypot(W,H)*.52),'#82828000',sand?'#e4ad64f5':snow?'#ebfefff3':'#dce4e9f4')
 }
 if(!fog)for(let i=0;i<n;i++){
   const a=snow||sand,wind=a?460:storm?310:126;
   const x=((i*397.43+T*(wind+i%5*21)-p.x*Z)%(W+80)+W+80)%(W+80)-40;
   const y=((i*141.7+T*(a?67:640+i%3*70)-p.y*Z)%(H+60)+H+60)%(H+60)-30;
   if(snow)dot(x,y,1+i%3,'#f5feffdb');
   else line([x,y,x+(sand?27:storm?10:4),y+(sand?3:20)],sand?'#f7d4929c':'#bdeaff8c',1.6)
 }
 if(storm&&s.time%15<.65){
   c.globalAlpha=amount*.16*Math.sin(s.time%15/.65*Math.PI);c.fillStyle='#efeaff';c.fillRect(0,0,W,H)
 }
 c.restore()
}
