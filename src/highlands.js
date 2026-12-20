'use strict';
// Terraces share surface coordinates. The same broken contour drives physics,
// sight lines, map outlines and the stone faces in the terrain tile cache.
function makeHighlands(){
 const bridges=[],tiers=[],caves=[],bins=new Map(),empty=[];
 const cell=(x,y)=>Math.floor(x/256)*100+Math.floor(y/256);
 const nearby=p=>bins.get(cell(p.x,p.y))||empty;
 const radius=18;
 function configure(hills=[]){
   bins.clear();bridges.length=0;tiers.length=0;caves.length=0;
   for(const h of hills){
     let state=h.seed;
     const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
     for(let level=1;level<=h.levels;level++){
       const upper=level>1;
       const x=h.x+(upper?Math.round(rand()*54-27):0),y=h.y-(upper?Math.round(rand()*36):0);
       const w=h.summit===1?[0,h.w,Math.round(h.w*.66),226][level]:h.w-(upper?205:0),d=h.summit===1?[0,h.d,Math.round(h.d*.66),208][level]:h.d-(upper?198:0);
       const vertices=[],segments=[],stairs=[];
       const seed=state;
       // Clockwise around the rock. Leave a broad gap on two different faces.
       const openings=h.summit?(upper?[level===2?3:1]:[0,h.summit===1?3:1]):upper?[h.seed%2?1:3]:[h.seed%2?1:3,h.seed%3?0:h.seed%2?3:1];
       for(let i=0;i<4;i++){
         const nx=[0,1,0,-1][i],ny=[-1,0,1,0][i],half=nx?d:w,b=nx?w:d;
         const pt=(t,v)=>({x:Math.round(x+nx*v-ny*t),y:Math.round(y+ny*v+nx*t)});
         const start=half*(.57+rand()*.21),finish=half*(.57+rand()*.21);
         vertices.push(pt(-start,b*(.90+rand()*.09)));
         if(!upper&&h.summit&&i===(h.summit===1?1:3)){
           vertices.push({...pt(-68,b),gap:true},pt(68,b));
           if(h.summit===1)bridges.push({x:x+w,y,end:x+w+338})
         }else if(i===2&&!upper){
           vertices.push(pt(-104,b),pt(104,b))
         }else if(openings.includes(i)){
           const shift=Math.round((rand()-.5)*(half-150)*.68);
           const stair={...pt(shift,b),nx,ny,width:upper?56:64};
           stairs.push(stair);
           vertices.push({...pt(shift-stair.width,b),gap:true},pt(shift+stair.width,b))
         }else{
           vertices.push(pt(-half*.29,b*(.94+rand()*.1)),pt(half*.24,b*(.92+rand()*.12)))
         }
         vertices.push(pt(finish,b*(.89+rand()*.11)));
         if(rand()<.74)vertices.push(pt(half*.86,b*.80))
       }
       for(let i=0;i<vertices.length;i++){
         const a=vertices[i],b=vertices[(i+1)%vertices.length];
         if(a.gap)continue;
         const dx=b.x-a.x,dy=b.y-a.y,len=dx*dx+dy*dy;
         segments.push({a,b,dx,dy,len})
       }
       const tier={x,y,w,d,level,seed,summit:h.summit,biome:h.biome,vertices,segments,stairs};
       tiers.push(tier);
       if(!upper){carve(tier,rand);tier.cave=caves.length}
       for(let i=Math.floor((x-w-190)/256);i<=Math.floor((x+w+190)/256);i++)
       for(let j=Math.floor((y-d-190)/256);j<=Math.floor((y+d+190)/256);j++){
         const key=i*100+j;
         if(!bins.has(key))bins.set(key,[]);
         bins.get(key).push(tier)
       }
     }
   }
 }
 // A cave is an interior on the ground floor, directly under its parent terrace.
 // No position offset, teleport or change to the underground layer is involved.
 function carve(t,rand){
   const id=caves.length+1,x=t.x,y=t.y+t.d,w=t.w*.69,d=t.d;
   const path=[[-76,77],[-76,-68],[-.50*w,-d*.47],[-.88*w,-d*.59],
     [-w,-d*.95],[-w*(.74+rand()*.19),-1.23*d],[-.55*w,-1.47*d],
     [-.18*w,-1.39*d],[.20*w,-1.58*d],[.63*w,-1.46*d],[.92*w,-1.23*d],
     [.78*w,-d],[w,-.72*d],[.72*w,-.52*d],[.45*w,-.52*d],[76,-68],[76,77]];
   // Two side galleries, with a different depth and a narrow neck.
   if(t.w>=335){
     const n=.06+(t.seed%17)/100;
     path.splice(4,1,[-.69*w,-.76*d],[-(1+n)*w,-.70*d],[-1.28*w,-.89*d],[-1.18*w,-1.15*d],[-.96*w,-1.19*d],[-.69*w,-1.06*d]);
     path.splice(16,1,[.65*w,-1.06*d],[1.15*w,-1.2*d],[1.27*w,-.95*d],[1.18*w,-.73*d],[.77*w,-.81*d])
   }
   const points=path.map(([u,v])=>({x:x+Math.round(u),y:y+Math.round(v)}));
   const walls=[];
   for(let i=1;i<points.length;i++){
     const a=points[i-1],b=points[i],dx=b.x-a.x,dy=b.y-a.y;
     walls.push({a,b,dx,dy,len:dx*dx+dy*dy})
   }
   const ores=[[-.78,-.91,-1,0,4],[.57,-1.28,1,-1,5],[.15,-1.41,0,-1,t.seed%3?3:6]]
     .map(([u,v,dx,dy,slot],j)=>({x:x+Math.round(u*w),y:y+Math.round(v*d),cave:id,dx,dy,slot,id:'hill'+id+'-'+j,hp:4,r:18}));
   const cave={id,x,y,tier:t,walls,points,ores};
   t.mouth={x,y};caves.push(cave)
 }
 function enter(p,dy){
   if(dy>=0||!p.bag)return;
   for(const t of nearby(p)){
     const a=t.mouth;
     if(a&&Math.abs(p.x-a.x)<49&&p.y>=a.y+2&&p.y<=a.y+45){
       p.cave=t.cave;
       p.float=null;
       return
     }
   }
 }
 function caveMove(p){
   const cave=caves[p.cave-1];
   if(!cave||p.y>=cave.y+55){
     delete p.cave;
     return
   }
   for(let pass=0;pass<2;pass++)against(p,p.r+7,cave.walls,true)
 }
 function caveBlocked(p,r){
   const cave=caves[p.cave-1];
   return !cave||p.y>cave.y+58||against(p,r+7,cave.walls,false)
 }
 function against(p,gap,segments,push){
   for(const {a,dx,dy,len} of segments){
     const u=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/len));
     const vx=p.x-a.x-u*dx,vy=p.y-a.y-u*dy,d2=vx*vx+vy*vy;
     if(d2>=gap*gap-1e-6)continue;
     if(!push)return true;
     if(d2>0){
       const f=gap/Math.sqrt(d2)-1;
       p.x+=vx*f;p.y+=vy*f
     }else{
       const f=gap/Math.sqrt(len);p.x+=dy*f;p.y-=dx*f
     }
   }
   return false
 }
 function level(p){
   if(p.cave)return 0;
   if(bridges.some(t=>p.x>=t.x&&p.x<=t.end&&Math.abs(p.y-t.y)<68))return 1;
   let z=0;
   for(const t of nearby(p)){
     if(Math.abs(p.x-t.x)>t.w+22||Math.abs(p.y-t.y)>t.d+22)continue;
     let inside=false;
     for(let i=0,j=t.vertices.length-1;i<t.vertices.length;j=i++){
       const a=t.vertices[i],b=t.vertices[j];
       if((a.y>p.y)!==(b.y>p.y)&&p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y)+a.x)inside=!inside
     }
     if(inside)z=Math.max(z,t.level)
   }
   return z
 }
 function contact(p,r,push=false){
   const gap=radius+r;
   for(const b of bridges)if(p.x>b.x-4&&p.x<b.end+4){
     for(const side of [-1,1]){
       const dy=p.y-b.y-side*68;
       if(Math.abs(dy)<gap){if(!push)return true;p.y=b.y+side*68+(dy<0?-gap:gap)}
     }
   }
   for(const t of nearby(p)){
     if(Math.abs(t.x-p.x)>t.w+25+gap||Math.abs(t.y-p.y)>t.d+25+gap)continue;
     if(against(p,gap,t.segments,push))return true;
   }
   return false
 }
 function reserved(p,r){
   if(bridges.some(t=>p.x>t.x-95-r&&p.x<t.end+95+r&&Math.abs(p.y-t.y)<90+r))return true;
   if(tiers.some(t=>t.summit&&t.level===3&&Math.hypot(p.x-t.x,p.y-t.y)<310+r))return true;
   if(contact(p,r))return true;
   for(const t of nearby(p))if(t.mouth&&Math.abs(p.x-t.mouth.x)<110+r&&Math.abs(p.y-t.mouth.y)<128+r)return true;
   for(const t of nearby(p))for(const a of t.stairs){
     const x=p.x-a.x,y=p.y-a.y;
     if(Math.abs(x*a.nx+y*a.ny)<100+r&&Math.abs(x*a.ny-y*a.nx)<a.width+r)return true
   }
   return false
 }
 function crosses(a,b,r=2){
   const dx=b.x-a.x,dy=b.y-a.y;
   if(Math.max(Math.abs(dx),Math.abs(dy))<130&&!nearby(a).length)return false;
   for(const t of tiers){
     if(Math.min(a.x,b.x)>t.x+t.w+50+r||Math.max(a.x,b.x)<t.x-t.w-50-r||
        Math.min(a.y,b.y)>t.y+t.d+50+r||Math.max(a.y,b.y)<t.y-t.d-50-r)continue;
     const n=Math.ceil(Math.hypot(dx,dy)/14);
     for(let i=1;i<n;i++)if(contact({x:a.x+dx*i/n,y:a.y+dy*i/n},r))return true;
     return false
   }
   return false
 }
 return {configure,bridges,tiers,caves,level,enter,caveMove,caveBlocked,contact,reserved,crosses}
}

function scatterHills(s,nodes,R,landscape,rand){
 const hills=[];
 if(!R.expanded)return hills;
 const {ponds,streams,biomes}=landscape;
 const protectedSites=[[R.fort,590],[R.cemetery,490],[R.village,435],
   ...s.outposts.map(t=>[t,360]),...s.shrines.map(t=>[t,240]),...s.passages.map(t=>[t,165]),
   ...s.caches.flatMap(t=>[[t,150],[t.hint,110]]),...s.horses.map(t=>[t,100]),
   ...biomes.regions.map(t=>[t,110]),...Object.values(s.players).flatMap(p=>[[p,120],[p.horse,95]]),
   ...s.build.map(t=>[t,165])].filter(([p])=>p);
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 // Check the whole footprint against rivers, including the gaps between samples.
 function dry(t,r){
   if(ponds.some(p=>dist(t,p)<r+Math.max(p.rx,p.ry)*1.3))return false;
   for(const {path,radius} of streams)for(let i=1;i<path.length;i++){
     const a=path[i-1],b=path[i],gap=r+radius;
     if(Math.min(a.x,b.x)>t.x+gap||Math.max(a.x,b.x)<t.x-gap||
        Math.min(a.y,b.y)>t.y+gap||Math.max(a.y,b.y)<t.y-gap)continue;
     const dx=b.x-a.x,dy=b.y-a.y,u=Math.max(0,Math.min(1,((t.x-a.x)*dx+(t.y-a.y)*dy)/(dx*dx+dy*dy||1)));
     if(Math.hypot(t.x-a.x-dx*u,t.y-a.y-dy*u)<gap)return false
   }
   return true
 }
 const anchors=nodes.filter(n=>(n.type==='rock'||n.type==='gold')&&!s.patch[n.id]?.cleared);
 for(let i=0;i<14;i++){
   const biome=['forest','snow','desert','marsh'][i%4];
   const levels=i%3===0||i===1||i===2?2:1;
   let best,score=-Infinity;
   for(const n of anchors){
     const {x,y}=n,range=Math.hypot(x,y);
     const w=(levels===2?414:276)+Math.floor(rand()*84),d=(levels===2?382:246)+Math.floor(rand()*70);
     const r=Math.ceil(Math.hypot(w,d)*.91)+100;
     if(range<r+595||Math.max(Math.abs(x),Math.abs(y))>5800-r||
        hills.some(h=>dist(h,n)<h.radius+r+160)||protectedSites.some(([p,m])=>dist(p,n)<r+m))continue;
     const value=(n.biome===biome?4:0)+(n.type==='gold'?1.5:0)+rand()*2-(i===0?range/350:0);
     if(value<=score||!dry(n,r))continue;
     best={x,y,w,d,levels,biome:biomes.at(x,y),seed:Math.floor(rand()*4294967296),radius:r};
     score=value
   }
   if(best)hills.push(best)
 }
 return hills
}
// Reserve both abutments together so the rope bridge always lands on level +1.
function mountain(hills,s,R,land,nodes,rand){
 if(!s.expanded||hills.some(h=>h.summit))return hills;
 for(let i=0;i<3800;i++){
   const x=Math.round(rand()*8600-4940),y=Math.round(i<750?-4780+rand()*1200:rand()*10000-5000);
   const compact=i>=1900;
   const w=compact?571:659,d=compact?530:617,dx=w+660;
   if(x+dx>5430)continue;
   const areas=[[x,y,w,d],[x+dx,y,322,315],[x+w+166,y,170,112]];
   const near=(t,pad)=>areas.some(([cx,cy,a,b])=>Math.abs(t.x-cx)<a+pad&&Math.abs(t.y-cy)<b+pad);
   if(hills.some(t=>near(t,Math.max(t.w,t.d)+153))||s.build.some(t=>near(t,166))||
      [...s.passages,...s.horses,...s.shrines,...s.caches,...Object.values(s.players),...land.biomes.regions].some(t=>near(t,223))||
      s.outposts.some(t=>near(t,392))||land.crossings.some(t=>near(t,236))||
      land.ponds.some(t=>near(t,Math.max(t.rx,t.ry)*1.3+140))||
      land.streams.some(r=>r.path.some(t=>near(t,r.radius+147))))continue;
   if(near({x:0,y:0},1200)||[R.fort,R.cemetery,R.village].some(t=>near(t,650)))continue;
   for(const [cx,cy,a,b] of areas)for(const n of nodes){
     if(Math.abs(n.x-cx)<=a+86&&Math.abs(n.y-cy)<=b+86)s.patch[n.id]={hp:0,cleared:true}
   }
   const biome=land.biomes.at(x,y);
   hills.push({x,y,w,d,biome,levels:3,summit:1,radius:w+140,seed:(s.seed^197832)>>>0},
    {x:x+dx,y,w:322,d:315,biome,levels:1,summit:-1,radius:430,seed:(s.seed^7173)>>>0});
   break
 }
 return hills
}
module.exports={makeHighlands,scatterHills,mountain};
