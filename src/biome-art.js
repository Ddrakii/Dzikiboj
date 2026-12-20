'use strict';
const regionalColors={
 marsh:['#749958','#628c57','#497a56','#427457','#659354','#254c47'],
 desert:['#cbbe67','#e0ba68','#ecb965','#dca456','#ffda86','#b46838'],
 snow:['#accb91','#b5d5c1','#d4e9f4','#b8d6ed','#f6fcff','#72a4c7']
};
const regionalWater={
 marsh:['#396345','#71623f','#8a8450','#8cbd78','#3c9282','#287570'],
 snow:['#b5d4e5','#dcefff','#f9ffff','#b6ecf5','#69b6da','#438bbf'],
 desert:['#c9974e','#ffda86','#ffe4a3','#96edc9','#37c7b4','#26a6a7']
};
function cattails(x,y,k){
 at(x,y,k);
 oval(0,8,21,5,'#132f3277');
 for(const d of [-1,1]){
   poly([0,8,d*21,-12,d*13,5],d===1?'#99bb4e':'#70a349','#315338',1.8);
   line([d*4,7,d*8,d===1?-21:-13],'#b2c363',3);
   oval(d*8,d===1?-24:-17,3.8,9,'#a7582e','#57341c',2,-d*.2)
 }
 end()
}
function succulent(x,y,k){
 at(x,y,k);
 oval(2,5,21,13,'#85562755');
 for(let i=0;i<8;i++){
   c.rotate(Math.PI/4);
   poly([-6,-5,0,-23,6,-6,0,3],i%2?'#7db279':'#509a74','#36645b',2);
   line([0,-15,0,-7],'#b9d578',2)
 }
 dot(0,0,5,'#e26048','#9e4034',1.5);dot(-1,-1,2,'#ffb747');
 end()
}
function regionGround(){
 const {biomes}=Forest.landscape,rand=rng(Ruins.seed^0xb34a9);
 for(const {kind,sign,path} of biomes.borders){
   const palette=regionalColors[kind];
   for(let j=0;j<3;j++){
     const points=[],offset=[-170,-83,0][j];
     const add=(a,b)=>kind==='marsh'?points.push(sign*b,a):points.push(a,sign*b);
     add(-6020,6030);
     path.forEach((v,i)=>add(i*20-6020,v+offset+(j<2?24*Math.sin(i*.22+j):0)));
     add(6020,6030);poly(points,palette[j])
   }
 }
 // Bake terrain textures into the map once, including map and minimap views.
 for(let i=0;i<36000;i++){
   const x=(rand()-.5)*12000,y=(rand()-.5)*12000,kind=biomes.at(x,y);
   if(kind==='forest')continue;
   const palette=regionalColors[kind],snow=kind==='snow',marsh=kind==='marsh';
   at(x,y,.5+rand()*.82,(rand()-.5)*.8);
   if(i%6===0){
     c.scale(1,marsh?.68:.38);
     poly(ring(7,95,80),palette[i%12?3:4]+'70')
   }else if(i%9===0&&!marsh){
     const length=49+rand()*65;
     for(let j=0;j<3;j++){
       const w=length-j*18;
       line([-w,j*12,w*-.42,j*12-9,0,j*12-12,w*.42,j*12-9,w,j*12],palette[3],5);
       line([-w*.7,j*12-10,0,j*12-16,w*.7,j*12-10],palette[4],3)
     }
   }else if(i%7===0){
     if(marsh){
       oval(0,1,39,22,'#345e4b');oval(-3,-2,32,17,'#426e60');
       line([-17,-6,-2,-7],'#78a076',3);cattails(21,-2,.85)
     }else if(snow){
       oval(0,3,22,12,'#8ebad7');oval(-3,-2,20,11,'#f3fcff');oval(20,1,9,6,'#fff')
     }else if(i%5===0)succulent(0,0,.8);
     else{
       poly([-13,6,-9,-5,2,-10,15,-2,10,7],'#bb713e');
       poly([-9,-5,2,-10,15,-2,1,1],'#f4cf79');dot(-18,10,5,'#c58148')
     }
   }else if(marsh&&i%4===0)tuft(0,0,1.4,'#a1be51');
   else{
     for(let j=0;j<3;j++)oval(j*11,rand()*13,rand()*6+1,2.7,palette[rand()<.52?4:5]+'90')
   }
   end()
 }
}
function regionTree(t){
 const seed=t.id+32,kind=t.biome;
 if(kind==='snow'){
   shadow(66,62,15);
   for(let j=0;j<3;j++){
     const r=73-j*17,a=seed*.4+j*.26;
     poly(ring(8,r,r*.66,a),['#255367','#35787d','#428c8d'][j],'#24455a',4);
     poly(ring(8,r-14,(r-14)*.79,a),'#abd5ef','#577f9d',2);
     at(-2,-4);poly(ring(8,r-18,(r-18)*.78,a),'#f4fdff');end();
     for(let i=0;i<8;i+=2){
       at(0,0,1,a+i*Math.PI/4);oval(r-17,0,9,7,'#e7f8ff');end()
     }
   }
   poly(ring(7,22,14,seed),'#579297','#275466',2);poly(ring(7,15,12,seed),'#f8feff');return
 }
 if(kind==='desert'){
   shadow(63,57,14);
   dot(0,0,27,'#ab5933',brown,4);
   at(0,0,1,seed*2.39);
   for(let j=0;j<9;j++){
     c.rotate(TAU/9);
     const l=j%2?70:84;
     poly([-11,-7,-18,-32,-12,-53,-3,-47,-8,-60,2,-l,16,-53,8,-54,19,-41,18,-20,8,-4],j%2?'#44965d':'#3b8763','#2a513c',3.3);
     poly([-11,-9,-14,-32,-10,-43,-2,-39,-5,-59,1,-l+9,3,-24],j%2?'#b0d64c':'#94c351');
     line([0,-5,1,-60],'#447440',2.4)
   }
   for(let i=0;i<3;i++){c.rotate(TAU/3);dot(0,-11,10,'#b76732',brown,2.6);dot(-3,-14,4,'#ffc460')}
   end();return
 }
 shadow(71,62,11);at(0,0,1,seed*1.17);
 for(let i=0;i<8;i++){
   c.rotate(TAU/8);
   line([0,0,4,-47,-14,-75],ink,11);line([0,0,4,-47,-14,-75],'#865631',6);
   line([2,-32,23,-60],'#573b2c',7)
 }
 for(let i=0;i<7;i++){
   c.rotate(TAU/7);
   at(0,-39,.85+(i%3)*.07,i);
   poly(ring(8,41,34),'#275c47','#1b4037',3.5);
   poly(ring(8,33,27),i%2?'#4c9251':'#609947');
   for(let j=0;j<4;j++){c.rotate(1.57);oval(-6,-19,4,10,'#91bd4e',null,0,.7)}
   end()
 }
 poly(ring(8,43,33),'#77ad43','#2e6241',3);poly(ring(7,27,22),'#96c24f');end();
 for(const x of [-43,-29,16,25,42]){
   const y=55+Math.cos(x+seed)*12;
   line([x,28,x-3,y,x+2,y+7],'#2d5837',6);
   line([x,29,x-3,y],'#91bb42',3)
 }
}
function regionAnimal(m){
 const croc=m.species==='croc',walk=Math.sin(m.id+T*9);
 at(m.x,m.y,1,m.angle);shadow(croc?48:32,24,7);
 if(m.hit>0)c.globalAlpha=.6;
 if(croc){
   const bend=walk*6;
   poly([-12,-16,-41,-13,-74,bend,-41,12,-12,16],'#659647',ink,3);
   for(const d of [-1,1])for(const x of [-19,15]){
     at(x,d*17,1,d*walk*.29);
     oval(-3,4*d,11,7,'#96b748',ink,3);line([-8,d*6,-12,d*11],ink,2.6);end()
   }
   oval(-7,0,32,21,'#57853c',ink,3.3);
   for(let i=-4;i<=2;i++)for(let d of [-1,1]){
     const x=i*9-6;poly([x,d*4,x+7,d*8,x,d*11,x-3,d*7],i%2?'#91b548':'#adc951')
   }
   poly([9,-9,16,-20,32,-14,51,-11,56,-6,56,6,51,11,32,14,16,20,9,9],'#85ab43',ink,3.3);
   for(const d of [-1,1]){
     for(const x of [32,42,49])poly([x-3,10*d,x+1,16*d,x+4,10*d],'#fff4cd',ink,1.4);
     dot(23,11*d,6,'#ffcf45',ink,2.4);oval(24,11*d,1.8,4,ink);dot(49,4*d,2,ink)
   }
 }else{
   for(const d of [-1,1]){
     for(let j=-1;j<2;j++)line([j*9,8*d,j*12+4*walk,19*d,j*12-6,25*d],ink,4);
     at(22,d*21,1,d*(.25+walk*.16));
     line([-17,-7*d,0,0],ink,8);
     poly([-10,-6,1,-11,17,-7,7,-1,18,6,5,10,-8,8],'#ce4e2e',ink,3);
     line([-4,-5,4,-6],'#ffae43',3);end()
   }
   oval(-4,0,22,14,'#713544',ink,3);
   for(let j=0;j<4;j++)oval(j*8-16,0,6,12-j,'#c5623e',ink,2);
   for(let j=0;j<6;j++)dot(-22-Math.sin(j*.6)*15,-j*4+walk*j,7-j*.42,'#9b4240',ink,2.3);
   at(-24,-20+walk*5);poly([-8,-5,3,-9,15,2,3,0,-5,7],'#fa893e',ink,2.4);end();
   for(const d of [-1,1])dot(12,5*d,3,'#ffdf55',ink,1.6)
 }
 end()
}
function biomeWeather(p){
 const kind=Forest.landscape.biomes.at(p.x,p.y);
 if(kind==='forest')return;
 const snow=kind==='snow',marsh=kind==='marsh';
 const count=Math.ceil(Math.min(W*H,2400000)*(graphics==='fast'?.4:1)/(marsh?27000:snow?8100:29000));
 for(let i=0;i<count;i++){
   const offset=i*377.53,period=W+100;
   const x=((offset+T*(marsh?5:snow?20:161)-p.x*Z+Math.sin(T+i)*13)%period+period)%period-50;
   const y=((i*141.67+T*(snow?41:0)+10*Math.sin(i*.59+T*1.7)-p.y*Z)%(H+60)+H+60)%(H+60)-30;
   if(snow)dot(x,y,1+i%3,'#ffffffcd');
   else if(marsh){
     if(Math.sin(T*2.6+i)>.1){dot(x,y,9,'#caff5338');dot(x,y,3,'#fbff94')}
   }else line([x-22,y+3,x,y,x+31,y],'#fff1c455',2)
 }
}
