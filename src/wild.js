'use strict';
function extraArt(key){
 if(key>=37&&key<=40)return sagaWeapon(key);
 if(key===27||key===30||key===34){
   const spear=key===27,magic=key===34;
   if(magic)dot(0,-12,20,'#49e5aa36');
   line([0,spear?31:20,0,-13],ink,9);line([0,spear?31:20,0,-13],'#ba6c35',4);
   const w=spear?6:9;
   poly([-w,0,-w+2,-19,0,-31,w-2,-19,w,0,0,5],magic?'#37c59d':'#94adbf',ink,3);
   poly([0,-27,w-3,-17,w-2,0,0,1],magic?'#acffdb':'#e5f7ff');
   if(!spear){box(-15,0,30,7,3,'#ebac50',ink,2.4);dot(0,4,5,magic?'#aaffdb':'#ef724d',ink,2)}
   else line([-4,6,4,4,-4,10,4,8],'#f2ce89',2)
 }else if(key===28){
   for(const x of [-11,9]){
     at(x,0,1,.08);box(-7,-16,15,29,3,'#9b5931',ink,3);box(-8,6,20,12,4,'#c67b3e',ink,3);
     box(-10,-19,20,8,2,'#efc390',ink,2.5);line([-5,-5,6,-5],'#ffd47d',3);end()
   }
 }else if(key===29){
   box(-17,11,34,8,2,'#838894',ink,3);
   poly([-27,-14,23,-14,23,-3,10,0,6,11,-7,11,-9,-3,-18,-5],'#66707d',ink,3);
   line([-23,-11,19,-11],'#cadce3',4)
 }else if(key===31){
   dot(0,-1,18,'#7289a2',ink,3);
   box(-20,-3,40,9,3,'#c8dbe2',ink,3);
   poly([-4,-4,-1,-18,4,-4,3,14,0,18,-4,14],'#f3bf58',ink,2);
   line([-13,6,-12,16, -9,13],'#7a8eac',5);line([13,6,12,16,9,13],'#7a8eac',5)
 }else if(key===32){pickaxe();line([-15,-11,-7,-16,5,-18,15,-16],'#58faff',4)}
 else if(key===33){
   oval(0,-6,16,18,null,ink,6);oval(0,-6,16,18,null,'#ffb747',3);
   poly([0,2,12,13,0,26,-12,13],'#ffd264',ink,3);poly([0,6,7,13,0,21,-7,13],'#158e82');dot(1,11,3,'#afffe6')
 }
}
function rareStock(type){
 if(type===20||type===21){oreIcon(type);return}
 if(type===16||type===17){
   at(0,0,1,-.53);box(-15,-10,30,20,3,type===16?'#8f4928':'#cd9041',ink,2.5);
   line([-12,-5,7,-5,-2,0,8,1],'#ffda967d',2);
   oval(12,0,6,10,'#ffdf95',ink,2.5);oval(12,0,3,5,null,'#b66b31',1.8);end()
 }else if(type===18){
   poly([-14,-14,-7,-10,6,-10,14,-16,17,-8,12,1,16,12,8,16,0,11,-10,16,-16,11,-11,1,-17,-8],'#cd7e42',ink,2.6);
   line([-8,-5,0,-3,7,-6],'#ffca78',2.4)
 }else{
   dot(0,0,17,'#44e5ac40');poly([-13,4,-6,-10,-6,-3,4,-17,13,3,8,13,-6,15],'#35d396',ink,2.5);dot(0,5,6,'#bcffcd')
 }
}
function wildGround(rand,coord){
 for(let i=0;i<2300;i++){
   const x=coord(),y=coord();
   if(Math.hypot(x,y)<465||Ruins.inFort({x,y},80)||Forest.inVillage({x,y},60)||dist({x,y},Ruins.cemetery)<430)continue;
   at(x,y,.76+rand()*.65,rand()*6.28);
   if(i%11===0){end();continue} // Fallen trees are now harvestable terrain.
   if(i%7===0){
     dot(0,2,17,'#573822');dot(0,0,14,'#dc9f51',brown,3);dot(0,0,8,null,'#b36933',2)
   }else if(i%3===0){
     for(const [a,b,k] of [[-8,3,1],[9,9,.63]]){
       at(a,b,k);dot(0,3,10,'#4e652d80');dot(0,3,7,'#fff2bb','#67482f',2);
       oval(0,-3,10,8,'#df5634','#713d2f',2);dot(-4,-5,2,'#ffe9bd');dot(4,-2,2,'#ffe9bd');end()
     }
   }else{
     for(let j=0;j<6;j++){c.rotate(1.047);oval(0,7,3,9,j%2?'#509746':'#5fa443')}
     if(i%5===0){dot(0,0,6,'#fff6b3');dot(0,0,3,'#ff9b34')}
   }
   end()
 }
}
function fallenTree(t,v){
 at(0,0,1,t.angle);
 const snowy=t.biome==='snow',marsh=t.biome==='marsh';
 line([-33,6,36,6],'#2436234f',28);
 line([-14,-5,-4,-21],brown,10);line([-14,-6,-4,-20],'#be8042',5);
 oval(-4,-21,4,3,'#ffcf7e',brown,2,.52);
 poly([-38,-10,-31,-8,-34,-13,32,-13,35,12,-36,12,-32,7,-42,6,-34,0],marsh?'#76472e':'#8e542d',brown,3.8);
 poly([-33,-9,30,-11,28,-1,-18,-2,-26,1],'#ba773b');
 line([-29,-7,4,-8,12,-6,25,-7],'#e9a458',2.7);
 line([-23,5,-12,3,7,5,17,3,28,5],'#633721',2.5);
 line([-31,9,-14,8],'#c47b3f',2);
 oval(33,0,9,13,'#ffce80',brown,3.7);
 oval(33,0,5,8,null,'#bf7237',2);
 line([34,1,39,7],'#a86332',2);dot(32,-1,1.8,'#ad632e');
 if(snowy){
   line([-29,-9,-18,-11,-5,-10],'#bcdcef',10);
   line([-30,-11,-16,-13,-6,-12],'#f4fcff',7)
 }else{
   poly([-33,5,-29,-3,-23,-4,-21,-9,-13,-7,-13,0,-18,1,-21,6,-28,4],'#668536','#455c31',2);
   line([-26,-1,-22,-2,-20,-5,-16,-5],'#a8c94d',3);
   dot(-11,3,2,'#90ad38')
 }
 if(v){
   poly([2,-12,15,-12,10,-7,13,-4,8,7,6,0,3,-2,6,-6],'#ffda88',brown,2);
   line([7,6,12,10],brown,2);
   for(const [x,y,a] of [[2,-19,.3],[14,20,-.4],[6,17,.6]]){at(x,y,1,a);box(-4,-2,8,4,1,'#ffd57f',brown,1.4);end()}
 }
 end()
}
function damagedNode(t,v){
 const tree=t.type==='oak'||t.type==='pine';
 if(tree){
   const n=t.hp-v.hp;
   at(0,0,1,v.angle||0);
   poly([-45,-3,-30,-7+n,-27+n*5,1,-35,7+n],'#fcd37b',brown,2.6);
   for(let i=0;i<n;i++)box(-40+i*7,12+i%2*4,5,3,1,'#fcdb8f',brown,1);end()
 }else if(t.type!=='berries'){
   for(let j=0;j<t.hp-v.hp;j++){
     at(0,0,1,j*1.65+t.id);line([-2,0,7,9,13,6,23,20],'#3b3440',3);line([6,9,7,16],'#3b3440',2);end()
   }
 }
}
function stump(t,v,time){
 if(v.until>time&&v.until-time<14&&time-v.hit>5){
   at(t.x,t.y,.3+(14-v.until+time)*.046);sprite(t);end();return
 }
 dot(t.x,t.y,18,'#d29651',brown,4);dot(t.x,t.y,10,null,'#b37540',2);
 const u=(time-v.hit)/.8;
 if(!(u>=0&&u<1))return;
 at(t.x,t.y,t.k,v.angle||0);
 c.globalAlpha=Math.min(1,(1-u)*4);
 const d=88*u*u;
 line([0,0,d,0],brown,20);line([0,0,d,0],'#bc773c',13);
 at(d,0,1-u*.31,u*.34);sprite(t);end();
 for(let i=0;i<10;i++)dot(d+Math.cos(i*13)*u*85,Math.sin(i*17)*u*76,5,'#72b648',leaf,1);
 end()
}
const dropIcons=new Map();
function drawLoot(t){
 const key=t.kind+t.type,u=clamp((s.time-t.t)/.32,0,1),x=t.fromX+(t.x-t.fromX)*u,y=t.fromY+(t.y-t.fromY)*u;
 if(!dropIcons.has(key))dropIcons.set(key,t.kind==='gear'?planIcon(t.type):stockIcon(t.type));
 at(x,y);oval(0,4,16,7,'#172a2180');c.translate(0,-5-Math.sin(u*Math.PI)*29+Math.sin(T*3+t.id)*2);
 dot(0,0,18,'#fff1a955',Trail.colors[t.stats?.tier]||'#ffe88c',2);c.drawImage(dropIcons.get(key),-16,-16,32,32);
 if(t.n>1)label('×'+t.n,13,15,12,'#fff','center',3);end()
}
