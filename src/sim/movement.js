'use strict';
const expansion = require('../expansion.js');
const tacticsAI = require('../tactics.js');
const house = require('../house.js');
const farm = require('../farm.js');
const { dist, clamp } = require('./math.js');
const { trunkPoint } = require('./entities.js');

function createMovement({ R, size, camp, town, sea }, { s, nodes }, getLord) {
 const { arena } = R;
 const villageObjects = town.objects;
 const obstacle=b=>b.mode!==11&&b.mode!==farm.bed&&!house.floor(b.mode)&&b.mode!==24;
 const solid=t=>s.patch[t.id]?.hp!==0;
 const blocksShot=(a,n)=>n.type!=='fallen'&&solid(n)&&dist(a,n)<n.r*.76;
 // Each bucket includes the neighbouring terrain, in the original collision order.
 const terrainGrid=new Map(),cell=(x,y)=>Math.floor(x/192)*100+Math.floor(y/192);
 for(const t of nodes){
   for(const dx of [-192,0,192])for(const dy of [-192,0,192]){
     const key=cell(t.x+dx,t.y+dy);
     if(!terrainGrid.has(key))terrainGrid.set(key,[]);
     terrainGrid.get(key).push(t)
   }
 }
 const empty=[],nearby=p=>terrainGrid.get(cell(p.x,p.y))||empty;
 // Walls never move. Keep candidates in placement order so pushing a body
 // out of two touching walls still resolves the same way as the full scan.
 const structures=new Map();
 let indexedBuild=null,indexedCount=0;
 function localBuild(p){
   if(s.build.length<24)return s.build;
   if(indexedBuild!==s.build||indexedCount!==s.build.length){
     indexedBuild=s.build;indexedCount=s.build.length;structures.clear();
     for(const b of s.build){
       if(!obstacle(b))continue;
       for(let x=Math.floor((b.x-110)/192);x<=Math.floor((b.x+110)/192);x++)
         for(let y=Math.floor((b.y-110)/192);y<=Math.floor((b.y+110)/192);y++){
           const key=x*100+y;
           if(!structures.has(key))structures.set(key,[]);
           structures.get(key).push(b)
         }
     }
   }
   return structures.get(cell(p.x,p.y))||empty
 }
 function move(p,dx,dy){
   if(p.bag&&sea?.away(p)){
     sea.move(p,dx,dy);
     if(!p.sailing&&!p.aboard){
       for(const t of localBuild(p)){
         if(house.edge(t.mode))house.push(p,t);
         else if(obstacle(t)&&t.mode!==6)push(t)
       }
       sea.move(p,0,0)
     }
     return
   }
   if(p.deck){
     const walk=(x,y)=>{const a=expansion.deckAt(s,{x,y});return a&&!a.wall};
     if(walk(p.x+dx,p.y))p.x+=dx;
     if(walk(p.x,p.y+dy))p.y+=dy;
     return
   }
   p.x+=dx;p.y+=dy;
   if(p.cave){R.relief.caveMove(p);return}
   if(p.bag&&!R.below(p)){
     R.relief.enter(p,dy);
     if(p.cave){
       if(p.riding){
         const a=R.relief.caves[p.cave-1];p.riding=false;
         Object.assign(p.horse,{x:a.x+74,y:a.y+96,walk:0,calledUntil:0})
       }
       R.relief.caveMove(p);return
     }
   }
   function push(t){
    if(Math.abs(p.x-t.x)>100||Math.abs(p.y-t.y)>100)return;
    const d=dist(p,t),gap=p.r+t.r;
    if(d<gap){const a=Math.atan2(p.y-t.y,p.x-t.x);p.x=t.x+Math.cos(a)*gap;p.y=t.y+Math.sin(a)*gap}
   }
   for(let i=0;i<2;i++){
    R.collide(p,s);
    if(R.below(p)){
      const lord=getLord();
      if(lord.hp>0&&Math.abs(p.x-arena.x)<100&&s.mobs.includes(lord))push(arena);
      continue
    }
    push(camp);
    if(s.saga){
      for(let j=0;j<Math.min(s.saga.stage,2);j++)push(town.stalls[j]);
      for(const b of s.saga.tables)push(b);
      for(const t of s.saga.trees)if(t.grown<=s.time)push(t)
    }
    town.contact(p,p.r,true);
    for(const shrine of s.shrines)push(shrine);
    for(const t of nearby(p))if(solid(t))push(t.type==='fallen'?trunkPoint(t,p):t);
    for(const t of localBuild(p)){
      if(house.edge(t.mode))house.push(p,t);
      else if(obstacle(t)&&(t.mode!==6||!p.bag))push(t)
    }
   }
   if(!R.below(p)){
    p.x=clamp(p.x,32-size,size-32);p.y=clamp(p.y,32-size,p.bag&&sea?sea.shore(p.x)-17:size-32)
   }
 }
 // Routes are transient. Test a real opening first, then allow demolition.
 const tactics=tacticsAI.create({s,R,dist,house,nearby,solid,obstacle,camp,town,move,detour});
 function detour(m,target,doorway=false){
   if(R.below(m))return R.route(m,target,s).reverse();
   const structures=s.build.filter(b=>b.hp>0&&obstacle(b)&&dist(m,b)<610);
   const obs=[camp,...villageObjects,...s.shrines].filter(o=>dist(o,m)<650);
   // Each terrain bucket covers 3 x 3 cells. Nine lookups cover the entire local search.
   const cx=Math.floor(m.x/192),cy=Math.floor(m.y/192);
   for(let x=cx-3;x<=cx+3;x+=3)for(let y=cy-3;y<=cy+3;y+=3){
     for(const n of terrainGrid.get(x*100+y)||empty)if(solid(n))obs.push(n)
   }
   const grid=doorway?16:24,limit=doorway?24:16;
   const width=limit*2+1,seen=new Uint8Array(width*width);
   const queue=[{x:m.x,y:m.y,i:0,j:0}];seen[limit*width+limit]=1;
   let best=queue[0],score=dist(m,target);
   for(let h=0;h<queue.length;h++){
     const a=queue[h],d=dist(a,target);
     if(d<score){best=a;score=d}
     if(d<56&&!house.blocked(a,target,structures)&&R.clear(a,target,s)){best=a;break}
     if(!doorway&&d<dist(m,target)-185)break;
     for(let i=a.i-1;i<=a.i+1;i++)for(let j=a.j-1;j<=a.j+1;j++){
       if(Math.abs(i)>limit||Math.abs(j)>limit)continue;
       const key=(i+limit)*width+j+limit;
       if(seen[key])continue;
       seen[key]=1;
       const x=m.x+i*grid,y=m.y+j*grid;
       if(Math.max(Math.abs(x),Math.abs(y))>size-32)continue;
       if(R.blocked({x,y},m.r+.1,s)||town.contact({x,y},m.r))continue;
       if(structures.some(b=>house.edge(b.mode)?house.gap({x,y},b)<m.r:(x-b.x)**2+(y-b.y)**2<(b.r+m.r)**2))continue;
       if(obs.some(o=>(o.x-x)**2+(o.y-y)**2<(o.r+m.r+1)**2))continue;
       // A diagonal can cut across a tree even if both endpoints are clear.
       // Only an obstructed link may be retried from another neighbour.
       const ux=x-a.x,uy=y-a.y;
       if((i!==a.i&&j!==a.j&&structures.some(b=>house.edge(b.mode)&&house.gap({x:(x+a.x)/2,y:(y+a.y)/2},b)<m.r))||
          obs.some(o=>{
            const dx=o.x-a.x,dy=o.y-a.y;
            if(Math.abs(dx)>o.r+m.r+grid||Math.abs(dy)>o.r+m.r+grid)return false;
            const along=(dx*ux+dy*uy)/(ux*ux+uy*uy);
            return along>0&&along<1&&(dx-along*ux)**2+(dy-along*uy)**2<(o.r+m.r)**2
          })){seen[key]=0;continue}
       queue.push({x,y,i,j,parent:a})
     }
   }
   if(doorway&&(dist(best,target)>60||house.blocked(best,target,structures)))return [];
   const route=[];
   while(best.parent){route.push({x:best.x,y:best.y});best=best.parent}
   return route
 }

 return { obstacle, solid, blocksShot, nearby, localBuild, move, tactics, detour };
}

module.exports = createMovement;
