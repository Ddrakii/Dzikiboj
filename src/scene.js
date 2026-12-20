"use strict";
function offscreen(w,h,draw){
 const buffer=document.createElement('canvas'),old=c;
 buffer.width=w;buffer.height=h;c=buffer.getContext('2d');c.lineJoin=c.lineCap='round';
 try{draw()}finally{c=old}return buffer
}
let ground;
const makeGround=()=>offscreen(Ruins.expanded?4096:3150,Ruins.expanded?4096:3150,()=>{
 const half=Forest.span/2,k=c.canvas.width/Forest.span,size=Forest.size;c.scale(k,k);
 c.translate(half,half);
 const rand=rng(881^Ruins.seed),coord=()=>rand()*Forest.span-half;
 c.fillStyle='#92c956';c.fillRect(-half,-half,Forest.span,Forest.span);
 for(let i=0;i<(Ruins.expanded?4450:1150);i++){
   at(coord(),coord(),.5+rand(),rand()*6);c.scale(1,.75);
   poly(ring(5,90,75),['#77b74b55','#badf5b50','#81be515e'][i%3]);end()
 }
 const {streams,crossings,ponds,water,onBridge}=Forest.landscape;
 const points=path=>path.flatMap(t=>[t.x,t.y]);
 for(let i=0;i<(Ruins.expanded?45200:13100);i++){
   const x=coord(),y=coord(),k=rand()+.4;
   if(i%5===0)tuft(x,y,k,i%10?'#69a843':'#bcdf5e');
   else if(i%57===0){
    for(let j=0;j<3;j++){
      at(x+rand()*22,y+rand()*18,k*.8);
      for(let z=0;z<4;z++)dot(3*Math.cos(z*1.57),3*Math.sin(z*1.57),2.6,i%2?'#fffbd9':'#ffe052');
      dot(0,0,2,'#ee9232');end()
    }
   }else oval(x,y,rand()*4+1,rand()*1.7+.8,i%2?'#619d384a':'#d7f27866')
 }
 if(Ruins.expanded){wildGround(rand,coord);regionGround()}
 // Paint each band across the entire watershed before the next, including confluences.
 let band=0;
 for(const [pad,color] of [[32,'#77ad49'],[26,'#edc879'],[15,'#fcdfa1'],[4,'#90ece1'],[-5,'#48cdd6'],[-22,'#33b6d2']]){
   for(const stream of streams)line(points(stream.path),color,(stream.radius+pad)*2);
   for(const pond of ponds){
     const outline=pond.path.map(p=>{
       const a=Math.atan2(p.y-pond.y,p.x-pond.x);
       return {x:p.x+pad*Math.cos(a),y:p.y+pad*Math.sin(a)}
     });
     poly(points(outline),regionalWater[pond.kind]?.[band]||color)
   }
   band++
 }
 function riverbank(path,radius){
   for(let i=1;i<path.length;i++){
     const t=path[i],a=Math.atan2(t.y-path[i-1].y,t.x-path[i-1].x);
     for(const side of [-1,1]){
       if(!radius&&side>0||rand()>.64)continue;
       const d=side*(radius+9+rand()*15),x=t.x-Math.sin(a)*d,y=t.y+Math.cos(a)*d;
       if(onBridge(x,y,74)||water(x,y,2))continue;
       const kind=Forest.landscape.biomes.at(x,y);
       if(kind==='marsh'&&i%5===0)cattails(x,y,.8+rand()*.5);
       else if(kind==='snow')dot(x,y,rand()*4+2,'#eefcff');
       else if(i%9===0){at(x,y,rand()*.28+.13);rock();end()}
       else if(i%11===0)tuft(x,y,1.4,'#4c873f');
       else dot(x,y,rand()*3+1,'#d7ab69')
     }
   }
 }
 for(const stream of streams)riverbank(stream.path,stream.radius);
 for(const pond of ponds){
   riverbank(pond.path,0);
   if(pond.kind==='snow'){
     for(let i=0;i<8;i++){
       const t=pond.path[12*i];
       at(pond.x+(t.x-pond.x)*.84,pond.y+(t.y-pond.y)*.84,.5+rand()*.6,i*1.1);
       poly(ring(5,22,17),'#edffff','#96d7ed',3);end()
     }
     continue
   }
   for(let i=0;i<5;i++){
     const t=pond.path[9+17*i];
     at(pond.x+(t.x-pond.x)*.77,pond.y+(t.y-pond.y)*.77,1,rand()*TAU);
     for(let j=0;j<3;j++){
       at(j*15,j%2*17,.72+rand()*.35,rand()*TAU);
       c.beginPath();c.arc(0,0,13,.4,5.9);c.lineTo(0,0);c.closePath();paint('#7ec455','#308266',2);
       if(j===1&&i%2){
         for(let l=0;l<5;l++)oval(Math.cos(l*1.257)*5,Math.sin(l*1.257)*5,6,3,'#fff0ed',null,0,l*1.257);
         dot(0,0,3,'#ffb62e')
       }
       end()
     }
     end()
   }
 }
 for(const b of crossings){
   at(b.x,b.y,1,b.angle);c.scale(b.half/150,1);
   box(-153,-49,306,105,4,'#57382680');
   for(let i=-7;i<=7;i++){
    let h=46+rand()*4;
    box(i*20-10,-h,20,h*2,3,i%2?'#c98749':'#da9d56',brown,2.4);
    line([i*20-6,-40,i*20-6,37],'#ecb06b',2.5);
    for(let d of [-1,1])dot(i*20,d*35,2.3,brown)
   }
   for(let d of [-1,1]){
    box(-152,d*43-5,304,10,3,'#8e532e',brown,3);
    for(let x=-140;x<=140;x+=70){dot(x,d*43,11,'#cc8047',brown,3);dot(x,d*43,6,'#ffd286')}
   }
   end()
 }
 if(Forest.sea)line([-size,size,-size,-size,size,-size,size,size],'#29394399',12);
 else box(-size,-size,2*size,2*size,20,null,'#29394399',12)
});
// The overview is intentionally small. Repaint the banks and decks in the visible
// terrain tiles at display scale. Use segment indices for stable details at tile seams.
function riverTile(x,y,unit){
 const {streams,crossings,onBridge,water,biomes}=Forest.landscape;
 const close=(t,pad)=>t.x>=x-pad&&t.y>=y-pad&&t.x<=x+unit+pad&&t.y<=y+unit+pad;
 const parts=[];
 for(const stream of streams){
   const {path,radius}=stream;
   let run;
   for(let i=0;i<path.length;i++){
     if(!close(path[i],radius+74)){run=null;continue}
     if(!run){run={stream,start:i,points:[]};parts.push(run)}
     run.points.push(path[i].x,path[i].y)
   }
 }
 for(const [pad,color] of [[37,'#567f4285'],[32,'#668f46'],[28,'#bf9659'],[25,'#edc77c'],[15,'#ffe3aa'],[5,'#fff0c1'],[2,'#90ece3'],[-6,'#54cfd6'],[-16,'#3ebfce'],[-25,'#31b5cf'],[-39,'#2caecb']]){
   for(const {stream,points} of parts)if(points.length>2)line(points,color,2*(stream.radius+pad))
 }
 for(const {stream,start,points} of parts){
   const {radius,path}=stream;
   for(let i=Math.max(start,1);i<start+points.length/2;i++){
     const a=path[i-1],t=path[i],angle=Math.atan2(t.y-a.y,t.x-a.x);
     for(const side of [-1,1]){
       const random=rng((Ruins.seed^Math.imul(i,68539)^side*1937)>>>0);
       const d=side*(radius+10+random()*14),u=t.x-Math.sin(angle)*d,v=t.y+Math.cos(angle)*d;
       if(onBridge(u,v,24)||water(u,v,5))continue;
       const biome=biomes.at(u,v);
       if((i+side)%13===0){
         at(u,v,.66+random()*.55,angle+side*.4);
         poly([-11,2,-7,-5,2,-8,9,-4,12,4,4,8,-8,6],'#797979','#475057',1.8);
         poly([-8,0,-5,-5,1,-6,8,-3,6,2,-2,4],'#a2abb2');
         line([-6,-2,0,-5,4,-4],'#d2d6d4',1.7);
         dot(14,6,2.1,'#afa08b','#795e40',1.2);end()
       }else if((i+side)%9===0){
         if(biome==='marsh')cattails(u,v,.81);
         else tuft(u,v,1.3,biome==='snow'?'#f8fffb':'#508943')
       }else{
         oval(u,v,1+random()*2.5,1+random()*1.5,'#a873405e',null,0,angle);
         dot(u+4,v-3,1.3,'#fff3c9')
       }
       if(i%5===0){
         at(t.x,t.y,1,angle);
         line([-9,side*(radius-4),-2,side*(radius-3),7,side*(radius-4)],'#edfff3bc',2);
         end()
       }
     }
   }
 }
 for(const b of crossings)if(close(b,b.half+67))bridgeDeck(b)
}
function bridgeDeck(b){
 const random=rng((b.x*57+b.y*793)|0);
 at(b.x,b.y,1,b.angle);c.scale(b.half/150,1);
 box(-154,-48,309,108,7,'#34243157');
 box(-151,-49,302,99,5,'#613a26','#45281e',3.2);
 for(let i=-7;i<=7;i++){
   const h=46+random()*3;
   at(i*20,0);
   box(-10,-h,20,h*2,2.6,['#cd8d4b','#df9e55','#d6934c','#efac60'][(i+7)%4],'#663d27',2.2);
   line([-7,-40,-7,38],'#ffd28c',2);
   line([7,-40,7,38],'#985626',1.6);
   for(let j=0;j<3;j++){
     const a=-4+random()*8,y=-33+random()*47;
     line([a,y,a+1.6,y+6,a,y+10+random()*7],'#9c572d82',1.35)
   }
   if((i+8)%4===0)oval(1,random()*36-18,2,5,'#bd743a','#a35e31',1.2);
   for(const side of [-1,1]){dot(0,side*32,2.5,'#443634');dot(-.55,side*32-.6,1.1,'#dbc7a1')}
   end()
 }
 for(const side of [-1,1]){
   const y=side*43;
   box(-152,y-6,304,13,3,'#88502c','#462d21',2.6);
   line([-147,y-3,146,y-3],'#bf8045',2.4);
   for(let x=-140;x<=140;x+=70){
     for(const k of [-16,-12,12,16])line([x+k-1,y-6,x+k+1,y+6],'#e7bd77',2.3);
     dot(x+1,y+3,11,'#6a391e','#3f2a23',2.4);
     dot(x,y,10,'#c27a3c','#492b1c',2.6);
     dot(x,y,6.6,'#f1bd76');dot(x,y,3.8,null,'#bb773e',1.2);
     line([x-6,y-3,x-3,y-5,x,y-6],'#ffdfa1',1.5)
   }
 }
 end()
}
const sprites=new Map();
function sprite(t,v){
 if(t.type==='fallen')return fallenTree(t,v);
 const tree=t.type==='oak'||t.type==='pine';
 const key=tree?t.biome+(t.biome==='forest'?t.type:'tree')+(t.id%6):t.type==='berries'?'berries':t.biome+t.type;
 if(!sprites.has(key))sprites.set(key,offscreen(420,420,()=>{at(210,210,2);woodNode(t);end()}));
 c.drawImage(sprites.get(key),-105,-105,210,210)
}
// The big overview is only sampled when a tile enters the camera. Store
// terrain and intact trees together at display scale. Damage stays live.
const surfaceCache={tiles:new Map(),bins:new Map(),source:null,scale:0};
function clearSurface(){
 for(const tile of surfaceCache.tiles.values())tile.image.width=0;
 surfaceCache.tiles.clear();surfaceCache.bins.clear();surfaceCache.source=null
}
function drawSurface(s,nodes,me){
 const {tiles,bins}=surfaceCache,scale=Z*D,side=512,unit=side/scale;
 const half=Forest.span/2,ratio=ground.width/Forest.span;
 if(surfaceCache.source!==nodes||surfaceCache.scale!==scale){
   clearSurface();surfaceCache.source=nodes;surfaceCache.scale=scale;
   for(const t of nodes){
     const pad=105*t.k;
     for(let x=Math.floor((t.x-pad)/unit);x<=Math.floor((t.x+pad)/unit);x++)
       for(let y=Math.floor((t.y-pad)/unit);y<=Math.floor((t.y+pad)/unit);y++){
         const key=x*1024+y;
         if(!bins.has(key))bins.set(key,[]);
         bins.get(key).push(t)
       }
   }
 }
 const left=Math.round(me.x*scale-canvas.width/2),top=Math.round(me.y*scale-canvas.height/2);
 const dynamic=new Set(),limit=Math.max(16,(Math.ceil(canvas.width/side)+2)*(Math.ceil(canvas.height/side)+2));
 c.save();c.resetTransform();
 for(let tx=Math.floor(left/side);tx*side<left+canvas.width;tx++){
   for(let ty=Math.floor(top/side);ty*side<top+canvas.height;ty++){
     const key=tx*1024+ty,list=bins.get(key);
     let signature='';
     if(list)for(const t of list)if(s.patch[t.id]){
       signature+=t.id+',';dynamic.add(t)
     }
     let tile=tiles.get(key);
     if(tile)tiles.delete(key);
     if(!tile||tile.signature!==signature){
       if(tile)tile.image.width=0;
       const x=tx*unit,y=ty*unit;
       const image=offscreen(side,side,()=>{
         c.drawImage(ground,(x+half)*ratio,(y+half)*ratio,unit*ratio,unit*ratio,0,0,side,side);
         at(-x*scale,-y*scale,scale);riverTile(x,y,unit);hillTile(x,y,unit);seaTile(x,y,unit);end();
         if(list)for(const t of list)if(!s.patch[t.id]){
           at((t.x-x)*scale,(t.y-y)*scale,t.k*scale);sprite(t);end()
         }
       });
       tile={signature,image}
     }
     tiles.set(key,tile);
     c.drawImage(tile.image,tx*side-left,ty*side-top)
   }
 }
 c.restore();
 while(tiles.size>limit){
   const key=tiles.keys().next().value;
   tiles.get(key).image.width=0;tiles.delete(key)
 }
 return dynamic
}
// These gradients cover the entire screen. Rasterise once per viewport,
// with a separate texture for torchlight and the underground vignette.
const shades=new Map();
function shadeScreen(kind,opacity,inner,outer,start,finish){
 const key=[W,H,D,inner,outer].join('/');
 let shade=shades.get(kind);
 if(!shade||shade.key!==key){
   const image=offscreen(canvas.width,canvas.height,()=>{
     c.scale(D,D);
     const g=c.createRadialGradient(W/2,H/2,inner,W/2,H/2,outer);
     g.addColorStop(0,start);g.addColorStop(1,finish);
     c.fillStyle=g;c.fillRect(0,0,W+4,H+4)
   });
   shade={key,image};shades.set(kind,shade)
 }
 c.save();c.resetTransform();c.globalAlpha=opacity;c.drawImage(shade.image,0,0);c.restore()
}
function gauge(x,y,w,value,f){
 box(x-w/2-2,y-2,w+4,10,5,'#27272c');
 if(value>0)box(x-w/2,y,Math.max(3,w*value),6,4,f)
}
function building(o,ghost=false){
 if(House.isPart(o.mode))return homeArt(o,ghost);
 if(Farm.isFarm(o))return farmBuilding(o,ghost);
 if(o.mode===16){
   chest(o,false);
   const tag=Inventory.category(o);
   if(o.group){
     box(o.x-13,o.y-22,26,8,3,tag.color,ink,2.4);
     for(const x of [-9,9])dot(o.x+x,o.y-18,1.3,ink)
   }
   label(tag.name,o.x,o.y-35,14,tag.color);return
 }
 at(o.x,o.y);
 if(!ghost)shadow(36,24,7);
 if(o.mode===4){
  const g=c.createRadialGradient(0,-12,9,0,-12,82);g.addColorStop(0,'#ffb83d88');g.addColorStop(1,'#ffb83d00');dot(0,-12,82,g);
  for(let i=0;i<7;i++){
   let k=(T*.65+i*.23)%1;dot(Math.sin(i*37+k*4)*13,-20-50*k,3-k*2,'#ffec70')
  }
 }
 if(o.mode===6){
   const next=s.build.find(n=>n!==o&&Forest.wall(n.mode)&&dist(n,o)<78);
   at(0,0,1,next?Math.atan2(next.y-o.y,next.x-o.x):o.axis);
   gate(o.open);end()
 }else if(o.mode===36)stableArt();else icons[o.mode]();
 if(!ghost&&o.mode===12)label(items[o.mode].name,0,-38,14,'#ffe599','center',4);
 if(o.hp<items[o.mode].hp)gauge(0,32,49,o.hp/items[o.mode].hp,'#81df54');
 end()
}
function render(s,nodes,me,mode,extra=extraAction(me)){
 if(me.roomSea)return seaRoom(me);
 if(me.cellar)return sagaCellar(me);
 const dx=W/2/Z,dy=H/2/Z;
 const visible=t=>Math.abs(t.x-me.x)<dx+136&&Math.abs(t.y-me.y)<dy+146&&(!t.cave&&!me.cave||t.cave===me.cave);
 const below=Ruins.below(me);
 const climate=Forest.landscape.biomes.at(me.x,me.y);
 c.fillStyle=below?'#17131e':({marsh:'#2d5144',snow:'#8fadc5',desert:'#b77e45',forest:'#488247'})[climate];c.fillRect(0,0,W,H);
 at(W/2,H/2,Z);c.translate(-me.x,-me.y);
 const changed=below?null:drawSurface(s,nodes,me);
 if(!below)drawSea(me,visible,dx,dy);
 drawRuins(s,me,visible);
 for(const pair of Ruins.stairs)if(pair.shaft){
   const t=below?pair.bottom:pair.top;
   if(!visible(t))continue;
   shaftSteps(t,!below);
   if(dist(t,me)>74)label((below?'Wyjście · ':'')+pair.place,t.x,t.y-(below?49:86),15,below?'#acfdd6':'#ffe6a4','center',4)
 }
 if(below){grotto(s,me,visible);mineArt(me,visible)}else surfaceTravels(me,visible);
 if(!below&&Math.abs(me.x-Ruins.cemetery.x)<dx+425&&Math.abs(me.y-Ruins.cemetery.y)<dy+365){
   const t=Ruins.cemetery;
   at(t.x,t.y);graveyard();end();
   steps(t,true,true);
   if(dist(t,me)>74)label('Krypta Władcy',t.x,t.y+67,16,'#a1ffca','center',4)
 }
 if(!below&&!me.cave&&Math.abs(me.x-Forest.village.x)<dx+560&&Math.abs(me.y-Forest.village.y)<dy+480){drawVillage(s.time,s.watch,me,s.cryptOpen);if(s.saga)sagaTown(me)}
 const lord=s.mobs.find(m=>m.lord);
 if(Math.abs(me.x-Forest.arena.x)<dx+725&&Math.abs(me.y-Forest.arena.y)<dy+725)cursedGround(lord);
 if(s.cryptOpen&&visible(Forest.crypt)){
   const {x,y}=Forest.crypt;
   at(x,y);
   poly([-19,0,-19,-31,-12,-42,0,-49,12,-42,19,-31,19,0],'#141321');
   if(!me.crown){
     const light=c.createRadialGradient(0,-12,1,0,-12,62);
     light.addColorStop(0,'#ffca44dc');light.addColorStop(1,'#ffb63100');dot(0,-12,62,light);
     at(0,-13+Math.sin(T*3)*4,1.15);royalCrown();end();
     for(let i=0;i<6;i++)star(Math.cos(i*2.7)*28,6-(T*12+i*11)%56,3,'#fff2ab');
     label('Korona Władcy',0,35,15,'#ffea8b')
   }
   end()
 }
 if(!below){
   for(const stream of Forest.landscape.streams){
     const path=stream.path;
     for(let i=0;i<path.length-6;i+=6){
       if(!visible(path[i]))continue;
       const t=(T*.92+i*.119)%1,offset=t*5,j=i+Math.floor(offset);
       const a=path[j],b=path[j+1],angle=Math.atan2(b.y-a.y,b.x-a.x);
       const d=Math.sin(i*37)*stream.radius*.72;
       const x=a.x+(b.x-a.x)*(offset%1)-Math.sin(angle)*d,y=a.y+(b.y-a.y)*(offset%1)+Math.cos(angle)*d;
       if(Forest.onBridge(x,y,18))continue;
       at(x,y,1,angle);c.globalAlpha=.72*Math.sin(t*Math.PI);
       line([-12,0,2,0,9,-1],'#aefff7',2.3);dot(14,-1,1.4,'#d4fff8');
       if(i%18===0)line([-4,6,7,6],'#a6efef',1.7);
       end()
     }
   }
   for(const t of Forest.landscape.ponds)if(dist(t,me)<1400)for(let i=0;i<24;i++){
     const x=t.x+Math.cos(i*54)*t.rx*.59,y=t.y+Math.sin(i*7)*t.ry*.58;
     line([x-6,y,x+Math.sin(i+T)*5+6,y],'#a2f5ee9e',2.5)
   }
 }
 if(changed)for(const t of changed){
   if(!visible(t))continue;
   const v=s.patch[t.id];
   if(v?.cleared)continue;
   if(v?.hp===0){if(t.type==='oak'||t.type==='pine')stump(t,v,s.time);continue}
   at(t.x,t.y,t.k, v&&s.time-v.hit<.14?Math.sin((s.time-v.hit)*43)*.09:0);sprite(t,v);if(v&&t.type!=='fallen')damagedNode(t,v);end();
   if(v&&s.time-v.hit<3)gauge(t.x,t.y+t.r+22,48,v.hp/t.hp,'#ffd765')
 }
 for(const b of s.build)if(House.floor(b.mode)&&visible(b))building(b);
 if(visible(camp))building({...camp,mode:4});
 drawCaches(me,visible);
 for(const t of s.shrines)if(visible(t))shrine(t,me);
 for(const b of s.build)if(!House.floor(b.mode)&&visible(b))building(b);
 if(!below&&!Forest.buildingMode(mode)&&mode!==7)highlightStation(extra?.[2]);
 if(me.cave){
   const cave=Ruins.relief.caves[me.cave-1];
   const fade=revealCave(cave,me);
   c.save();c.globalAlpha=fade;
   for(const ore of cave.ores)drawDeposit(ore,s.mined[ore.id]);
   label('Wyjście · 0',cave.x,cave.y+92,15,'#ffecbc','center',4);c.restore()
 }
 drawExpansion(me,visible);sagaField(me,visible);
 for(const t of s.drops)if(visible(t)&&Ruins.same(me,t))drawLoot(t);
 drawTripObjects(me,visible);drawBeacons(me,visible);
 for(const m of s.mobs)if(m.attack&&visible(m))dangerZone(m);
 for(const m of s.mobs)if(visible(m)){
   if(m.stunnedUntil>s.time&&m.frostUntil>s.time)dot(m.x,m.y,m.r+8,'#7ae8ff99','#ccfcff',4);
   if(m.venom>s.time)dot(m.x,m.y,m.r+4,'#98d34570','#caff70',3);
   if(m.champion!=null){drawBeast(m);continue}
   if(m.blood){dot(m.x,m.y,33,'#fa304b6a');zombie(m);gauge(m.x,m.y+35,50,m.hp/m.max,'#ec4056');continue}
   if(m.dragon){dragonArt(m);continue}
   if(m.bat){batArt(m);continue}
   if(m.golem){stoneGuardian(m);continue}
   if(m.queen){queenArt(m);continue}
   if(m.species==='croc'&&Forest.wet(m.x,m.y))oval(m.x,m.y,49,32,null,'#dcffbf99',2,m.angle)
   if(m.shade){
     at(m.x,m.y);dot(0,0,34,'#8844c47a');end();zombie(m);
     gauge(m.x,m.y+35,46,m.hp/m.max,'#d784ff');continue
   }
   if(m.guard||m.undead==='skeleton'){
     sentry(m);enemyKit(m);
     if(m.searching&&m.trace?.until>s.time&&!m.windup){
       at(m.x,m.y-m.r-19+2*Math.sin(T*5));
       dot(0,0,11,'#443531',ink,2.4);label('?',0,-1,16,'#ffe690','center',0);end()
     }
     continue
   }
   if(m.lord){deathLord(m);continue}
   if(m.raid||m.servant||m.undead==='zombie')zombie(m);else if(m.species)wildAnimal(m);else boar(m);
   if(m.kit)enemyKit(m);
   if(m.anger>0||m.raid||m.servant||m.undead||m.attack)gauge(m.x,m.y+(m.species==='deer'?43:33),46,m.hp/m.max,'#ff6655')
 }
 for(const a of s.shots)if(visible(a)){
   at(a.x,a.y,1,Math.atan2(a.vy,a.vx));
   if(a.reflected){line([-48,0,0,0],'#44f5ff8a',9);line([-38,0,0,0],'#a2ffff',4)}
   if(a.ember){amberLight(0,0,30,.8);line([-37,0,0,0],'#ffab49',4)}
   projectile(a.mode);end()
 }
 for(const a of s.bolts)if(visible(a)){
   at(a.x,a.y,1,Math.atan2(a.vy,a.vx));line([-36,0,3,0],'#fa4338',7);
   projectile(8);poly([15,0,3,-6,3,6],'#ffcc6c');end()
 }
 if(!below&&!me.cave&&Forest.buildingMode(mode)&&!House.isPart(mode)){
   const o=Forest.preview({...me,mode},s,nodes),ok=o.ok&&(Forest.technology(mode)?Forest.available(me,mode):items[mode].cost.every((n,i)=>n<=me.bag[i]));
   if(mode===Farm.well){
     dot(o.x,o.y,Farm.radius,'#5ee4ff1f');
     at(o.x,o.y);c.setLineDash([12,8]);dot(0,0,Farm.radius,null,'#aff7ffba',2);end();
     for(const b of s.build)if(b.mode===Farm.bed&&dist(o,b)<=Farm.radius)box(b.x-34,b.y-35,68,70,10,null,'#90f1ff',3)
   }
   if(mode===Farm.bed){
     box(o.x-36,o.y-36,72,72,10,ok?'#89ff7380':'#ff533d88',ok?'#ebffbd':'#ed4738',3);
     if(o.snapped)for(const d of [-1,1])for(const e of [-1,1])dot(o.x+32*d,o.y+32*e,3.8,'#fff8ba','#29764a',1)
   }else dot(o.x,o.y,o.r+4,ok?'#89ff7380':'#ff533d88',ok?'#ebffbd':'#ed4738',3);
   c.globalAlpha=.72;building({...o,mode},true);c.globalAlpha=1
 }
 if(!below&&!me.cave&&House.isPart(mode))homeGrid(me,mode);
 expansionFloors(me,visible);
 const actors=Object.values(s.players).filter(p=>p!==me);
 actors.push(me);
 // All hulls go under all crew members, including remote gunners.
 for(const p of actors)if(p.sailing&&!p.dead&&!p.roomSea&&visible(p))drawBoat(p);
 for(const q of s.fleet?.corsairs||[])if(q.hook!=null&&s.players[q.hook]&&visible(s.players[q.hook]))drawGrapple(q,s.players[q.hook]);
 for(const p of actors){
   if(p===me&&!below&&!me.cave&&!me.deck){
     drawRoofs(s,me,visible,House.isPart(mode));
     if(mode===7&&!me.dead)repairHighlight(me,s)
   }
   if(p.roomSea||p.dead||!Ruins.same(me,p))continue;
   if(p!==me&&Forest.town.room(p)&&Forest.town.room(p)!==Forest.town.room(me))continue;
   if(p.relic){amberLight(p.x,p.y,57,.41);emberSigil(p.x+40,p.y-22+Math.sin(T*3)*4,.74)}
   if(Forest.wet(p.x,p.y))oval(p.x,p.y,34+Math.sin(T*5)*3,27,null,'#b4fffe88',3);
   if(p.sleep){
     const bed=s.build.find(b=>b.id===p.sleep.bed);
     if(bed){drawSleeper(p,bed);continue}
   }
   if(p.tram){at(p.x,p.y,1.4,p.angle);tramArt();end()}
   expeditionActors(s,p);
   if(Saga.active(p,4,s.time))c.globalAlpha=.35;
   hero(p.aboard?{...p,sailing:true,course:p.angle,walk:0}:p===me?{...p,mode}:p);
   c.globalAlpha=1;
   const seated=p.aboard||p.sailing&&actors.some(q=>q.aboard===p.id);
   if(seated){
     if(p===me)dot(p.x,p.y,31,null,'#fff4b8',2.5);
     const captain=p.aboard?s.players[p.aboard]:p;
     if(captain&&p===me){
       gauge(captain.x,captain.y+89,82,p.hp/100,'#77e456');
       gauge(captain.x,captain.y+100,82,(captain.hull??100)/Forest.sea.maxHull(captain),captain.hull<35?'#ff785f':'#65daf1')
     }
   }else{
     label(p.name,p.x,p.y-52,16,'#fff','center',4);
     gauge(p.x,p.y+42,62,p.hp/100,'#77e456');
     if(p.sailing)gauge(p.x,p.y+53,62,(p.hull??100)/Forest.sea.maxHull(p),p.hull<35?'#ff785f':'#65daf1')
   }
 }
 for(const p of actors)if(p.deckRaid&&!p.dead&&visible(p))drawDeckRaid(p);
 for(const o of s.orbs){
   at(o.x,o.y,1,Math.atan2(o.vy,o.vx)-Math.PI/2);
   ghostFlame(0,0,1.14);end()
 }
 
 const numbers=[];
 for(const e of s.events){
   const t=s.time-e.t;
   if(e.type==='spark'&&t<.3){
     const x=e.x,y=e.y,u=e.tx,v=e.ty;
     line([x,y,.6*x+.4*u+14,.6*y+.4*v-18,.5*x+.5*u,.5*y+.5*v,u,v],'#95efff',7);
     line([x,y,.6*x+.4*u+14,.6*y+.4*v-18,.5*x+.5*u,.5*y+.5*v,u,v],'white',3)
   }
   if(!visible(e)||['warning','windup','bolt','fin','hook','board'].includes(e.type))continue;
   if(e.type==='discovery'&&Forest.sea.nav.boarding.status(s,me))continue;
   if(e.foe!=null&&e.type==='hit'){
     if(t<.63)numbers.push(e);
     if(t<.18){
       at(e.x,e.y);c.globalAlpha=clamp(1-t/.18,0,1);
       for(let i=0;i<5;i++){
         at(0,0,1,e.id+i*TAU/5);const d=9+t*147;line([d,0,d+8,0],e.color,3);end()
       }
       end()
     }
     continue
   }
   if(e.type==='cut'){swingTrail(e,t);continue}
   if(e.type==='claw'){strikeFlash(e,t);continue}
   if(e.type==='slam'||e.type==='slash'){
     if(t<.32){
       at(e.x,e.y,.78+t,e.angle);c.globalAlpha=1-t/.32;
       guardArc(e.type==='slam','#ffa43c66','#fff3b1',6,e.reach?e:Combat.guardStrike({guard:e.type==='slam'?'chief':''}));end()
     }
     continue
   }
   if(e.type==='arrow'){if(t<.2)line([e.x,e.y,e.to.x,e.to.y],'#fff4bf',3);continue}
   if(e.type==='flame'&&t<.46){
     at(e.x,e.y);c.globalAlpha=1-t*2;dot(0,0,105,'#ff6c3244','#ffcb47',4);
     for(let i=0;i<9;i++){
       at(Math.cos(i*TAU/9)*t*222,Math.sin(i*TAU/9)*t*222,.7+t);
       poly([-9,3,-11,-11,-6,-6,1,-29,10,-6,8,5,1,10],'#ff7125');
       poly([-5,4,0,-11,5,4,0,9],'#fff079');end()
     }
     end();continue
   }
   if(e.to&&e.to!==me.id)continue;
   if(e.type==='relic'){
     at(e.x,e.y-25-t*81);c.globalAlpha=clamp(4-4*t,0,1);
     amberLight(0,0,105,.83);
     for(let i=0;i<14;i++){
       const a=i*TAU/14+t*.9,r=36+t*50;
       star(Math.cos(a)*r,Math.sin(a)*r,5+Math.sin(i+t*7)*2,'#ffec8c')
     }
     emberSigil(0,0,1.8);end();continue
   }
   at(e.x,e.y);c.globalAlpha=clamp(3-3*t,0,1);
   if(t<.45&&!['miss','info'].includes(e.type)){
     for(let i=0;i<8;i++){
       let a=i*2.39+e.id,d=13+t*116;
       at(Math.cos(a)*d,Math.sin(a)*d+160*t*t,1-t*2,a+t*5);
       box(-5,-4,11,8,2,e.color||'#e4b574',ink,1.4);end()
     }
   }
   if(e.label)label(e.label,0,-47-t*48,e.type==='level'?23:17,e.color||'white','center',4);
   end()
 }
 if(numbers.length)damageLabels(numbers,me,s.time,dx);
 end()
 if(below){
   const r=Math.hypot(W,H)*.5;
   shadeScreen('cave',1,r*.46,r,'#0e071800','#09091680')
 }
 if(me.cave){
   const cave=Ruins.relief.caves[me.cave-1],r=Math.hypot(W,H)*.5;
   shadeScreen('grotto',clamp((cave.y+50-me.y)/210,0,1),r*.26,r,'#100d2200','#080716a6')
 }else if(!below){nightShade(s,me);biomeWeather(me);weatherArt(me);sagaSky(me);marineWeather(me)}
 if(me.sleep)drawSlumber(me);
 if(!me.dead){at(W/2,H/2,Z);c.translate(-me.x,-me.y);combatFeedback(s,me,mode);end()}
 if(lord&&dist(lord,me)<565)lordBar(lord)
}
function repairHighlight(me,s){
 const target=Forest.repairTarget(me,s);
 for(const b of s.build){
   const max=items[b.mode].hp;
   if(b.hp<=0||b!==target&&(b.hp>=max||dist(me,b)>260||House.blocked(me,b,s.build)))continue;
   const full=b.hp>=max,ok=me.bag[0]>=items[7].cost[0];
   const color=full?'#95ff9b':!ok?'#ff8064':'#ffdc62';
   if(b===target){
     const edge=House.edge(b.mode);
     at(b.x,b.y,1,edge&&House.vertical(b)?Math.PI/2:0);
     for(const [stroke,width] of [[ink,6],[color,3]]){
       if(b.mode===24&&!b.compact){at(0,0,1,-b.dir*Math.PI/2);box(-27,-31,54,126,6,null,stroke,width);end()}
        else if(edge)box(-34,-13,68,26,5,null,stroke,width);
       else if(House.floor(b.mode)||b.mode===Farm.bed)box(-31,-31,62,62,6,null,stroke,width);
       else dot(0,0,b.r+5,null,stroke,width)
     }
     end()
   }
   const y=b.y-(House.edge(b.mode)&&!House.vertical(b)?23:b.r+14);
   if(!full)gauge(b.x,y,b===target?55:33,b.hp/max,b===target?color:'#ff9c55');
   if(b===target&&dist(me,b)>45)label(Math.ceil(b.hp)+' / '+max,b.x,y-16,14,color)
 }
}
