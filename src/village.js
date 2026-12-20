'use strict';
let hamlet;
function villagePole(x,y,u,v,w=7){
 line([x,y,u,v],brown,w+3);
 line([x,y,u,v],'#98603b',w);
 line([x-1,y-1,u-1,v-1],'#d49556',w*.35)
}
function ropeTie(x,y,a=0){
 at(x,y,1,a);
 for(let i=-1;i<=1;i++)line([-6,i*3+1,6,i*3-1],'#f4cb83',2);
 end()
}
function hutFrame(){
 for(const d of [-1,1])villagePole(-d*11,-73,d*12,-34);
 villagePole(2,-79,-2,-41);
 ropeTie(0,-55)
}
function reedHut(x,y,i,rand,h){
 const {angle,k}=h,straw=[['#b57537','#dca04b','#efbe62'],['#977139','#ba9146','#dcb661'],['#a05a2e','#bf753a','#e39651']][i%3];
 at(x,y,k,angle);
 oval(5,18,77,59,'#452e2366');
 oval(0,51,48,18,'#73431f66');
 poly([-58,-6,57,-6,54,46,32,58,-32,58,-55,46],'#855133',brown,4);
 for(let j=-5;j<=5;j++){
   const h=57-j*j*.45;
   line([j*10,8,j*10,h-3],brown,3);
   line([j*10+3,18,j*10+3,h-6],'#bf8151',3)
 }
 // Each tier ends in an uneven fringe of reeds.
 for(let tier=0;tier<3;tier++){
   const r=[73,58,39][tier],top=-54-tier*2,depth=[87,61,36][tier];
   const edge=[-9,top,10,top],n=[24,19,13][tier];
   for(let j=n;j>=0;j--){
     const t=2*j/n-1;
     const u=t*r,v=top+depth-(18-tier*5)*t*t+rand()*6;
     edge.push(u,v,u-r/n*.7,v-4-rand()*3)
   }
   poly(edge,straw[tier],brown,3.2);
   for(let j=2;j<edge.length/2-2;j+=2){
     const u=edge[j*2],v=edge[j*2+1],f=.58+rand()*.23;
     line([u*f,top+(v-top)*f,u,v-4],'#77402588',2);
     line([u*.84-3,top+(v-top)*.84,u-3,v-6],'#ffdf89aa',2.4)
   }
 }
 hutFrame();
 poly([-24,57,-15,21,0,10,16,22,24,57],'#352520',brown,3);
 for(const d of [-1,1]){
   villagePole(0,11,d*24,59,6);
   ropeTie(d*20,49,-d*.42)
 }
 poly([-28,27,0,5,28,27,15,24,0,17,-16,26],'#ae4430',brown,2.4);
 line([-9,17,0,11,10,17],'#ffda88',2);
 end()
}
function hideTent(x,y,h){
 at(x,y,h.k,h.angle);
 oval(4,23,80,54,'#452e2366');
 poly([-72,43,-9,-55,8,-54,72,45,38,61,-38,61],'#ba7340',brown,4);
 poly([-71,43,-8,-55,0,-55,-33,58],'#ebbb79',brown,2);
 poly([-34,59,-5,-54,7,-54,38,60],'#ffda94',brown,2);
 for(const d of [-1,1]){
   at(0,0);c.scale(d,1);
   villagePole(7,-53,73,48,5);
   line([21,8,33,1,44,10,53,7],'#9c3d2c',5);
   line([24,19,34,11,45,20,56,16],'#9c3d2c',3);
   for(let j=0;j<4;j++)line([7+j*3,-19+j*10,15+j*3,-22+j*10],brown,2);
   end()
 }
 poly([-22,60,0,0,23,60],'#372723',brown,3);
 poly([0,0,-20,59,-33,51],'#cf8e54',brown,2);
 poly([0,0,22,60,34,54],'#e7ab63',brown,2);
 poly([0,-34,8,-24,0,-13,-8,-24],'#9c3d2c');
 hutFrame();end()
}
 
function fishRack(){
 at(132,48,1,-.1);
 oval(2,7,49,10,'#50331f44');
 for(const d of [-1,1])villagePole(36*d,8,33*d,-43,6);
 villagePole(-42,-33,43,-33,5);
 for(const d of [-1,1])ropeTie(33*d,-33,.6);
 for(let i=-1;i<=1;i++){
   at(20*i,-32,1,i*.12);
   line([0,0,0,11],brown,2);
   poly([-6,5,0,7,6,5,1,13,6,20,5,28,0,31,-6,26,-6,20,-2,13],'#9ab6ae',brown,2);
   line([-3,19,-3,25],'#ffedd0',2.6);dot(2,26,1.6,ink);end()
 }
 end()
}
function campPot(x,y,k){
 at(x,y,k);oval(2,7,15,10,'#54362755');
 dot(0,0,13,'#b35b38',brown,2.5);
 line([-11,1,-5,6,0,2,6,6,11,1],'#edb36f',2.5);
 oval(0,-8,10,6,'#4e3028',brown,4);
 oval(0,-8,10,6,null,'#e29a60',2);end()
}
function villager(x,y,angle,color,merchant=false,g=null){
 at(x,y);shadow(33,27,6);c.rotate(angle);
 humanBody(g&&g.walk?Math.sin(g.walk)*.55:0,color);
 if(g){
   const attack=Math.sin(Math.PI*(g.swing||0)/.27);
   if(g.weapon===8){
     at(32-attack*6,1,1);bow(false);end()
   }else{
     at(26+attack*27,22,1.26,Math.PI/2-.16);extraArt(27);end();
     at(17,-24,.66,Math.PI/2);shield(false);end()
   }
 }
 for(const side of [-1,1])dot(15,side*24,10,'#ffbe80',ink,3.4);
 head(color);
 if(merchant){dot(-4,0,7,'#ffd957',ink,2);dot(-4,0,3.5,'#39e1c8')}
 end()
}
function tradingPost(){
 at(0,-55);
 oval(2,5,77,43,'#56372155');
 for(const d of [-1,1])villagePole(57*d,41,51*d,-81,8);
 at(0,-9);
 villagePole(-60,-62,61,-63);
 poly([-53,-67,-24,-61,18,-60,54,-66,63,-29,49,-34,36,-26,18,-31,5,-27,-12,-30,-44,-26,-55,-33,-65,-29],'#cb8249',brown,3);
 poly([-51,-64,-14,-58,17,-58,52,-63,57,-38,30,-43,12,-38,-14,-42,-58,-36],'#e9b873');
 for(const d of [-1,1]){
   ropeTie(d*52,-63,.2*d);
   line([d*16,-46,d*28,-53,d*40,-46],'#a9422d',4);
   dot(d*28,-45,2.4,'#a9422d')
 }
 poly([0,-58,12,-46,0,-34,-12,-46],'#a9422d');dot(0,-46,4,'#ffe39e');
 end();
 villager(0,-4,Math.PI/2,'#a2392b',true);
 at(0,9);
 for(let i=0;i<2;i++)villagePole(-59,20+i*13,57,19+i*13,12);
 for(const d of [-1,1])ropeTie(51*d,26,1.52);
 poly([-44,12,-14,12,-13,40,-43,41],'#963d2a',brown,2);
 at(-29,21,.78);parchment();end();
 for(let i=0;i<3;i++){at(17+i*10,20-i%2*7,.46);coin();end()}
 end();end()
}
function villageClearing(rand){
 for(let i=0;i<30;i++)oval(0,0,419-4*i,346-3*i,'#b3884110');
 for(const h of Forest.huts){
   const x=h.x-Forest.village.x,y=h.y-Forest.village.y;
   for(let j=0;j<12;j++)oval(x,y+14,105-3*j,95-3*j,'#d0995722');
   line([x,y+40,x*.65,y*.55+48,0,25],'#dba86992',43)
 }
 for(const side of [-1,1])for(let i=0;i<74;i++){
   const t=i/74,r=34-22*t;
   c.globalAlpha=1-t**3;
   oval(side*t*399,9+Math.sin(t*7)*17*side,13+rand()*12,r+rand()*9,'#daac6b');
   oval(Math.sin(t*7)*19-13,t*340*side,r+rand()*14,14,'#daac6b')
 }
 c.globalAlpha=1;
 for(let i=0;i<16;i++)oval(-9,8,172-i*5,126-i*3,'#daac6b33');
 for(let i=0;i<590;i++){
   const x=rand()*691-346,y=rand()*526-263;
   if(i%6===0&&Math.abs(x)>100&&Math.abs(y)>35)tuft(x,y,.9,'#667938');
   else oval(x,y,2+rand()*5,2,rand()>.5?'#ffeeaf62':'#6c4d2233')
 }
}
function drawPalisade(v,rand){
 for(const t of Forest.town.palisade){
   const n=Math.max(2,Math.round(t.len/15)),step=t.len/n;
   at(t.a.x-v.x,t.a.y-v.y,1,Math.atan2(t.ny,t.nx));
   line([0,5,t.len,5],'#46271f55',26);
   line([0,0,t.len,0],'#452e25',18);
   for(let j=0;j<=n;j++){
     const x=j*step,r=(j===0||!(j%4)||j===n)?12:9;
     const a=rand()*TAU;
     at(x,rand()*3-1.5,1,a);
     poly(ring(9,r,r*.94),'#925232','#402b25',2.4);
     dot(0,0,r-2,'#d58a48');dot(0,0,r-4,'#efb96b','#b46d3b',1.25);
     line([0,0,r-2,2],'#a9663b',1.4);
     if(r>10){dot(0,0,3,'#d08c49');line([-5,-5,-2,-3],'#ffe19a',1.5)}
     end()
   }
   end()
 }
 for(const i of [-1,1])for(const j of [-1,1]){
   for(const [x,y] of [[83*i,330*j],[388*i,75*j]]){
     at(x,y);
     dot(0,0,15,'#653923',brown,3);dot(0,0,11,'#cc8d56','#f3c079',2);
     poly([-8,-7,8,-7,7,5,0,12,-7,5],'#b6422e',brown,2);
     poly([-4,0,0,-5,4,0,0,6],'#ffe490');end()
   }
 }
}
const hutSprites=new WeakMap();
function hutInterior(h,i){
 at(0,0,1,h.angle);
 const floor=h.floor.flat();
 poly(floor,'#67422d',brown,8);
 c.save();c.clip();
 for(let j=0;j<16;j++){
   const y=-88+j*11;
   box(-88,y,176,11,0,j%2?'#b47a4b':'#9e693f','#6c442a',1);
   line([-60,y+2,58,y+2],'#ffc78077',1.3);
   const x=j*27%70-35;line([x,y,x,y+11],brown,1.3)
 }
 const colors=['#a34632','#25666c','#813f50','#46724a','#944327','#386379'];
 box(-33,-23,66,61,2,colors[i],'#4c3027',2);
 box(-29,-19,58,53,2,null,'#ecb761',1.5);
 for(const d of [-1,1])for(let x=-22;x<=22;x+=11)poly([x-4,9+20*d,x,3+20*d,x+4,9+20*d,x,14+20*d],'#ffda80');
 // Rolled bedding, chest, lamp and supplies along the inner wall.
 at(-23,-51,.91);box(-29,-10,58,20,5,'#613c2c',brown,3);
 box(-26,-13,52,19,4,'#e1bf85',brown,2);
 for(const x of [-14,16])line([x,-12,x,5],'#885334',4);
 end();
 at(32,-48,.84);
 if(i%2){campPot(-4,0,1.2);campPot(13,10,.88)}
 else{box(-20,-14,40,28,4,'#b86a36',brown,3);line([-19,-3,19,-3],brown,3);box(-5,-6,9,10,1,'#ffcb59',brown,2)}
 end();
 at(55,18,.84,i*.14);
 campPot(0,0,1.22);
 for(let j=0;j<5;j++)dot(9*Math.cos(j*2.39),-7+5*Math.sin(j*2.39),5,i%2?'#7473da':'#da923d',brown,1.4);
 end();
 c.restore();
 line(floor,brown,9);line(floor,'#d49659',4);
 for(const [x,y] of h.floor)dot(x,y,5,'#edae64',brown,2);
 for(const d of [-1,1])dot(45*d,56*h.k,6,'#ffd392',brown,2);
 at(-55,27);dot(0,0,8,'#743b26',brown,2);dot(0,0,5,'#ffbf35');dot(0,0,3,'#fff5b2');end();
 end()
}
function drawVillage(time,watch,me,cryptOpen){
 const v=Forest.village;
 const fx=Forest.town.fire.x-v.x,fy=Forest.town.fire.y-v.y;
 if(!hamlet)hamlet=offscreen(896,750,()=>{
   at(448,375);
   const rand=rng(404);
   villageClearing(rand);
   for(const [x,y,a] of [[-211,-72,-.07],[211,-72,.07],[-253,169,.055],[253,169,-.055],[-109,281,-.055],[109,281,.055]]){
     at(x,y,1,a);
     box(-34,-14,68,28,2,'#aa5134','#603a27',2);
     for(const side of [-1,1]){
       line([-33,side*10,33,side*10],'#e1a060',2);
       for(let j=-11;j<=11;j+=4)line([side*33,j,side*39,j+1],'#efd381',2)
     }
     for(const dx of [-20,0,20])poly([dx-7,0,dx,-6,dx+7,0,dx,6],'#f6d486');
     end()
   }
   drawPalisade(v,rand);
   for(const [x,y,a] of [[-110,-119,.1],[227,-22,-.2],[-187,162,.25]]){
     at(x,y,.86,a);
     for(const [u,w] of [[-9,5],[11,8],[0,-4]]){at(u,w);log();end()}
     end()
   }
   for(const args of [[-79,-39,1],[78,-57,1.2],[96,-39,.8],[174,149,1],[-240,10,.9],[-113,-67,.8]])campPot(...args);
   fishRack();
   tradingPost();
   at(fx,fy);
   oval(0,4,43,32,'#6a432f55');
   oval(0,0,31,23,'#4e3429',brown,3);
   for(let j=0;j<11;j++){
     const a=j*TAU/11;
     at(31*Math.cos(a),23*Math.sin(a),.31+rand()*.07,a);
     rock();end()
   }
   for(const a of [-.08,1.2]){at(0,2,1.1,a);log();end()}
   end();end()
 });
 at(v.x,v.y);
 c.drawImage(hamlet,-448,-375);
 const room=Forest.town.room(me);
 Forest.huts.forEach((h,i)=>{
   at(h.x-v.x,h.y-v.y);
   if(h===room)hutInterior(h,i);
   else{
     if(!hutSprites.has(h))hutSprites.set(h,offscreen(260,260,()=>{
       if(h.tent)hideTent(130,130,h);
       else reedHut(130,130,i,rng(404+7*i),h)
     }));
     c.drawImage(hutSprites.get(h),-130,-130)
   }
   end()
 });
 for(let j=0;j<5;j++){
   const f=(time*.35+j*.2)%1;
   c.globalAlpha=.42*(1-f);
   dot(fx+f*22+5*Math.sin(time+6*f),fy-31-62*f,5+f*10,'#fcf2d6')
 }
 c.globalAlpha=1;
 embers(fx,fy,1.2);
 for(const g of watch||[]){
   const color=['#248990','#c85437','#4d89b1','#be663d','#398575','#9c5194','#588144','#c04a38'][g.post];
   villager(g.x-v.x,g.y-v.y,g.angle,color,false,g);
   if(g.post===Forest.town.bounty.post&&me.lordQuest!=='done'){
     const ready=cryptOpen;
     const hue=ready?'#79f8a8':me.lordQuest?'#fff5cf':'#ffce42';
     at(g.x-v.x,g.y-v.y-57+Math.sin(time*3)*2);
     poly([-6,12,0,20,6,12],hue,ink,3);
     dot(0,0,15,hue,ink,3);
     label(ready||me.lordQuest?'?':'!',0,0,22,ink,'center',0);
     if(dist(me,g)<180)label('Strażnik',0,-30,15,'#ffe398','center',4);
     end()
   }
 }
 label('Kupiec',0,-153,17,'#ffe398','center',4);
 at(0,-180+Math.sin(T*3)*3,.86);coin();end();end()
}
