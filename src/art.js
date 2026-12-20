"use strict";
const canvas=document.querySelector('#world');
let c=canvas.getContext('2d'),W,H,D,Z,T=0;
const {rng,camp,size,items,clamp,dist}=Forest;
const TAU=Math.PI*2,ink='#2b2929',brown='#54382a',leaf='#284b35';
function at(x,y,k=1,a=0){c.save();c.translate(x,y);c.scale(k,k);if(a)c.rotate(a)}
function end(){c.restore()}
function paint(f,b,w=3){
 if(f){c.fillStyle=f;c.fill()}
 if(b){c.lineWidth=w;c.strokeStyle=b;c.stroke()}
}
function oval(x,y,r,h,f,b,w,a=0){
 c.beginPath();c.ellipse(x,y,r,h,a,0,TAU);paint(f,b,w)
}
function dot(x,y,r,f,b,w){oval(x,y,r,r,f,b,w)}
function line(points,b,w=3,f=null){
 c.beginPath();c.moveTo(points[0],points[1]);
 for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
 if(f)c.closePath();paint(f,b,w)
}
function poly(points,f,b,w){line(points,b,w,f)}
function box(x,y,w,h,r,f,b,t){c.beginPath();c.roundRect(x,y,w,h,r);paint(f,b,t)}
function label(str,x,y,px,color='#fff9dc',align='center',border=3){
 c.font='900 '+px+'px "Segoe UI",sans-serif';c.textAlign=align;c.textBaseline='middle';
 if(border){c.strokeStyle='#282328';c.lineWidth=border;c.strokeText(str,x,y)}
 c.fillStyle=color;c.fillText(str,x,y)
}
function shadow(w,h,y=14){oval(3,y,w,h,'#25482e44')}
function star(x,y,r,f){
 poly([x,y-r,x+r*.23,y-r*.23,x+r*.86,y,x+r*.23,y+r*.24,x,y+r,x-r*.23,y+r*.24,x-r*.86,y,x-r*.23,y-r*.23],f)
}
function berries(){
 oval(6,-13,12,5,'#90d348',leaf,2,-.6);
 oval(-6,-12,10,5,'#60b449',leaf,2,.56);
 for(const [x,y] of [[-8,-2],[7,-3],[0,9]]){
   dot(x,y,9.5,'#4843ab','#211e47',2.4);dot(x-1,y-2,7,'#7972e5');
   dot(x-4,y-4,2.4,'#dcd6ff');dot(x+3,y+1,2.3,'#433792')
 }
}
function log(){
 at(0,0,1,-.55);
 box(-17,-10,33,20,6,'#a35229',ink,2.6);
 line([-12,-6,11,-6],'#ee994b',4);line([-14,4,13,4],'#763c27',3);
 oval(12,0,7,10,'#ffd182',ink,2.6);oval(12,0,3,5,null,'#a55d32',1.8);
 line([-4,-6,-6,-14,-2,-15,2,-9],ink,2,'#b97542');end()
}
function gem(){
 poly([-16,5,-11,-7,0,-16,12,-10,16,6,9,13,-10,13],'#808799',ink,2.8);
 poly([-14,4,-10,-6,0,-14,10,-9,3,-2,-4,-1],'#e1e6e3');
 poly([-13,6,-4,0,3,-1,6,10,-8,11],'#b4bec9')
}
function coin(){
 dot(0,0,15,'#e28a25',ink,2.8);dot(0,-1,12,'#ffde52','#ffef95',2);dot(0,0,8,'#ffbd27','#d27823',2);star(0,0,7,'#fff291')
}
const orePalette={
 3:['#b35b14','#f8ac22','#ffdc51','#fff9bd'],
 4:['#121522','#2b3245','#48546a','#bac7db'],
 5:['#78352d','#ba583d','#eb8b59','#ffd4a2'],
 20:['#363279','#7364cd','#b0affa','#f6ebff'],
 21:['#80253b','#d22447','#ff5870','#fff3b7'],
 6:['#11769b','#14bbc4','#53ebda','#d5fff3']
};
function oreShard(slot){
 const [dark,mid,light,shine]=orePalette[slot];
 if(slot===6||slot===21){
   poly([-7,10,-8,-6,0,-17,8,-6,7,10,0,14],dark,'#122231',2);
   poly([-6,9,-7,-6,0,-15,2,-5,0,10],light);
   poly([2,-5,6,-6,5,9,0,12],mid);
   poly([-6,-5,0,-15,2,-5,-3,-1],shine)
 }else{
   poly([-13,1,-7,-10,5,-12,13,-4,11,7,1,11,-10,8],dark,'#1b1520',2.4);
   poly([-10,1,-6,-8,4,-10,11,-4,3,4,-8,6],mid);
   poly([-10,1,-6,-8,4,-10,1,-3],light);
   line([-6,-6,0,-8],shine,2.4)
 }
}
function oreIcon(slot){
 for(const [x,y,a,k] of [[-8,3,-.48,.76],[8,5,.54,.76],[0,-3,.1,1]]){
   at(x,y,k,a);oreShard(slot);end()
 }
}
function ironPlate(){
 poly([-10,-19,-22,-12,-15,0,-14,17,0,23,14,17,15,0,22,-12,10,-19,5,-11,-5,-11],'#60748a',ink,3);
 poly([-14,-11,-1,-5,-1,17,-11,13],'#b2c7d7');
 poly([14,-11,1,-5,1,17,11,13],'#8c9fb8');
 for(const d of [-1,1]){
   at(18*d,-12,1,d*.4);box(-8,-7,16,15,4,'#98aebe',ink,3);
   line([-4,-3,4,-3],'#e1f3ff',3);end()
 }
 line([-11,2,0,8,11,2],ink,2);dot(0,0,4,'#ffd262',ink,2)
}
function pickaxe(){
 at(0,0,1,.64);
 line([0,-20,0,26],ink,10);line([0,-20,0,26],'#bc7444',5);
 poly([-24,-8,-14,-21,0,-24,14,-21,24,-8,8,-14,-8,-14],'#bdcee1',ink,2.8);
 line([-13,-19,0,-22,13,-19],'#f4fcff',2);box(-5,-16,10,5,1,'#eeb35e',ink,1.8);
 end()
}
function axe(crystal=false){
 at(0,0,1,.64);
 box(-4,-25,8,54,3,'#b76a34',ink,3);line([-1,-21,-1,23],'#f4ae59',2);
 poly([-11,-23,5,-22,17,-29,22,-18,21,-4,6,-9,-11,-9],crystal?'#1ad9df':'#a0afbe',ink,3);
 if(crystal)poly([-9,-11,5,-20,15,-24,8,-15,15,-9,4,-11],'#0a86a7');
 poly([14,-25,17,-27,20,-18,20,-7,14,-9,16,-17],'#f4ffff');
 line([-7,-20,9,-20],'#e3eff4',2.4);box(-5,-9,10,5,1,'#eeb35e',ink,1.8);
 line([-3,14,3,11,-3,20,3,17],'#6c3727',2);end()
}
function rock(k=1,gold=false){
 const a=gold?['#8e532b','#d48427','#ffbc32','#ffec76']:['#596071','#88919e','#b1bec8','#e1e6de'];
 at(0,0,k);
 poly([-27,5,-21,-15,-6,-26,14,-23,26,-9,29,8,17,18,-15,18],a[0],ink,3);
 poly([-25,4,-20,-14,-6,-24,13,-22,18,-15,7,-5,-9,-4,-13,11],a[2]);
 poly([-23,5,-11,-5,-5,-4,3,10,-13,15],a[1]);
 poly([-19,-14,-5,-24,13,-21,7,-17,-9,-13,-13,-7],a[3]);
 poly([8,-4,17,-14,24,-8,26,6,15,7],a[1]);line([-6,-5,4,-6,8,-11],a[0],1.6);end()
}
function tuft(x,y,k=1,color='#649b43'){
 at(x,y,k);poly([-8,-6,-2,-2,0,-10,3,-3,9,-7,5,0,-4,0],color);end()
}
function ring(n,r,alt=r,a=0){
 let pts=[];
 for(let i=0;i<2*n;i++){let b=i*Math.PI/n+a,d=i%2?alt:r;pts.push(Math.cos(b)*d,Math.sin(b)*d)}
 return pts
}
function woodNode(t){
 const seed=t.id+32;
 if((t.type==='pine'||t.type==='oak')&&t.biome&&t.biome!=='forest'){regionTree(t);return}
 if(t.type==='rock'||t.type==='gold'){
   shadow(48,28,12);rock(1.37);
   at(-26,12);rock(.68);end();at(24,18);rock(.54);end();
   if(t.type==='gold'){
     at(-2,1);rock(.56,true);end();at(24,-11);rock(.39,true);end();star(-8,-10,9,'#fffad1')
   }
   if(t.biome==='snow'){oval(-10,-20,29,10,'#f3fdff','#97bdcc',2);oval(26,12,15,7,'#f8fcff')}
   else if(t.biome==='desert')succulent(28,24,.68);
   else{tuft(-37,23,.9);tuft(12,30,1.1)}return
 }
 const bush=t.type==='berries',pine=t.type==='pine',r=bush?46:pine?72:81;
 const colors=bush?['#296b43','#3c984a','#79be45']:pine?['#195c47','#24875a','#48b36a']:['#377532','#579f35','#87c63e'];
 shadow(r*.96,r*.92,r*.22);
 at(0,0,1,seed*2.39);
 for(let i=0;i<3;i++){
   const k=r*(1-i*.25),ang=.32*i;
   const shape=ring(pine?8:10,k,k*(pine?.66:.84),ang);
   poly(shape,colors[i],i===0?'#244834':'#24483465',i===0?4.3:2.5);
   for(let j=0;j<shape.length;j+=4){
    poly([0,0,...shape.slice(j,j+4)],'#fff36d12')
   }
 }
 end();
 if(bush){
  for(const [x,y] of [[-25,-9],[6,-26],[25,-3],[-1,6],[-20,20],[19,22]]){
   at(x,y,.58);berries();end()
  }
 }else{
   const rand=rng(seed);
   for(let i=0;i<7;i++){
    const x=rand()*50-27,y=rand()*42-25;
    poly([x,y-4,x+5,y,x,y+3,x-5,y],pine?'#8bd478':'#bde75a')
   }
 }
}
function spikes(){
 oval(0,11,34,14,'#975232',ink,3);
 for(let i=-1;i<=1;i++){
  at(20*i,i===0?4:9,1,i*.35);
  poly([-10,6,0,-34,10,6,1,11],'#be7644',ink,3);
  poly([-5,-7,0,-28,5,-6,0,-3],'#ffe19f');line([0,8,0,-3],brown,2);end()
 }
}
function tower(){
 for(const i of [-1,1]){
  line([i*21,24,i*13,-32,-i*21,24],ink,11);line([i*21,24,i*13,-32,-i*21,24],'#be763b',6)
 }
 box(-26,-55,52,32,3,'#8c5130',ink,3);box(-31,-39,62,18,3,'#dc944a',ink,3);
 for(let i=-2;i<=2;i++)dot(i*13,-30,2,brown);
 poly([-35,-54,0,-84,35,-54],'#bc4231',ink,4);poly([-28,-57,-1,-80,10,-57],'#f87340');
 dot(0,-46,5,ink);line([0,-45,15,-36],'#fed782',3)
}
function fire(){
 for(let i=0;i<10;i++){
   let a=i*TAU/10;
   at(30*Math.cos(a),15*Math.sin(a)+8);rock(.36);end()
 }
 for(let i of [-1,1]){at(0,5,1,i*.97+.55);log();end()}
 at(0,4,.98+Math.sin(T*9)*.055,Math.sin(T*5)*.09);
 c.beginPath();c.moveTo(-2,3);c.bezierCurveTo(-34,3,-18,-25,-21,-31);c.quadraticCurveTo(-12,-26,-13,-19);c.quadraticCurveTo(-3,-32,-7,-51);c.quadraticCurveTo(12,-36,10,-22);c.lineTo(17,-29);c.quadraticCurveTo(30,0,-2,3);
 paint('#ff7125','#963921',2.5);
 poly([-11,-7,1,-34,3,-14,11,-19,10,-4,0,1],'#ffdc36');oval(-1,-6,5,7,'#fff7a4');end()
}
const resources=[log,gem,berries,coin,()=>oreIcon(4),()=>oreIcon(5),()=>oreIcon(6)];
function humanBody(walk,color){
 for(const i of [-1,1])oval(walk*14*i-4,i*16,13,9,brown,ink,3);
 oval(-3,0,20,29,color,ink,3)
}
function head(band='#29d3db'){
 dot(0,0,25,'#dc8852',ink,3.8);dot(2,-1,22,'#ffbe80');
 poly([-4,-24,-17,-23,-25,-14,-24,-6,-29,-1,-25,4,-27,13,-21,14,-17,23,-4,25,4,19,3,-19],'#5d3526',ink,3.2);
 poly([-10,-19,-19,-14,-19,-6,-24,-2,-18,1,-9,-5],'#925131');
 poly([-7,-25,2,-25,4,-12,1,1,5,16,3,25,-7,25,-10,11,-8,-4],band,ink,2.4);
 line([-5,-21,-4,-11],'#ffffff88',2.4);
 for(const i of [-1,1]){dot(14,9*i,3,ink);dot(15,9*i-1,.85,'white')}
}
function royalCrown(){
 poly([-18,9,-22,-9,-10,-3,0,-17,10,-3,22,-9,18,9],'#f4af31',ink,2.8);
 line([-16,4,16,4],'#ffeb8c',3);
 poly([0,-6,5,0,0,6,-5,0],'#29f8b4',ink,1.8)
}
const heldMeals=new Map();
function hero(p){
 let walk=p.sailing?0:Math.sin(p.walk);
 if(p.dash>0){
  at(p.x,p.y,1,p.heading);
  for(let i=-1;i<=1;i++){
   const y=i*16,len=i===0?94:60;
   poly([-len,y,-12,y-6,5,y,-12,y+6],p.crown?'#fff095aa':'#72faffb8');
   line([-len*.72,y,-15,y],'#ffffffdc',2)
  }
  dot(0,0,31,null,p.crown?'#ffe87b':'#9dfbff',3);end()
 }
 at(p.x,p.y);shadow(33,27,6);c.rotate(p.sailing?p.course:p.angle);
 if(p.hit>0&&Math.floor(p.hit*22)%2)c.globalAlpha=.6;
 if(p.riding&&p.horse){at(0,0,1,p.horse.angle-p.angle);horseShape(p.horse,true,p.panniers,p.walk);end();walk*=.2}
 const o=p.look||Looks.base,[skin,shade]=pigments.skin[o.skin];costume(o,walk,Forest.equipped(p,28));travelGear(p,walk);
 const kit=p.saga?.worn,glove=kit?.[4]==null?skin:Saga.sets[kit[4]][1];
 if(kit)for(const d of [-1,1]){
   if(kit[2]!=null)box(-28,d*17-6,21,12,4,Saga.sets[kit[2]][1],ink,2.4);
   if(kit[3]!=null)oval(walk*14*d-6,d*17,13,9,Saga.sets[kit[3]][1],ink,3);
   if(kit[1]!=null){
     at(-5,d*25,1,d*.1);
     box(-15,-9,30,18,6,Saga.sets[kit[1]][1],ink,3);
     line([-9,d*3,3,d*3,8,0],'#fff4b6',2.6);end()
   }
 }
 if(Forest.equipped(p,14))for(const d of [-1,1]){
   at(-4,d*25,1,d*.12);box(-13,-7,25,15,5,p.dragonMail?'#b5392b':'#849eaf',ink,3);
   if(p.dragonMail)poly([-11,-6,-2,d*18,7,0],'#ffad42',ink,2);
   line([-8,d*4,7,d*4],'#d2e8fa',3);dot(7,0,2,'#ffcc6f');end()
 }
 if(p.sailing){
   const stroke=p.walk>0?Math.sin(T*8)*.55:.4;
   for(const d of [-1,1]){
     const x=-9+Math.sin(stroke)*11,y=d*(30-Math.cos(stroke)*11);
     line([3,d*22,x,y],ink,18);line([3,d*22,x,y],shade,12);
     dot(x,y,9,glove,ink,3)
   }
   playerHead(p,o);end();return
 }
 dot(15+walk*3,-24,10,glove,ink,3.4);
 const snack=p.mode>=100?p.mode-100:p.mode===1?Farm.snack(p):null;
 const swing=snack!==null?(p.cd>0?Math.sin(Math.PI*clamp(p.cd/.34,0,1))*.4:0):p.swing>0?Math.sin(p.swing/.25*Math.PI):0;
 const thrust=(p.mode===27||p.mode===40)&&!p.block;
 at(0,0,1,thrust?-.22-swing*.09:-swing*1.12+.17);
 const grip=22+swing*(thrust?19:9);
 line([10,14,grip,24],ink,18);
 line([10,14,grip,24],shade,12);
 if(p.float){
   dot(16,21,10,skin,ink,3.4);end();playerHead(p,o);
   end();return
 }
 if(p.block){
     at(32,-4,1.15,Math.PI/2-.17);shield(p.clang>0);end()
 }else if(snack!==null){
   if(p.bag[snack]){
     if(!heldMeals.has(snack))heldMeals.set(snack,stockIcon(snack));
     at(grip+9,17,.83,-p.angle);c.drawImage(heldMeals.get(snack),-21,-21,42,42);end()
   }
 }else if(items[p.mode]?.melee){
   if(thrust)at(grip+18+swing*13,18,1.87,Math.PI/2+.24);
   else at(grip+19,19,1.42,1.21);
   extraArt(p.mode);end()
 }else if(items[p.mode]?.range){
   at(39-(p.shot||0)*24,8,1.1);if(p.mode===39)sagaWeapon(39);else bow(p.mode);end()
 }else{
   at(grip+22,24,1.22);c.scale(1,-1);c.rotate(.93);
   if(p.mode===7)hammer();
   else if(p.digging){if(Forest.pickPower(p)===3)extraArt(32);else pickaxe()}
   else axe(Trail.active(p,0)===15);
   end()
 }
 dot(grip,24,10,glove,ink,3.5);end();playerHead(p,o);
 end()
}
function wildAnimal(m){
 if(m.species==='croc'||m.species==='scorpion'){regionAnimal(m);return}
 const polar=m.species==='wolf'&&m.pack>=100;
 const deer=m.species==='deer',hare=m.species==='hare',wolf=m.species==='wolf';
 const fur=deer?'#cc7636':hare?'#d9b493':polar?'#eaf6ff':'#697c93';
 const light=deer?'#ffbd68':hare?'#fff1d2':polar?'#ffffff':'#a7bacb';
 const dark=deer?'#7d4227':hare?'#aa7861':polar?'#7b9cb9':'#39475e';
 const gait=Math.sin(T*12+m.id);
 at(m.x,m.y,hare?.69:1);shadow(33,21,6);
 c.rotate(m.angle);
 if(m.hit>0)c.globalAlpha=.6;
 for(const d of [-1,1])for(const side of [-1,1]){
   oval(15*d+side*gait*4,side*16,9,5,dark,ink,2.4)
 }
 if(wolf){
   at(-20,0,1,.22*Math.sin(T*4+m.id));
   poly([1,-7,-13,-10,-32,0,-13,10,1,7],fur,ink,3);
   poly([-16,-7,-29,0,-16,7,-19,0],light);end()
 }else dot(-30,0,hare?10:7,'#fff5dc',ink,2.6);
 oval(-6,0,26,19,fur,ink,3.2);
 oval(-11,-3,15,12,light);
 if(wolf){
   poly([-20,0,-7,-9,-11,-19,4,-15,14,-21,23,-7,22,10,12,20,-7,17,-4,9],dark,ink,2.8);
   poly([-15,0,-2,-6,9,0,-2,6],fur)
 }
 for(const d of [-1,1]){
   if(deer)for(const x of [-21,-13,-5])dot(x,d*(x===-13?10:6),2.3,'#fff1c1');
   at(10,12*d,1,(hare?-.50:.43)*d);
   if(wolf){
     poly([-13,-6,-10,7,9,3,7,-8],fur,ink,3);
     poly([-10,-2,-7,4,0,2],'#eeb09d')
   }else{
     oval(-8,0,hare?20:12,6,fur,ink,2.7);oval(-9,0,hare?14:7,3,'#f1958b')
   }
   end()
 }
 oval(15,0,17,15,fur,ink,3);
 if(wolf)poly([5,-9,16,-4,26,-9,31,0,26,9,16,4,5,9,10,0],light);
 oval(28,0,hare?8:11,8,hare?'#fff8e4':light,ink,2.4);
 oval(hare?34:37,0,3.7,5,hare?'#a95d5a':ink);
 for(const d of [-1,1]){
   dot(20,9*d,3.2,wolf?'#ffb938':ink,ink,1.8);
   if(wolf)line([16,14*d,24,10*d],ink,2.5);
   else dot(21,8*d,1,'white');
   if(deer){
     at(9,8*d);c.scale(1,d);
     for(const [color,w] of [[ink,7],['#ffdf9f',3.3]]){
       line([0,0,-5,13,-1,22,9,28],color,w);
       line([-5,13,5,16],color,w);line([0,22,10,22],color,w)
     }
     end()
   }
 }
 end()
}
function boar(m){
 at(m.x,m.y);shadow(35,25,7);c.rotate(m.angle);
 if(m.hit>0)c.globalAlpha=.57;
 for(let i of [-1,1])for(let j of [-1,1])dot(i*14+Math.sin(T*11)*4*j,j*18,6,brown,ink,3);
 line([-25,0,-36,-4,-38,3,-34,3],ink,3);
 oval(-4,0,29,23,m.raid?'#764049':'#754934',ink,3.5);
 oval(-9,-2,18,16,'#975e3e');
 for(const i of [-1,1]){
  poly([5,12*i,0,25*i,14,20*i,16,9*i],'#603833',ink,3);
  poly([21,8*i,26,17*i,35,13*i,32,8*i],'#fff1c6',ink,2.5)
 }
 dot(12,0,18,'#aa6944',ink,3);
 for(let i of [-1,1]){dot(18,9*i,3,m.raid?'#ff3e1f':ink);line([12,12*i,16,6*i],ink,2.5)}
 oval(30,0,8,11,'#eb9b7a',ink,3);dot(32,4,2,brown);dot(32,-4,2,brown);end()
}
