'use strict';
function seaPennant(x,y,pirate=false){
 at(x,y);
 line([0,5,0,-59],brown,6);
 poly([0,-56,34,-52,42,-55,39,-29,24,-26,0,-30],pirate?'#2a2539':'#e75245',ink,3);
 if(pirate){
   for(const d of [-1,1])line([20-d*10,-46,20+d*10,-32],'#f4e3ba',3);
   dot(20,-42,7,'#fff2ce');
   for(const d of [-1,1])dot(20+d*3,-42,2,ink)
 }
 dot(0,-60,4,'#ffc450',brown,2);end()
}
function fleetVessel(p){
 const type=p.vessel,red=p.pirate,royal=type===5;
 at(p.x,p.y,1,p.course);
 const length=type===0?57:type===2?83:109;
 if(p.walk||p.surge)for(const d of [-1,1]){
   const wake=p.surge?235:145;
   poly([length-5,0,0,d*56,-wake,d*84,-80,d*44],'#adffff85');
   for(let j=0;j<7;j++)dot(-62-((T*84+j*26)%96),d*(52+6*Math.sin(j+T)),2+j%3,'#daffff')
 }
 oval(-3,9,length+7,53,'#0e354870');
 if(!type){
   for(let j=-2;j<=2;j++){
     const x=-55+5*Math.sin(j*3);
     box(x,j*18-9,110,18,8,j%2?'#b97442':'#db9654',brown,3);
     line([x+8,j*18-4,x+83,j*18-4],'#efb875',3)
   }
   for(const d of [-1,1]){
     box(d*36-5,-46,10,92,4,'#eecc81',brown,3);
     for(let i=-1;i<=1;i++)line([d*36-5,i*36+4,d*36+5,i*36-4],brown,2)
   }
   end();return
 }
 const L=length,trim=royal?'#5cf5da':red?'#eb5344':'#ffc964';
 const outline=[-L,-27,-L+25,-44,8,-52,L*.66,-36,L,0,L*.66,36,8,52,-L+25,44,-L,27];
 poly(outline,royal?'#1f3651':'#914628',ink,6);
 at(0,0,.91);poly(outline,'#c48149',brown,4);
 for(let i=-4;i<=4;i++)line([i*16,-37+Math.abs(i)*2,i*16,37-Math.abs(i)*2],'#8c4a2d',2);
 end();line(outline.concat(outline.slice(0,2)),trim,3);
 if(type===3){
   for(const d of [-1,1])for(let i=-2;i<=2;i++){
     const y=d*(45-Math.abs(i)*4),x=i*32;
     line([x,y,x-13+9*Math.sin(T*5),y+32*d],'#633927',6);
     dot(x,y,13,i%2?'#a23c33':'#236383',brown,3);dot(x,y,6,trim,brown,2)
   }
   poly([82,12,105,-20,125,-14,130,0,112,1,118,14,92,19],'#eda44b',ink,4);dot(111,-10,3,ink);
   box(-88,-18,36,36,5,'#b46839',brown,4);box(-72,-18,6,36,1,trim)
 }else{
   if(type>=4)for(const d of [-1,1])for(const x of [-55,0,53]){
     box(x-11,d*51-17,22,34,4,'#3b4050',ink,4);
     box(x-13,d*64-5,26,10,2,'#777789',ink,3)
   }
   const x=type===2?-46:-77;
   at(x,0);
   line([0,-64,0,64],brown,7);
   for(let i=0;i<6;i++){
     const y=i*19-57;
     poly([0,y,16,y+3,22,y+9,19,y+15,0,y+19,-11,y+20,-15,y+9,-12,y],i%2?(red?'#382f43':royal?'#175775':'#177e97'):(red?'#9a3938':'#fff1c6'),brown,1.3)
   }
   dot(0,0,8,'#ffb34e',brown,3);end();
   if(red)seaPennant(32,3,true);
   if(royal){star(69,0,24,'#45e2d9');star(69,0,12,'#fcffae')}
 }
 if(p.hull<Forest.sea.maxHull(p)*.4)line([23,-42,14,-28,28,-27,22,-14],ink,5);
 end()
}
function islandRuin(q){
 at(q.x,q.y);
 if(q.kind==='cave'){
   oval(0,7,53,43,'#46354270');
   for(let i=0;i<8;i++){
     const a=i*.46-3.18;at(31*Math.cos(a),30*Math.sin(a),.73+.07*Math.sin(i));rock();end()
   }
   oval(0,3,29,25,'#171725','#3c3540',4);
   for(let i=0;i<4;i++)box(-19+i*2,4+i*8,38-i*4,7,1,['#443b50','#776777','#978290','#c09b83'][i],ink,2);
   for(const d of [-1,1])poly([d*29,8,d*21,-12,d*35,-4,d*33,11],'#49e4db','#214250',2)
 }else if(q.kind==='camp'){
   oval(0,0,93,76,'#a4773c94');
   for(const d of [-1,1]){
     for(let i=-2;i<=2;i++)dot(d*72,21*i,12,'#eeaf6c',brown,4);
     at(d*34,-35,1,d*.22);
     poly([-32,20,0,-32,34,20],'#be4d34',brown,4);poly([-16,20,0,-11,15,20],'#402633',ink,2);
     line([-30,17,0,-31,30,17],'#ffd981',4);end()
   }
   seaPennant(-8,-30,true);
   for(let i=0;i<9;i++)dot(25*Math.cos(i*.7),24+19*Math.sin(i*.7),8,'#80737a',ink,2);
   poly([-17,26,-13,1,-7,11,2,-11-Math.sin(T*7)*6,12,10,16,30,2,39],'#fe6c27',brown,2);dot(0,26,10,'#ffe05c')
 }else if(q.kind==='temple'){
   for(let i=0;i<4;i++){
     const r=73-11*i;
     box(-r,-r,r*2,r*2,10,['#636350','#9b9e75','#676e60','#48545a'][i],'#3d453b',3)
   }
   for(let d of [-54,54])for(let v of [-54,54]){
     box(d-15,v-13,30,32,5,'#687362',ink,3);box(d-16,v-19,32,27,5,'#d7c593','#554c36',3);
     poly([d-8,v-5,d,v-13,d+8,v-5,d,v+2],'#4ecfc0',brown,2)
   }
   dot(0,0,30,'#203d49','#ffc76c',4);
   for(let i=0;i<3;i++){const a=i*TAU/3+T*.26;star(19*Math.cos(a),19*Math.sin(a),7,'#64ffdf')}
 }else if(q.kind==='volcano'||q.kind==='lava'){
   const r=q.kind==='lava'?33:104;
   for(let j=0;j<5;j++){
     const a=[];
     for(let i=0;i<21;i++){
       const f=i*TAU/21,k=r*(1-j*.16)*(.94+.11*Math.cos(i*37+j));
       a.push(k*Math.cos(f),k*Math.sin(f)-j*3)
     }
     poly(a,['#383142','#595261','#302939','#f35316','#ffbd27'][j],j<3?'#261f29':'#8c241d',3)
   }
   for(let i=0;i<10;i++){
     const h=(i*9+T*28)%68;
     dot(Math.sin(i*7+h*.09)*r*.35,-15-h,4-h*.05,i%2?'#fff46c':'#ff7431')
   }
 }
 end()
}
function islandAnimal(q){
 at(q.x,q.y,1,q.angle);
 shadow(25,18,6);
 if(q.pirate){
   if(q.wind){
     if(q.kind==='crossbow')line([28,0,400,0],'#ff6b5caa',7);
     else oval(43,0,53,58,'#ff473b66','#ffd291',2)
   }
   for(const d of [-1,1])dot(9,24*d,10,'#d98c59',ink,3);
   dot(0,0,23,'#d69258',ink,4);
   for(const d of [-1,1])dot(13,d*9,3,ink);
   poly([-25,-15,-7,-24,8,-21,5,23,-12,24,-33,34,-26,14],'#b33840',ink,3);
   line([20,-5,-5,-17],ink,4);dot(12,-10,7,ink);
   if(q.kind==='sabre')poly([12,23,54,24,66,8,58,32,16,31],'#d2e8ea',ink,3);
   else{line([16,6,52,6],brown,9);line([31,-20,41,6,31,32],ink,5);line([21,6,56,6],'#ecd496',3)}
 }else if(q.kind==='crab'){
   for(const d of [-1,1]){
     for(let i=-1;i<2;i++)line([i*8,d*9,i*11-6,d*21],'#842e26',5);
     dot(16,d*16,9,'#ff7644',brown,3);line([20,d*16,26,d*14],ink,3)
   }
   oval(0,0,13,16,'#f55c36',brown,3);for(const d of [-1,1])dot(9,6*d,3,ink)
 }else if(q.kind==='snake'){
   if(q.wind)dot(31,0,37,'#d7ff6455','#a9fb48',2);
   const v=[];for(let i=-6;i<4;i++)v.push(i*6,Math.sin(i*.9-T*6)*7);
   line(v,'#362c31',15);line(v,'#7fba36',10);dot(16,0,12,'#92c644',ink,3);
   line([27,0,38,-3],'#e4272b',3);for(const d of [-1,1])dot(19,d*6,2,ink)
 }else{
   for(const d of [-1,1])for(const i of [-1,1])oval(i*18,d*19,11,7,'#8dc966',leaf,3,i*d*.85);
   dot(27,0,12,'#96cc68',leaf,3);dot(32,-5,2,ink);dot(32,5,2,ink);
   oval(0,0,26,22,'#337851',leaf,4);
   for(let i=0;i<6;i++)dot(15*Math.cos(i*TAU/6),12*Math.sin(i*TAU/6),7,'#73ab4b',leaf,1.5);
   dot(0,0,9,'#95c842',leaf,2)
 }
 end();
 if(!q.onDeck&&(q.pirate||q.hp<q.max))gauge(q.x,q.y+38,45,q.hp/q.max,'#ff685a')
}
function krakenArt(f,p,visible){
 const b=f.boss;
 if(!b?.hp||dist(p,b)>2100)return;
 if(f.surge){
   const r=(s.time-f.surge.at)*390;
   if(r>0){dot(b.x,b.y,r,null,'#24eaea70',62);dot(b.x,b.y,r+29,null,'#d7fff4',7)}
 }
 if(f.vortex){
   const w=f.vortex;
   if(w.at>s.time)dot(w.x,w.y,w.r,'#b0569866','#ec97dc',4);
   else drawWhirlpool(w,T)
 }
 function tentacle(x,y,k,a){
   at(x,y,k,a);
   const coords=[];
   for(let j=0;j<=16;j++){
     const v=j/16,t=T*2.7+x*.07;
     coords.push(j*10,Math.sin(v*6+t)*32*v+v*v*18)
   }
   for(let j=0;j<16;j++){
     const i=j*2,w=43-j*2.2;
     line(coords.slice(i,i+4),'#201d45',w+8)
   }
   for(let j=0;j<16;j++){
     const i=j*2,w=43-j*2.2;
     line(coords.slice(i,i+4),'#874391',w);
     dot(coords[i],coords[i+1]-w*.25,w*.19,'#ffb385','#622b58',2)
   }
   end()
 }
 at(b.x,b.y);
 dot(0,0,180,'#1b1b525c');dot(0,0,135,'#11244869');
 for(let i=0;i<8;i++){
   const a=i*TAU/8+.14*Math.sin(T+i);
   tentacle(63*Math.cos(a),63*Math.sin(a),.83+.14*Math.sin(T*2+i),a)
 }
 oval(0,-12,92,101,'#763780','#241d44',7);
 oval(0,-40,77,64,'#ac509c');
 for(let d of [-1,1]){
   for(let j=0;j<3;j++)dot(d*(29+15*j),-76+14*j,9-j,'#d974aa');
   oval(d*43,4,36,23,'#ffd267',ink,6,-d*.37);
   oval(d*40,5,7,18,'#3b1a34');dot(d*38,0,4,'#fff')
 }
 oval(0,52,40,25,'#281839','#4c2146',4);
 for(let i=-2;i<=2;i++)poly([i*13-6,36,i*13+6,36,i*13,54-Math.abs(i)*3],'#ffe5ba');
 end();gauge(b.x,b.y-130,200,b.hp/1200,'#ff5a78');label('KRAKEN',b.x,b.y-148,18,'#ffb1d0');
 for(const m of f.marks){
   const t=m.at-s.time;
   if(t>0){dot(m.x,m.y,93,'#ed36535c','#ff8971',4);dot(m.x,m.y,t*80,null,'#fff799',3)}
   else{oval(m.x,m.y,89,44,'#4de9e6aa','#eaffff',6);tentacle(m.x,m.y,1.08,-1.55)}
 }
}
function reefCoral(x,y,k=1){
 at(x,y,k);
 for(let i=-2;i<=2;i++){
   const u=12*i,v=-37+Math.abs(i)*7;
   for(let j=0;j<2;j++){
     const b=j?'#ff8b67':'#863a50';
     line([0,5,u,-10,u,v],b,j?6:11);
     line([u,v+14,u+7,v+8,u+8,v-1],b,j?4:8)
   }
 }
 end()
}
function drawGrapple(q,ship){
 const sea=Forest.sea,a=Math.atan2(ship.y-q.y,ship.x-q.x);
 const tail=sea.point(q,a,53),head=sea.point(ship,a,-39);
 const taut=clamp(q.board/sea.nav.boarding.hookTime,0,1);
 const d=dist(q,ship);
 if(d>95){
   const cord=[tail.x,tail.y,(tail.x+head.x)/2,(tail.y+head.y)/2+12*(1-taut),head.x,head.y];
   line(cord,ink,8);line(cord,'#f1ae5e',4);
   c.setLineDash([3,5]);line(cord,'#774428',3);c.setLineDash([])
 }
 at(head.x,head.y,1,a);
 const iron=[-14,0,9,0,14,-7,11,-14,5,-12];
 line(iron,ink,10);line(iron,'#d7e1ed',5);
 dot(-12,0,5,'#893e31',ink,2);end();
 gauge(ship.x,ship.y-113,118,taut,'#ff934d');
 label('Hak · zryw!',ship.x,ship.y-131,16,'#ffe293')
}
function drawDeckRaid(ship){
 const raid=ship.deckRaid,sea=Forest.sea,source=s.fleet.corsairs[raid.source];
 const large=ship.vessel>=3,action=sea.nav.boarding.status(s,ship);
 if(!action?.raid)return;
 for(const foe of raid.foes){
   const leap=clamp((s.time-raid.start)*2.65,0,1);
   const endPoint=sea.point(ship,ship.course+foe.side*(large?1.05:1.32),large?54:47);
   const x=source.x+(endPoint.x-source.x)*leap;
   const y=source.y+(endPoint.y-source.y)*leap-Math.sin(leap*Math.PI)*58;
   const flash=foe.flash>s.time;
   const counter=foe===action.target&&action.counter;
   const wind=foe.at-s.time<.85;
   at(x,y,.76,Math.atan2(ship.y-y,ship.x-x));
   if(wind||flash){
     dot(0,0,39,flash?'#ffefa566':'#ed403a55',counter?'#ffe77c':'#ff7160',4);
     if(counter)star(-32,-28,9,'#ffe77c')
   }
   islandAnimal({x:0,y:0,angle:flash?.9:wind?-.85:0,pirate:true,kind:'sabre',onDeck:true});
   if(flash)line([-24,-29,-3,-12,28,33],'#ffe8ae',5);
   end();
   const side=x<ship.x?-1:1;
   for(let i=0;i<2;i++)dot(x+side*27,y-6+i*11,5,i<foe.hp?'#ff6e56':'#532b37',ink,2)
 }
 const warning=action.counter?'Kontra!':'Abordaż · '+raid.foes.length;
 label(warning,ship.x,ship.y-132,17,action.counter?'#ffe779':'#ffd0a4');
 gauge(ship.x,ship.y-114,114,1-clamp(action.left/1.6,0,1),action.counter?'#ffe15a':'#ff7551')
}
function seaEncounters(sea,p,visible){
 const f=s.fleet,z=p.logbook;
 for(const t of sea.bottles)if(visible(t)&&!z?.maps.includes(t.id)){
   at(t.x,t.y+2*Math.sin(T*2),1,.59);
   dot(0,0,27,'#ffe38466');box(-6,-18,12,16,2,'#a2f6d1',ink,3);box(-5,-21,10,7,1,'#da9a53',brown,2);
   box(-12,-9,24,29,6,'#50c0ac',ink,3);box(-8,-4,16,18,3,'#ffdf95',brown,2);
   star(17,-18,7,'#ffffcb');end();label('Butelka',t.x,t.y-36,14,'#ffe596')
 }
 for(const t of sea.wrecks)if(visible(t)){
   at(t.x,t.y,1,t.angle);
   oval(0,4,100,47,'#1047667d');
   for(let i=-4;i<=4;i++){
     if(i===1)continue;
     const h=35-Math.abs(i)*4;
     box(i*17-9,-h,15,h*2,3,'#976046',brown,3)
   }
   poly([-88,-6,-64,-34,-32,-46,-6,-37,-16,-32,7,-24,-54,-21],'#ce8e55',brown,4);
   poly([10,35,46,16,84,6,66,34,41,43],'#b07746',brown,4);
   seaPennant(-36,-9,true);
   line([-90,10,-54,14,-28,6,-11,11],'#96f1f3',4);
   end();
   if(!z?.loot.includes('w'+t.id)){star(t.x+24,t.y,12,'#fcf49b');label('Wrak',t.x,t.y-85,15)}
 }
 for(const t of sea.dives)if(visible(t)){
   at(t.x,t.y);oval(0,0,114,80,'#3ac9c973');oval(0,0,93,61,'#53e1d880','#75dbd9',3);
   for(let i=0;i<7;i++){
     at(Math.cos(i*2.7)*63,Math.sin(i*2.7)*37,.45+.25*Math.sin(i));rock();end()
   }
   reefCoral(-35,30);reefCoral(51,-2,.75);
   for(let i=0;i<6;i++)dot(15*Math.sin(i+T),15-(T*30+i*33)%73,3+i%3,null,'#cffffc',2);
   label('Rafa',0,-84,16);end()
 }
 for(const q of sea.sites)if(visible(q)){
   if(['camp','cave','temple','volcano','lava'].includes(q.kind))islandRuin(q);
   if(q.kind==='palm')seaPalm(q.x,q.y,.8,0);
   if(q.kind==='banana'&&!(f?.taken['s'+q.id]>s.time)){
     for(let i=0;i<3;i++)line([q.x+i*6-7,q.y-13,q.x+i*6-10,q.y,q.x+i*6-4,q.y+8],'#ffda45',5)
   }
 }
 for(const i of z?.maps||[])if(!z.found.includes(i)){
   const t=sea.buried[i];if(!visible(t))continue;
   for(const d of [-1,1])line([t.x-d*18,t.y-18,t.x+d*18,t.y+18],'#992f24',8);
   star(t.x+17,t.y-16,8,'#ffec96')
 }
 for(const t of f?.piers||[])if(visible(t)){
   at(t.x,t.y,1,t.angle);
   for(let j=-1;j<8;j++){
     box(j*18,-39,18,78,2,j%2?'#ba773f':'#e9ac60',brown,3);
     for(const d of [-1,1])dot(j*18+9,d*29,j%3?2:8,'#ffd188',brown,3)
   }
   end()
 }
 for(const q of Object.values(s.players))if(q.moor&&visible(q.moor)&&!q.sailing){
   const t=q.moor;drawBoat({...q,...sea.point(t,t.angle,103),course:t.angle+Math.PI/2,walk:0})
 }
 if(!f)return;
 for(const q of f.units)if(q.hp&&visible(q))islandAnimal(q);
 for(const q of f.corsairs)if(q.hp&&visible(q)){
   fleetVessel({...q,vessel:4,pirate:true,course:q.angle,walk:1,hull:255});
   if(q.aim){
     const t=sea.point(q,q.angle,780);
     c.setLineDash([14,11]);line([q.x,q.y,t.x,t.y],'#ffb481',5);c.setLineDash([])
   }
   gauge(q.x,q.y-91,97,q.hp/195,'#ff6e58');
   label('Piraci',q.x,q.y-105,16,'#ffcf95');
 }
 krakenArt(f,p,visible);
 for(const t of f.rounds)if(visible(t)){
   at(t.x,t.y,1,Math.atan2(t.vy,t.vx));
   if(t.type==='spear'||t.type==='bolt'){
     line([-41,0,2,0],'#643d26',6);line([-40,-1,2,-1],'#ffde87',2);
     poly([8,0,-12,-8,-8,0,-12,8],'#def4ef',ink,2)
   }else{
     line([-50,0,0,0],t.type==='bomb'?'#ff863a':'#ffe6b4',6);dot(0,0,11,'#484256',ink,3);dot(2,-3,3,'#e1dae0')
   }
   end()
 }
 if(p.catchAt){
   const bite=s.time>=p.catchAt;
   line([p.x+18,p.y,p.x+108,p.y+22],'#e1fff6',1.8);
   dot(p.x+108,p.y+22,8,bite?'#ffee62':'#ed574b',ink,2);
   if(bite)label('E!',p.x+108,p.y-4,24,'#ffe186')
 }
}
function marineWeather(p){
 if(!Forest.sea?.coastal(p))return;
 const {wind,storm}=Forest.sea.weather(s.time);if(!storm)return;
 c.save();
 c.fillStyle='#101a39';c.globalAlpha=.46*storm;c.fillRect(0,0,W,H);
 const phase=s.time%6.7;
 if(phase<.12||phase>.21&&phase<.26){
   c.fillStyle='#c6dcff';c.globalAlpha=.38*storm;c.fillRect(0,0,W,H);
   const x=W*(.5+.29*Math.sin(Math.floor(s.time/6.7)));
   line([x,0,x-45,90,x+2,83,x-84,204],'#f4faff',6)
 }
 c.globalAlpha=.6*storm;
 for(let i=0;i<(graphics==='fast'?60:168);i++){
   const k=Math.cos(wind)*18,x=(i*841+T*13*k+W*(1+Math.ceil(T*250/W)))%W,y=(i*133+T*640)%H;
   line([x,y,x+k,y+32],'#b0e2ff',1.8)
 }
 c.restore()
}
function seaRoom(p){
 const q=p.roomSea,reef=q.kind==='reef',nav=Forest.sea.nav;
 const scale=Math.min(Z,Math.max(.7,W/790),H/520);
 const bg=c.createLinearGradient(0,0,0,H);
 bg.addColorStop(0,reef?'#238aa2':'#171624');bg.addColorStop(1,reef?'#0c2748':'#0a0c12');
 c.fillStyle=bg;c.fillRect(0,0,W,H);
 at(W/2,H/2,scale);c.translate(-q.x,-q.y);
 oval(0,0,373,268,reef?'#105778':'#3e3644',reef?'#2989a1':'#24232f',11);
 oval(0,0,334,230,reef?'#17748b':'#54464d');
 const random=rng(q.id+348);
 for(let i=0;i<115;i++){
   const a=random()*TAU,d=random();
   oval(331*d*Math.cos(a),228*d*Math.sin(a),random()*7+3,4,reef?'#329698':'#806863')
 }
 for(let i=0;i<55;i++){
   const a=i/55*TAU;
   at(372*Math.cos(a),265*Math.sin(a),.69+random()*.32,a);
   rock();end()
 }
 for(const [x,y,r] of nav.chamber(q).stones){
   at(x,y,r/31);rock();end();
   if(reef)reefCoral(x-15,y+16,.85)
 }
 if(reef){
   for(let i=0;i<12;i++){
     at((i*177+T*39)%620-310,Math.sin(i*18+T*.6)*144,.68);
     poly([-4,0,-24,-10,-24,10],'#ec996e',ink,2);
     oval(2,0,16,10,i%2?'#f4a84e':'#8fcfcd',ink,2);
     line([2,-7,2,7],'#ffe7ca',5);dot(11,-2,2,ink);end()
   }
   for(let i=0;i<5;i++){
     const x=139*i-272+Math.sin(i+T)*22;
     poly([x,-380,x+32,-380,x+122,280,x+24,280],'#b7fff410')
   }
 }
 if(!reef)for(const g of s.fleet.guards||[]){
   if(!g.hp||g.den!==q.id)continue;
   at(g.x,g.y,1,g.angle);
   if(g.wind)dot(32,0,50,'#ea354353','#ff8a75',3);
   for(const d of [-1,1]){
     const flap=d*(36+9*Math.sin(16*T));
     poly([-14,0,-24,d*15,-11,d*21,-18,flap,10,flap*.83,12,d*13,5,0],'#794e98','#231b33',3)
   }
   dot(0,0,17,g.flinch>s.time?'#ffd6cc':'#3e2e58','#231b33',3);
   for(const d of [-1,1])dot(9,6*d,3,'#ffb05a');
   end();gauge(g.x,g.y+29,42,g.hp/56,'#ec6775')
 }
 nav.chamber(q).loot.forEach(([x,y,kind],i)=>{
   if(s.fleet.taken[nav.roomKey(q,i)])return;
   at(x,y);
   if(kind==='shell'){
     oval(0,5,28,21,'#ba749d','#412c4d',4);
     for(let j=-2;j<=2;j++)line([0,20,j*11,-8],'#f098ac',3);
     dot(0,-6,15,'#ecdbff','#684d84',3);dot(4,-11,6,'#fff')
   }else if(kind==='idol'){
     for(const d of [-1,1])box(d*33-10,-24,20,58,4,'#43948d','#153d4e',4);
     box(-54,-36,108,19,3,'#89b88d','#163e4c',4);star(0,3,21,'#ffde72')
   }else{
     at(0,0,.8);rock();end();
     for(let j=-1;j<=1;j++){
       at(j*15,2,.8,j*.45);
       poly([-10,-19,0,-40,11,-22,7,9,-7,9],kind==='ore'?'#41efd5':'#653497',ink,3);
       line([-5,3,-6,-18,0,-33],'#d2f3ff',3);end()
     }
   }
   star(19,-22+3*Math.sin(T*3),7,'#fff7b4');end()
 });
 for(const a of Object.values(s.players))if(a.roomSea?.kind===q.kind&&a.roomSea.id===q.id){
   const {x,y}=a.roomSea;
   hero({...a,x,y,sailing:false,mode:0});c.globalAlpha=1;
   if(!reef)gauge(x,y+47,62,a.hp/100,'#77e456');
   if(reef){
     dot(x,y,36,'#9cfaff22','#a0f4ed',2);
     for(let i=0;i<6;i++)dot(x+Math.sin(T+i)*12,y-36-(T*33+16*i)%80,2+i%4,null,'#d7faff',2)
   }
 }
 end();
 const info=s.events.findLast(e=>e.to===p.id&&e.type==='info'&&s.time-e.t<1.6);
 if(info&&info.label)label(info.label,W/2,H/2-78,15,info.color||'#fff5ae');
 if(reef){
   gauge(W/2,H-111,184,q.air/(18+(p.logbook.bell?16:0)+8*p.logbook.gems[3]),q.air<6?'#ff8059':'#8efffe');
   label('Tlen · '+Math.ceil(q.air)+' s',W/2,H-129,17)
 }
}
