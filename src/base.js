"use strict";
function timber(){
 dot(0,0,32,'#824426',ink,3.8);
 for(let i=0;i<10;i++){
   at(0,0,1,i*TAU/10);
   line([24,0,29,0],'#572d20',2.4);end()
 }
 dot(0,0,25,'#f3b464','#573629',2.5);
 dot(0,0,18,'#e5a152','#c47c39',2);
 dot(0,0,11,'#fac575','#bb7239',2);
 dot(0,0,4,'#a76434');
 for(const a of [.46,2.52,4.52]){
   at(0,0,1,a);poly([24,-2,14,1,24,2],'#915128');end()
 }
}
function masonry(){
 dot(0,0,32,'#687181',ink,4);
 for(let i=0;i<8;i++){
   at(0,0,1,(i+.5)*Math.PI/4);
   poly([14,-5,27,-11,31,0,27,11,14,5],i%2?'#adb7c1':'#929caa','#404858',2);
   line([26,-7,28,0,26,6],'#dae0e4',2);end()
 }
 dot(0,0,15,'#818b99','#303748',3);poly(ring(4,11,11,Math.PI/8),'#c4cbd0')
}
function gate(open=0){
 for(const i of [-1,1]){
  at(27*i,0,1,open*i*1.35);c.scale(-i,1);
  box(-2,-10,28,20,3,'#c37739',ink,3);
  line([3,-5,21,-5],'#ffc46a',3);line([3,5,21,5],brown,2);
  box(16,-11,7,22,1,'#8796a2',ink,2.2);dot(19,0,2,ink);
  dot(0,0,10,'#69432e',ink,3);dot(0,0,6,'#ffd582');end()
 }
}
function hammer(){
 at(0,0,1,.65);box(-5,-19,10,49,3,'#bf743a',ink,3);line([-2,19,-2,-7],'#ffbc67',2);
 box(-21,-25,42,19,4,'#8e9da8',ink,3);box(-19,-24,36,6,2,'#d7e6ea');
 for(const i of [-1,1])box(i*19-3,-26,7,21,2,'#bdc9cd',ink,2.4);end()
}
function projectile(kind){
 line([-15,0,12,0],ink,5);line([-15,0,12,0],'#ffdb85',2);
 poly([18,0,7,-5,9,0,7,5],'#eefbff',ink,1.8);
 poly([-14,0,-18,-5,-11,-4,-7,0,-11,4,-18,5],kind===8?'#58d8ea':'#ff6953',ink,1.5)
}
function bow(kind=8){
 const cross=kind===9;
 line([-10,-27,-20,0,-10,27],'#362325',3);
 const pts=[-10,-27,4,-22,13,-10,13,10,4,22,-10,27];
 line(pts,ink,8);line(pts,cross?'#aabac7':'#f09d48',4);
 if(cross){box(-30,-5,50,10,3,'#a26034',ink,3);box(-12,-7,8,14,1,'#ffa942',ink,2)}
 at(3,0,1.18);projectile(kind);end()
}
function fireTrap(){
 poly(ring(5,31),'#47404a',ink,3);
 for(let i=0;i<5;i++){
  at(0,0,1,i*TAU/5);dot(24,0,3.5,'#ffb847','#321e26',2);end()
 }
 dot(0,0,18,'#8d3122',ink,2);
 poly([-12,2,-7,-13,-4,-7,2,-21,10,-8,13,6,7,13,-5,14],'#ff6c29');
 poly([-6,6,0,-7,6,5,3,13,-4,12],'#ffe66e')
}
function parchment(){
 at(0,0,1,.45);box(-10,-13,20,26,3,'#ffdc8c',ink,2.8);
 for(const i of [-1,1])box(-14,i*12-3,28,6,3,'#fff0ae',ink,2);
 box(-11,-3,22,6,1,'#e45145',ink,1.6);dot(0,0,5,'#ec5339','#7e2a24',2);dot(0,-1,2,'#ffb85a');end()
}
function shrineLight(x,y,r,color){
 const g=c.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,color);g.addColorStop(1,'#00ef8100');dot(x,y,r,g)
}
function shrine(t,me){
 const active=t.status==='active',pulse=.5+.5*Math.sin(T*3.4+t.id);
 const edge='#191b24',stone='#484954',rim='#84858a',rune=active?'#97ff9c':'#242530';
 at(t.x,t.y);
 oval(4,14,53,29,'#14222357');oval(2,10,46,26,'#10162175');
 if(active){
   shrineLight(0,-4,88+8*pulse,'#00ff91ee');
   oval(0,8,56+pulse*3,40+pulse*2,null,'#59ff9088',2);
 }
 // Uneven steps and a recessed stone arch.
 poly([-41,20,-32,-12,32,-12,41,20,36,29,21,29,17,34,-23,34,-26,29,-39,28],stone,edge,3.5);
 poly([-38,19,-31,0,31,0,38,19,32,23,-34,23],'#71727a',edge,2);
 poly([-26,17,-22,8,22,8,27,19,23,26,-24,26],'#40414b',edge,2);
 line([-21,21,20,21],rim,2.5);line([-19,29,15,29],'#656570',2);
 line([-9,21,-5,25,-9,29,-6,33],edge,1.8);
 poly([-30,12,-29,-21,-23,-36,-13,-45,0,-56,18,-42,17,-37,25,-33,30,-15,29,12],stone,edge,4);
 poly([-27,-20,-22,-35,-1,-53,8,-45,0,-46,-15,-32,-21,-17],'#88888e');
 poly([0,-53,17,-41,15,-36,23,-32,27,-19,18,-23,10,-36],'#62626e');
 poly([-20,12,-19,-19,-13,-31,0,-42,13,-31,19,-19,20,12],'#10111a',edge,3);
 line([-19,5,-18,-18,-12,-30,0,-40,12,-30,18,-18,19,5],active?'#36ec85':'#37333f',2);
 line([-14,-44,-10,-39,-12,-33],edge,2);line([9,-47,6,-41,11,-38],edge,2);
 // Carved skull over the altar.
 if(active)shrineLight(0,-12,31,'#09ff88cb');
 at(0,-17);
 poly([-14,-3,-11,-11,-4,-15,6,-14,13,-8,14,1,10,6,7,6,6,13,-6,13,-7,7,-13,4],
   t.status==='empty'?'#52545b':'#a8a492',edge,2.5);
 poly([-11,-5,-5,-12,5,-12,9,-9,0,-10,-6,-6],'#d2cdb4');
 line([2,-13,-2,-8,1,-6],stone,1.7);
 for(const side of [-1,1]){
   at(0,0);c.scale(side,1);
   poly([2,-1,11,-5,10,1,6,4,3,3],'#13151a',edge,1.5);
   if(active){
     shrineLight(7,0,11,'#06ff43');line([5,1,9,-1],'#d3ff9e',3)
   }
   line([2,9,2,12],edge,1.6);end()
 }
 poly([0,2,-2.5,7,2.5,7],edge);end();
 // Broken pillars, carved marks, moss and hanging ivy.
 for(const side of [-1,1]){
   at(0,0);c.scale(side,1);
   const y=side===1?-20:-28;
   poly([21,14,22,y,34,y+2,36,14],'#51525e',edge,3);
   box(19,9,20,10,2,stone,edge,2.6);
   poly([19,y+5,19,y-5,26,y-3,29,y-8,37,y-6,37,y+5],'#696b70',edge,2.8);
   line([21,y-3,26,y-1,31,y-5],rim,2);
   line([32,y+7,33,7],'#333342',3);
   line([24,6,24,-10,30,-6,24,-2],rune,2.4);
   line([32,19,29,14,32,11],edge,1.8);end()
 }
 for(const [x,y,k] of [[-26,-31,1],[-18,-38,.72],[33,-21,.64],[27,14,.62],[-35,18,.92]]){
   at(x,y,k);
   poly([-10,-2,-3,-5,5,-4,10,0,4,3,2,9,-1,3,-6,6,-7,1],'#426338','#263c31',1.6);
   line([-7,-1,-3,-3,3,-2],'#85a54b',2.5);end()
 }
 line([-33,-29,-37,-16,-33,-9,-36,3],'#293e31',2.6);
 for(let i=0;i<4;i++)oval(-35+(i%2?3:-2),-19+i*6,4,2,'#597a38','#31462b',1.2,i%2?-.7:.7);
 poly([-19,6,19,6,13,16,-13,16],'#3e4148',edge,2.5);
 oval(0,6,18,4,active?'#53ff84':'#191a23',edge,2);
 if(active){
   shrineLight(0,3,42+6*pulse,'#08ff7299');
   at(0,6,.83+.14*pulse,Math.sin(T*6)*.1);
   poly([-14,0,-15,-12,-8,-7,-5,-17,0,-24,2,-12,7,-8,14,-16,11,0,0,3],'#22f981');
   poly([-7,0,-3,-11,0,-6,5,-14,6,0,0,2],'#d8ffac');end();
   for(let i=0;i<12;i++){
     const k=(i*.397+T*.44)%1,x=Math.sin(i*37+k*2)*43,y=20-k*85;
     c.globalAlpha=Math.sin(k*Math.PI);shrineLight(x,y,8,'#00fe67');star(x,y,2+i%3,'#b3ff96')
   }
 }
 end();
 if(t.status==='ready'&&!s.left&&dist(t,me)<285){
   const near=dist(t,me)<140;
   label(near?'F · Aktywuj':'Kapliczka',t.x,t.y+55,14,near?'#ffde6e':'#f1ecd9','center',4)
 }
 if(t.status==='drop'){
  at(t.drop.x,t.drop.y);dot(0,0,25,'#ffe96388');at(0,Math.sin(T*5)*4,1.24);parchment();end();
  label('Zwój',0,-37,14,'#ffe586');end()
 }
}
function zombie(m){
 at(m.x,m.y);shadow(30,24,7);c.rotate(m.angle);
 if(m.hit>0)c.globalAlpha=.55;
 const walk=Math.sin(T*10+m.id);
 for(const i of [-1,1]){
  oval(-13+i*walk*6,12*i,12,7,'#543947',ink,3);
  line([0,17*i,23+i*walk*3,20*i],ink,16);
  line([0,17*i,23+i*walk*3,20*i],'#77528b',10);
  dot(26+i*walk*3,20*i,7.5,'#9bcb66',ink,3)
 }
 dot(0,0,22,'#76a656',ink,3.5);dot(2,-1,18,'#a4d16e');
 poly([-6,-20,-16,-14,-19,-7,-14,-1,-10,-6,-6,-3,-4,-12,0,-10],'#624671',ink,2.2);
 for(const i of [-1,1]){
   dot(7,9*i,6,ink);dot(8,9*i,3.6,'#f95343');dot(9,8*i,1.4,'#ffed8a')
 }
 box(12,-5,5,10,2,ink);line([13,-2,15,-2],'#fff4bf',2);
 line([-8,3,-4,14],leaf,2);line([-9,10,-3,7],leaf,2);end()
}
function workbench(){
 for(const x of [-25,25])box(x-5,6,10,20,2,'#825033',ink,3);
 box(-34,-20,68,39,4,'#814426',ink,3);
 for(let j=0;j<3;j++)box(-34,-22+j*11,68,12,2,j===1?'#bd7341':'#d68a4a',brown,2);
 for(const x of [-27,27])for(const y of [-16,5])dot(x,y,2,brown);
 box(-24,-15,23,19,1,'#93c4d2',ink,2);
 line([-19,-1,-19,-10,-10,-10,-10,-6,-15,-6],'#f4fcff',1.5);
 at(10,-6,.76);hammer();end();
 box(-31,11,14,9,2,'#83868c',ink,2);dot(-24,16,2,ink)
}
function shield(flash=false){
 const rim=flash?'#fffbd1':'#f3bf61';
 poly([-23,-20,0,-25,23,-20,21,5,14,18,0,29,-14,18,-21,5],rim,ink,3);
 poly([-18,-15,0,-20,18,-15,16,6,0,23,-16,6],'#306788',ink,2);
 poly([0,-19,17,-15,15,5,0,21],flash?'#e6ffff':'#419abe');
 line([-16,-3,16,-3],rim,4);line([0,-17,0,18],rim,4);
 dot(0,-3,9,rim,ink,2);dot(0,-3,5,'#b7f4ff',ink,1.5)
}
const icons=[axe,berries,timber,spikes,fire,tower,()=>gate(),hammer,()=>bow(8),()=>bow(9),masonry,fireTrap,workbench,shield];

function cursedGround(lord){
 const {x,y}=Forest.arena;
 at(x,y);
 haunting(lord);
 if(lord?.charge>0){
   for(const a of lord.fan){
     let d=50;
     while(d<620&&!Ruins.blocked({x:x+d*Math.cos(lord.angle+a),y:y+d*Math.sin(lord.angle+a)},10,s))d+=6;
     at(0,0,1,lord.angle+a);
     line([50,0,d,0],'#14202488',13);
     c.setLineDash([12,9]);c.lineDashOffset=-T*44;
     line([50,0,d,0],'#93ff80',3.4);end()
   }
 }
 end()
}
function ghostFlame(x,y,k){
 at(x,y,k,Math.sin(T*8)*.13);
 shrineLight(0,-3,38,'#0aff6ad9');
 poly([-10,6,-14,-10,-6,-5,-3,-23,1,-29,4,-12,8,-6,13,-14,10,5,1,12],'#2efa85','#17574a',1.8);
 poly([-6,6,-7,-4,0,-15,2,-6,6,-9,4,6,0,9],'#dfff92');end()
}
function deathLord(m){
 at(m.x,m.y);
 oval(0,23,47,19,'#10111bbd');
 at(0,Math.sin(T*2.7)*3);
 const border='#171422',gold='#e2a543';
 if(m.hit>0)c.globalAlpha=.72;
 poly([-34,-21,-48,32,-32,23,-25,46,-12,35,0,54,14,33,26,45,35,24,49,32,34,-23],'#2f1e46',border,4);
 for(const side of [-1,1]){
   at(0,0);c.scale(side,1);
   poly([0,-6,27,-25,41,20,29,13,24,35,16,14,4,37],'#51336e',border,2);
   line([5,31,16,10,21,17],gold,2.4);
   poly([18,-18,31,-31,39,-24,52,-31,48,-15,56,-8,37,2,19,-5],'#6b6181',border,3);
   line([22,-15,34,-19,42,-14,48,-15],'#a79bb5',3);
   line([23,-9,36,-4,49,-10],gold,2.8);
   oval(44,7,9,10,'#b3b5a6',border,3);
   end()
 }
 poly([-29,-15,-24,-38,0,-54,24,-38,29,-15,18,4,0,16,-18,4],'#20182e',border,4);
 poly([-22,-21,-17,-36,18,-36,22,-18,17,-8,11,-7,8,3,-8,3,-11,-7,-18,-8],'#ded9bc',border,3);
 for(const i of [-1,1]){
   at(0,0);c.scale(i,1);
   poly([2,-19,18,-25,16,-14,8,-11,3,-14],border);
   shrineLight(10,-17,14,'#00ff62');line([6,-16,14,-19],'#baff8c',3.8);
   line([4,-4,4,2],border,2.3);end()
 }
 poly([0,-13,-4,-7,4,-7],border);
 poly([-21,-30,-31,-58,-13,-46,-10,-60,-5,-49,0,-69,8,-49,15,-58,15,-44,31,-57,21,-30],gold,border,3.8);
 line([-21,-36,0,-32,21,-36],'#fff4a8',3);
 poly([0,-51,7,-40,0,-30,-7,-40],'#35ff86',border,2.5);
 poly([0,8,10,17,0,28,-10,17],'#3fe795',border,3);
 line([52,-24,36,39],border,9);line([52,-24,36,39],'#bd8041',4);
 line([41,-34,44,-23,51,-19,61,-22,65,-32],border,8);
 line([41,-34,44,-23,51,-19,61,-22,65,-32],gold,4);
 ghostFlame(54,-33,.78);
 ghostFlame(-46,-2,m.charge>0?1.5-m.charge:.62);
 end();end()
}
function lordBar(m){
 const w=Math.min(W*.53,345),y=W<611?H*.28:Math.min(103,H*.22);
 at(W/2,y);
 box(-w/2,-19,w,44,12,'#201e2df5','#130f1b',3);
 label('Władca Umarłych',0,-4,16,'#ffe995');
 box(-w/2+10,9,w-20,8,4,'#4e3546');
 box(-w/2+10,9,(w-20)*m.hp/m.max,8,4,m.hp<=m.max/2?'#fe6348':'#7ae684');
 end()
}
