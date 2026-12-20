'use strict';
const { dist, clamp, rng } = require('./math.js');
const { scatterHills, mountain } = require('../highlands.js');

function createLandmarks({ R, landscape, size, camp, inVillage }, { s, nodes, spawn }, caches) {
 const { village, cemetery } = R;
 const { water, onBridge, biomes } = landscape;
 const seed = s.seed;
 // Sample existing tunnel cells so stair placement never carves a shortcut through a locked room.
 function scatterPassages(){
  const points=[],random=rng(s.seed^0x73686166);
  if(!R.expanded)return points;
  const reach=R.legacyGrid?2400:3570;
  for(const [sx,sy] of [[0,0],[-1,-1],[1,-1],[1,1],[-1,1]]){
    for(let i=0;i<1800;i++){
      const a=random()*Math.PI*2,r=(sx?0:900)+random()*(sx?reach*.61:i<700?850:1450);
      const guess=R.down({x:sx*reach+r*Math.cos(a),y:sy*reach+r*Math.sin(a)});
      const col=R.column(guess),row=Math.round(guess.y/R.cell);
      if(!R.floor(col,row))continue;
      const bottom=R.underground(col,row),t=R.up(bottom),{x,y}=t;
      if(R.zone(bottom)||dist(bottom,R.depthGate)<230||R.treasure.some(b=>dist(b,bottom)<155)||
         R.mineLights.some(b=>dist(b,bottom)<100)||R.ores.some(b=>Math.abs(b.x-bottom.x)<105&&dist(b,bottom)<105))continue;
      if(Math.max(Math.abs(x),Math.abs(y))>size-260||water(x,y,140)||onBridge(x,y,150)||inVillage(t,220)||
         dist(t,R.fort)<800||dist(t,cemetery)<760||points.some(b=>dist(t,b)<1500)||
         s.shrines.some(b=>dist(t,b)<280)||s.outposts.some(b=>dist(t,b)<470)||s.caches.some(b=>dist(t,b)<250)||
         s.horses.some(b=>dist(t,b)<160)||s.build.some(b=>dist(t,b)<215)||
         nodes.some(n=>Math.abs(n.x-x)<215&&dist(t,n)<n.r+105&&(i<350||n.type==='gold')))continue;
      points.push(t);break
    }
  }
  return points
 }
 function scatterCaches(){
  const places=[],random=rng(s.seed^0x53c14a77);
  if(!R.expanded)return places;
  for(const [id,cache] of caches.entries()){
    for(let i=0;i<1200;i++){
      const a=random()*Math.PI*2;
      const far=4250+random()*1180,across=random()*5140-2570;
      const d=780+random()*(i<300?570:1370);
      const x=Math.round(id===0?Math.cos(a)*d:id===1?far*biomes.side:across);
      const y=Math.round(id===0?Math.sin(a)*d:id===1?across:id===2?-far:far);
      const t={x,y,id};
      if(biomes.at(x,y)!==cache.kind||water(x,y,95)||onBridge(x,y,110)||R.inFort(t,220)||inVillage(t,170)||
        dist(t,cemetery)<540||s.shrines.some(b=>dist(b,t)<310)||s.outposts.some(b=>dist(b,t)<445)||
        s.build.some(b=>dist(b,t)<155)||nodes.some(b=>Math.abs(b.x-x)<155&&dist(b,t)<b.r+79))continue;
      // Find an open trail wide enough to follow without cutting trees or swimming.
      const bearing=random()*Math.PI*2,r=290+random()*130;
      const near=nodes.filter(n=>Math.abs(n.x-x)<550&&Math.abs(n.y-y)<550);
      for(let k=0;k<15;k++){
        const angle=bearing+k*2.4,dx=Math.round(r*Math.cos(angle)),dy=Math.round(r*Math.sin(angle));
        const end={x:x+dx,y:y+dy};
        if(biomes.at(end.x,end.y)!==cache.kind||Math.max(Math.abs(end.x),Math.abs(end.y))>size-125)continue;
        const gap=n=>{
          const frac=clamp(((n.x-x)*dx+(n.y-y)*dy)/(dx*dx+dy*dy),0,1);
          return Math.hypot(n.x-x-frac*dx,n.y-y-frac*dy)
        };
        if(near.some(n=>gap(n)<n.r+39)||s.build.some(n=>gap(n)<n.r+46)||s.shrines.some(n=>gap(n)<115)||
           s.outposts.some(n=>gap(n)<355)||gap(cemetery)<450||gap(R.fort)<570||gap(village)<415||gap(camp)<355)continue;
        let dry=true;
        for(let j=1;j<=14;j++)if(water(x+dx*j/14,y+dy*j/14,48)){dry=false;break}
        if(dry){t.hint=end;break}
      }
      if(!t.hint)continue;
      let code='';
      while(code.length<cache.length){
        const rune=String(1+Math.floor(random()*4));
        if(rune!==code.at(-1))code+=rune
      }
      places.push({...t,code});break
    }
  }
  return places
 }
 function settlePassages(points){
   s.passages=points||scatterPassages();
   R.setPassages(s.passages);
   for(const t of s.passages)for(const n of nodes){
     if(Math.abs(n.x-t.x)<215&&dist(n,t)<n.r+105)s.patch[n.id]={hp:0,cleared:true}
   }
 }
 function settleCemetery(){
   // Preserve node indices in old saves. Only clear props that intersect the new enclosure or paths.
   for(const n of nodes)if(R.inYard(n,n.r+38))s.patch[n.id]={hp:0,cleared:true};
   s.graves=R.yard.plots.map(()=>3);
   for(const [x,y,undead] of [[-247,6,'zombie'],[245,-9,'zombie'],[8,189,'zombie'],[-5,-185,'zombie'],[-148,144,'skeleton'],[214,-63,'skeleton']]){
     spawn(cemetery.x+x,cemetery.y+y);
     const max=undead==='zombie'?70:52;
     Object.assign(s.mobs.at(-1),{undead,max,hp:max,cd:1,r:21})
   }
 }
 function settleHills(saved){
   s.hills=saved||scatterHills(s,nodes,R,landscape,rng(seed^0x18afe31));
   mountain(s.hills,s,R,landscape,nodes,rng(seed^0x75af));
   if(!saved&&s.expanded&&!s.hills.some(t=>t.summit)){
     const pair=[];
     mountain(pair,s,R,landscape,nodes,rng(seed^0x61df));
     if(pair.length)s.hills=s.hills.filter(h=>pair.every(t=>dist(t,h)>h.radius+t.radius+100)).concat(pair)
   }
   R.relief.configure(s.hills);
   // Keep saved harvest IDs stable, also for depleted trees that could otherwise respawn in the stairs.
   for(const n of nodes)if(R.relief.reserved(n,n.r+24))s.patch[n.id]={hp:0,cleared:true};
   for(const m of s.mobs)if(!R.below(m)&&R.relief.contact(m,m.r)){
     R.relief.contact(m,m.r,true);
     m.homeX=m.x;m.homeY=m.y
   }
 }

 return { scatterCaches, settlePassages, settleCemetery, settleHills };
}

module.exports = createLandmarks;
