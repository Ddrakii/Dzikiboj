'use strict';
function beastBody(i){
 const palette=[['#6c3727','#a45a33','#edac60'],['#295442','#4a9261','#c6e654'],['#226398','#62b9dd','#dbfcff'],['#803526','#c75129','#ffa04b']][i];
 const [dark,mid,light]=palette;
 shadow(55,43,9);
 if(i===3){
   for(let j=0;j<6;j++){
     at(-34-j*9,-3-j*j*1.9,1-j*.055,-j*.2);
     oval(0,0,15,12,j%2?dark:mid,ink,3);line([-5,-5,2,-7,7,-4],light,3);end()
   }
   poly([-84,-59,-67,-73,-45,-65,-63,-61,-70,-46],light,ink,3)
 }
 for(const d of [-1,1]){
   if(i===3)for(let j=0;j<3;j++){
     const x=-29+j*17;
     line([x,21*d,x-11,46*d,x,55*d],ink,10);line([x,21*d,x-11,46*d,x,54*d],mid,5)
   }
   at(15,d*35,1,d*.24);
   oval(0,0,32,17,dark,ink,4);
   oval(14,0,23,17,mid,ink,3);
   if(i===3)poly([15,-15,41,-18,58,-6,39,-6,30,1,55,7,40,17,14,14],light,ink,3);
   else for(let j=-1;j<2;j++)poly([27,9*j-4,44-Math.abs(j)*4,9*j,27,9*j+5],i===2?light:'#fff1c0',ink,2.4);
   end()
 }
 oval(-8,0,47,37,dark,ink,4);
 oval(-10,0,38,31,mid,dark,3);
 for(let j=-2;j<=2;j++){
   at(-24,0,1,j*.57);
   if(i===1||i===2){
     const x=i===2?-46:-35;
     poly([-8,-10,x,-4,-22,4,-33,17,-3,9],mid,ink,3);
     poly([-9,-6,x+5,-4,-16,1],light)
   }else line([-14,0,-6,2,2,0],light,4);
   end()
 }
 for(const d of [-1,1]){
   if(i===0){dot(9,24*d,13,mid,ink,4);dot(9,24*d,7,dark)}
   if(i===1){dot(31,21*d,16,mid,ink,4);dot(32,22*d,9,light)}
 }
 if(i===2)poly([-6,-25,19,-34,44,-21,48,18,24,34,-8,24],mid,ink,4);
 else oval(23,0,29,25,mid,ink,4);
 if(i===0){oval(40,0,16,17,'#e1ab73',dark,2);oval(49,0,7,10,ink)}
 if(i===1){
   poly([-1,-25,-19,-30,-12,-12,-29,0,-12,12,-19,30,-1,25], '#e8b141',ink,3);
   dot(-8,0,6,'#acff52',ink,2)
 }
 for(const d of [-1,1]){
   line([22,19*d,29,8*d],ink,8);
   line([26,17*d,31,10*d],i===2?'white':'#ffce32',4);
   if(i)poly([37,5*d,57,14*d,41,17*d],light,ink,2.6)
 }
}
function drawBeast(m){
 const i=m.champion,color=Saga.bosses[i][2];
 at(m.x,m.y);
 if(m.castAt){
   if(i===0)dot(0,0,151,'#ff453942','#ffdfae',3);
   if(i===1)dot(m.tx-m.x,m.ty-m.y,83,'#91e45366','#cfff66',3);
   if(i>=2)for(const a of i===2?[-.4,0,.4]:[0]){
     at(0,0,1,m.angle+a);
     box(0,-37,i===2?467:303,74,25,'#ed434451',color,3);end()
   }
 }
 at(0,0,1+(m.castAt?.04:0),m.angle);
 if(m.hit>0)c.globalAlpha=.68;
 beastBody(i);end();
 label(Saga.bosses[i][0],0,-82,16,color,'center',4);gauge(0,-68,119,m.hp/m.max,color);end()
}
function sagaWeapon(k){
 if(k===39){
   line([-19,-32,7,-19,12,0,7,19,-19,32],ink,11);
   line([-19,-32,7,-19,12,0,7,19,-19,32],'#79dcf6',6);
   line([-19,-32,-19,32],'#e1faff',2);
   for(const j of [-1,1])poly([3,18*j,24,26*j,11,9*j],'#aaf4ff',ink,2);
   line([-27,0,28,0],'#ecfaff',3);poly([20,-6,34,0,20,6],'#70d6ff',ink,2);return
 }
 const color=k===37?'#f5544c':k===38?'#76eaff':'#f3bb35';
 line([0,24,0,-20],ink,10);line([0,24,0,-20],'#c4874b',5);
 if(k===37){
   poly([-17,-29,16,-23,27,-32,30,-10,17,0,8,-12,-15,-9],color,ink,3);
   line([27,-24,25,-12,17,-5],'#ffd4ad',3)
 }else{
   poly([-7,3,-8,-16,0,-34,8,-16,7,3],color,ink,3);
   poly([0,-27,4,-15,0,-10,4,-8,-2,0,-1,-10,-4,-9],'#fff4bf');
   if(k===40)for(const d of [-1,1])poly([d*5,-2,d*14,-19,d*17,-9,d*6,7],color,ink,3)
 }
 box(-13,1,26,6,3,'#da9a3e',ink,2);dot(0,5,5,color,ink,2)
}
function sagaSprig(i){
 if(i===1){
   for(let j=0;j<2;j++){
     at(j?9:-6,j?5:-3,j?.72:1);oval(0,8,11,5,'#352b2450');
     box(-4,-2,8,13,3,'#ffe1a0',ink,2);oval(0,-4,12,9,'#984527',ink,2.4);oval(-3,-8,5,2,'#f3a650');end()
   }
   return
 }
 for(let j=0;j<6;j++){
   at(0,0,1,j*1.047);
   poly([0,3,-6,-10,0,-21,6,-10],j%2?'#4b993f':'#9ed957','#28472c',2);
   line([0,-4,0,-13],'#c1df6d',1.3);end()
 }
 if(i===3)return;
 for(const [x,y] of [[-7,1],[7,4],[1,-7]]){
   dot(x,y,6,i===2?'#aa3f92':'#fffdea',i===2?'#422448':'#5f6d29',2);
   dot(x-1,y-1,2.7,i===2?'#ffa1da':'#ffb113')
 }
}
function sagaVial(i){
 const tone=['#f35968','#55d7f0','#f29745','#97e353','#cd87ef'][i];
 dot(0,5,17,'#c0dfea',ink,3);box(-7,-18,14,15,3,'#d7f1ff',ink,3);
 dot(0,6,13,tone);box(-10,-22,20,8,2,'#aa6830',ink,3);oval(-6,2,3,6,'#fff9db');dot(6,10,2,'#fff9db')
}
function sagaTable(){
 shadow(40,27);box(-37,-28,74,56,9,'#764126',ink,4);
 for(let i=0;i<4;i++)box(-34,-25+12*i,68,12,3,i%2?'#c08847':'#bd783f',brown,1.7);
 for(let i=0;i<3;i++){at(-19+i*19,i===1?-6:6,.48);sagaVial(i?i+2:0);end()}
}
function sagaHatch(){
 box(-31,-31,62,62,5,'#4e3426',ink,3);
 for(let j=-2;j<=2;j++)box(j*11-5,-27,11,54,1,'#b87842','#5c321e',2);
 for(const d of [-1,1])box(-26,d*17-4,52,8,2,'#808b9d',ink,2);
 dot(14,0,7,null,ink,4);dot(14,0,7,null,'#e8c175',2)
}
function sagaRuin(t){
 const i=t.kind;
 oval(0,7,88,64,'#523c2644');
 if(i===0){
   for(let j=0;j<7;j++)box(-59,-51+j*15,118,15,2,'#946539','#603720',2);
   for(const [x,y,a] of [[-60,-5,0],[0,-50,1.57],[60,-28,0],[30,37,-1.2]]){
     at(x,y,1,a);box(-8,-33,16,70,3,'#4c352a',ink,3);line([-3,-28,-2,7,4,25],'#96664a',3);end()
   }
 }else if(i===1){
   dot(0,0,66,'#646674',ink,3);dot(0,0,46,'#3b3948');
   for(let j=0;j<14;j++){
     at(0,0,1,j*.34-.58);box(-12,-77,23,24,4,j%3?'#8f9394':'#697180',ink,2.4);
     line([-9,-73,7,-73],'#ccc8b7',3);if(!(j%4))tuft(-4,-64,.7);end()
   }
 }else if(i===2){
   at(-45,-21,.64);hideTent(0,0,{angle:-.22,k:1});end();
   for(let j=0;j<8;j++){at(48+22*Math.cos(j*.785),-16+18*Math.sin(j*.785),.26);rock();end()}
   line([38,-11,56,-23],brown,6);line([40,-22,54,-8],ink,6)
 }else if(i===3){
   at(0,0,1,-.38);
   poly([-89,1,-45,-39,45,-39,89,0,39,41,-56,31],brown,ink,4);
   for(let j=-4;j<=4;j++){const h=32-Math.max(0,Math.abs(j)-2)*8;box(j*16-7,-h,15,h*2,2,j%2?'#b37641':'#946239',brown,2)}
   line([-52,-22,24,34],ink,10);line([-52,-22,24,34],'#b58249',6);
   poly([-51,-20,-15,6,-5,-26,-28,-16],'#e8c484','#523426',3);end()
 }else for(let j=0;j<6;j++)tuft(Math.cos(j)*27,Math.sin(j)*18,1.35);
 at(0,9);
 if(t.open)box(-20,-26,40,17,5,'#8a5c32',ink,3);
 box(-21,-13,42,29,5,'#92552b',ink,3);
 box(-20,-13,40,11,3,t.open?'#342926':'#d99b4d',ink,2);
 for(const d of [-1,1])box(d*13-3,-12,6,26,1,'#e5af55',ink,1.6);
 if(!t.open){box(-5,-6,10,10,2,'#ffd748',ink,2);star(12,-21,8,'#fff0af')}
 end()
}
const sagaColors=['#cb7041','#589b6b','#6189af','#9860a6'];
function sagaTown(p){
 const z=s.saga,v=Forest.village;
 at(v.x,v.y);
 if(z.stage>=3)for(const d of [-1,1])for(const h of [-1,1]){
   at(365*d,h*177,.81);tower();end()
 }
 for(let j=0;j<Math.min(z.stage,2);j++){
   const stall=Forest.town.stalls[j];
   at(stall.x-v.x,stall.y-v.y,.78);
   shadow(55,32,14);
   box(-46,-29,92,60,4,'#814b2e',ink,4);
   for(const d of [-1,1])box(d*35-4,-35,8,72,3,'#eeaa5c',ink,3);
   for(let k=0;k<6;k++)box(-54+18*k,-37,18,42,5,k%2?'#f0ca84':j?'#429c68':'#bf5330',brown,2);
   at(0,17,.6);if(j)sagaVial(3);else hammer();end();end()
 }
 end();
 const room=Forest.town.room(p);
 Saga.people.forEach(([name,h],i)=>{
   const hut=Forest.huts[h],inside=room===hut;
   at(hut.x,hut.y);
   if(inside) villager(0,-38,Math.PI/2,sagaColors[i]);
   const ready=p.saga.quests[i]===1&&Saga.afford(p,Saga.people[i][4])||p.saga.quests[i]===3&&z.bosses.some(t=>t.kind===i&&t.dead);
   const flag=p.saga.quests[i]===4?'':p.saga.quests[i]%2?' ?':' !';
   label(name+flag,0,inside?-85:-43,15,ready?'#8bffb5':'#ffe6a1','center',4);end()
 })
}
function sagaField(p,visible){
 const z=s.saga;
 if(!z||p.cave||Ruins.below(p))return;
 for(const t of z.plants)if(t.at<=s.time&&visible(t)){at(t.x,t.y);sagaSprig(t.kind);end()}
 for(const t of z.ruins)if(visible(t)){
   if(t.kind===4&&!t.open&&dist(t,p)>155){tuft(t.x,t.y,1.3);continue}
   at(t.x,t.y);sagaRuin(t);end()
 }
 for(const t of z.trees)if(visible(t)){
   const size=clamp(1-(t.grown-s.time)/125,.2,1);
   at(t.x,t.y,size);if(size<.38){at(0,0,2.5);sagaSprig(3);end()}else sprite({type:'oak',biome:'forest',id:10});end();
   if(dist(t,p)<140&&t.grown>s.time)label('Dąb · '+Math.ceil(t.grown-s.time)+' s',t.x,t.y-50,14)
 }
 for(const t of z.tables)if(visible(t)){at(t.x,t.y);sagaTable();end()}
 for(const t of z.cellars)if(visible(t)){at(t.x,t.y);sagaHatch();end()}
 for(const t of z.hazards)if(visible(t)){
   const active=s.time>=t.at,color=['#ff7657','#81e352','#7fdffc'][t.kind];
   dot(t.x,t.y,t.r,color+(active?'b0':'47'),color,3);
   if(active)for(let j=0;j<6;j++){
     at(t.x+t.r*.55*Math.cos(j*2.4),t.y+t.r*.55*Math.sin(j*2.4));
     if(t.kind===2)poly([-9,7,0,-28,9,7],'#cefcff','#3197c9',2);
     else dot(0,0,5+Math.sin(j+T*4)*3,color,ink,1);end()
   }
 }
}
function sagaCellar(p){
 const t=s.saga.cellars[p.cellar-1];
 c.fillStyle='#14131e';c.fillRect(0,0,W,H);
 at(W/2,H/2,Math.min(Z,W/450,H/375));
 box(-195,-147,390,294,19,'#4b4352',ink,5);
 for(let i=0;i<12;i++){
   for(const h of [-1,1])box(i*32-192,h*131-14,31,28,5,i%2?'#76697a':'#695d72',ink,3);
   box(-167,-119+20*i,334,20,2,i%2?'#906243':'#815139','#4c3227',2)
 }
 for(const d of [-1,1]){
   for(let j=0;j<3;j++){
     at(d*(140-j*40),-88,.86);box(-21,-21,42,42,4,'#75472b',ink,3);
     line([-17,-17,17,17],'#d09155',6);line([17,-17,-17,17],'#d09155',6);end()
   }
   for(let j=0;j<3;j++){dot(d*143,39*j,18,'#c0894a',ink,3);dot(d*143,39*j,13,null,brown,3)}
   dot(d*176,0,9,'#ffb430',ink,3);amberLight(d*176,0,90,.5)
 }
 at(0,90,.9);sagaHatch();end();
 label('Drabina',0,139,14,'#ffdf97');
 for(const a of Object.values(s.players))if(a.cellar===p.cellar){
   hero({...a,x:a.x-t.x,y:a.y-t.y,mode:0});label(a.name,a.x-t.x,a.y-t.y-50,14)
 }
 end()
}
function sagaIcon(k){
 const n=Number(k.at(-1));
 if(k.startsWith('weapon'))sagaWeapon(n+37);
 else if(k.startsWith('boss')){at(4,0,.49,.5);beastBody(n);end()}
 else if(k.startsWith('npc'))villager(0,0,Math.PI/2,sagaColors[n]);
 else if(k.startsWith('plant')||k==='plant'){at(0,0,1.6);sagaSprig(k==='plant'?3:n);end()}
 else if(k.startsWith('potion')){at(0,0,1.35);sagaVial(n);end()}
 else if(k.startsWith('ruin')){at(0,0,.4);sagaRuin({kind:n});end()}
 else if(k==='tower'||k==='village'){at(0,0,.71);tower();end()}
 else if(k==='table')sagaTable();
 else if(k==='cellar')sagaHatch();
 else if(k==='shop0')hammer();
 else if(k==='shop1')sagaVial(3);
 else if(n===0)extraArt(31);
 else if(n===1)ironPlate();
 else if(n===2){for(const d of [-1,1])box(d*11-10,-24,20,53,5,'#487295',ink,3);box(-21,-24,42,13,3,'#87512e',ink,3)}
 else if(n===3)extraArt(28);
 else for(const d of [-1,1]){at(d*13,0,1,d*.2);box(-11,-15,22,32,7,'#ac6b3f',ink,3);box(-12,10,24,11,3,'#eeae50',ink,3);end()}
}
function sagaSky(p){
 if(!s.saga||p.cave||Ruins.below(p)||!Saga.moon(s.time))return;
 c.fillStyle='#be1a2a27';c.fillRect(0,0,W,H);
 at(W/2,H<560?85:106,.85);
 for(let j=4;j>0;j--)dot(0,0,20+j*7,'#ff2b2416');
 dot(0,0,22,'#ec5339','#481b32',3);
 dot(6,-6,6,'#b52e30');dot(-9,6,4,'#bd3734');dot(9,11,3,'#bf3137');end()
}
