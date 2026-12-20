'use strict';
// Sample the same irregular borders for the canvas, resource yields and wildlife.
function makeBiomes(seed,large){
 let state=(seed^0x91e2f13)>>>0;
 const roll=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
 const side=roll()+roll()+roll()<1.5?-1:1,regions=[];
 const names={forest:'Lasy',snow:'Kraina śniegu',marsh:'Bagna',desert:'Pustynia'};
 function border(kind,sign,base){
   const phase=Array.from({length:5},()=>roll()*Math.PI*2);
   const path=[];
   for(let t=-6020;t<=6020;t+=20){
     const n=base+415*Math.sin(t*.001+phase[0])+196*Math.sin(t*.0024+phase[1])
       +86*Math.cos(t*.0057+phase[2])+39*Math.sin(t*.015+phase[3])+18*Math.cos(t*.029+phase[4]);
     path.push(n)
   }
   function limit(t){
     const i=Math.max(0,Math.min(601.99,(t+6020)/20)),j=Math.floor(i);
     return path[j]+(path[j+1]-path[j])*(i-j)
   }
   return {kind,sign,path,limit}
 }
 const marsh=border('marsh',side,3010),snow=border('snow',-1,3340),desert=border('desert',1,3350);
 function at(x,y){
   if(!large||Math.abs(x)>6000||Math.abs(y)>6000)return 'forest';
   if(-y>=snow.limit(x))return 'snow';
   if(y>=desert.limit(x))return 'desert';
   return x*side>=marsh.limit(y)?'marsh':'forest'
 }
 return {names,side,at,regions,borders:large?[marsh,snow,desert]:[]}
}
// A single seeded layout drives the map, swimming, fishing and placement.
function makeLandscape(seed,places,legacyRoads=false,restoreLayout=false){
 let state=seed^0x236e7cf3;
 const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
 const range=(a,b)=>a+(b-a)*rand(),pick=list=>list[Math.floor(rand()*list.length)];
 const clamp=(n,a,b)=>Math.max(a,Math.min(n,b)),dist=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y);
 const edge=places.expanded?6030:2150,biomes=makeBiomes(seed,places.expanded);
 const {village,cemetery,fort}=places;
 const streams=[],crossings=[],trails=[],ponds=[];
 const base=range(470,557),phase=range(0,6.28),freq=range(.0026,.0044);
 const river=y=>base+101*Math.sin(phase+y*freq)+29*Math.cos(y*.0086+2*phase);
 const trunk={radius:range(66,81),point:t=>({x:river(t),y:t}),path:[]};
 for(let y=-edge;y<=edge;y+=10)trunk.path.push(trunk.point(y));
 streams.push(trunk);
 // Side rivers approach from the west, in open strips between landmarks.
 const choices=[];
 for(const sign of [-1,1]){
   const open=[];
   for(let y=710;y<=1840;y+=20)if([village,cemetery].every(p=>Math.abs(p.y-y*sign)>472))open.push(y*sign);
   if(open.length)choices.push(pick(open))
 }
 if(choices.length===2&&rand()<.48)choices.splice(Math.floor(rand()*2),1);
 for(const y of choices){
   const end=river(y),freq=range(.0028,.0048),sway=range(52,97);
   const point=x=>({x,y:y+sway*Math.sin((x-end)*freq)+23*Math.sin((x-end)*.009)});
   const branch={y,radius:range(44,59),point,path:[]};
   for(let x=-edge;x<end;x+=10)branch.path.push(point(x));
   branch.path.push(point(end));streams.push(branch)
 }
 const streamAt=index(streams,380);
 function bridge(stream,t){
   const p=stream.point(t),q=stream.point(t+1);
   const angle=Math.atan2(q.y-p.y,q.x-p.x)+(stream===trunk?-1:1)*Math.PI/2;
   const half=stream.radius+67,dx=Math.cos(angle)*half,dy=Math.sin(angle)*half;
   const b={...p,angle,half,a:{x:p.x-dx,y:p.y-dy},b:{x:p.x+dx,y:p.y+dy}};
   crossings.push(b);if(restoreLayout)trails.push([b.a,b.b]);return b
 }
 function road(p,q,limit=96){
   // Older saves use these masks to reproduce their resource IDs. New
   // worlds consume the same two draws to keep every bridge in place.
   if(!restoreLayout){rand();rand();return}
   const path=[],n=Math.ceil(dist(p,q)/14)||1;
   const angle=Math.atan2(q.y-p.y,q.x-p.x);
   const swing=range(-1,1)*Math.min(limit,dist(p,q)/6),twist=range(-.55,.55);
   const dx=Math.cos(angle),dy=Math.sin(angle);
   // Try the seeded curve first, then bend it away from a meander. No
   // additional random draws, so one detour doesn't move other landmarks.
   function trace(arc,wobble,margin){
     path.length=0;
     for(let i=0;i<=n;i++){
       const t=i/n,k=arc*(Math.sin(t*Math.PI)+wobble*Math.sin(2*t*Math.PI));
       const x=p.x+(q.x-p.x)*t-dy*k,y=p.y+(q.y-p.y)*t+dx*k;
       if(margin!==null&&streamAt(x,y,margin))return false;
       path.push({x,y})
     }
     return true
   }
   if(!trace(swing,twist,legacyRoads?null:32)){
     let found=false;
     for(const margin of [32,12,2]){
       for(const arc of [0,-swing,-65,65,-125,125,-205,205,-315,315]){
         if(trace(arc,0,margin)){found=true;break}
       }
       if(found)break
     }
     if(!found)trace(swing,twist,null)
   }
   trails.push(path)
 }
 const spawn={x:0,y:0};
 const mainY=seed===42?-80:clamp(fort.y*.33+range(-155,155),-460,405);
 const main=bridge(trunk,mainY);
 road(spawn,main.a,46);
 road(main.b,{x:fort.x-350,y:fort.y},64);
 const linked=new Set();
 for(const target of [village,cemetery]){
   const stream=streams.slice(1).find(r=>r.y*target.y>0&&Math.abs(target.y)>Math.abs(r.y));
   if(!stream){road(spawn,target);continue}
   const x=clamp(stream.y/target.y*target.x+range(-130,130),-1560,-365);
   let b=stream.bridge;
   if(!b){b=stream.bridge=bridge(stream,x);road(spawn,stream.y>0?b.a:b.b)}
   road(stream.y>0?b.b:b.a,target);linked.add(stream)
 }
 for(const stream of streams.slice(1)){
   if(linked.has(stream))continue;
   const b=bridge(stream,range(-1470,-460)),north=stream.y<0;
   const a=north?b.b:b.a;
   const start=[spawn,village,cemetery].sort((p,q)=>dist(a,p)-dist(a,q))[0];
   road(start,a);road(north?b.a:b.b,{x:b.x+range(-240,240),y:north?-2140:2140})
 }
 if(places.expanded){
   for(const sign of [-1,1])bridge(trunk,sign*range(2750,3460));
   for(const stream of streams.slice(1))bridge(stream,range(-3580,-2560))
 }
 for(const sign of [-1,1]){
   const y=sign*range(1070,1780);
   if(choices.some(b=>Math.abs(y-b)<320)||Math.abs(y-fort.y)<410)continue;
   const b=bridge(trunk,y);
   road(b.a,{x:-2140,y:y+range(-45,45)},65);
   road(b.b,{x:2130,y:y+range(-130,130)})
 }
 // Bucketed line segments keep the cost of water checks local.
 function index(lines,margin){
   const buckets=new Map(),cell=240;
   for(const {path,radius} of lines)for(let i=1;i<path.length;i++){
     const a=path[i-1],b=path[i],dx=b.x-a.x,dy=b.y-a.y,len=dx*dx+dy*dy||1;
     const pad=margin+radius;
     for(let x=Math.floor((Math.min(a.x,b.x)-pad)/cell);x<=Math.floor((Math.max(a.x,b.x)+pad)/cell);x++)
       for(let y=Math.floor((Math.min(a.y,b.y)-pad)/cell);y<=Math.floor((Math.max(a.y,b.y)+pad)/cell);y++){
         const id=x+y*100;
         if(!buckets.has(id))buckets.set(id,[]);
         buckets.get(id).push({a,dx,dy,len,radius})
       }
   }
   return (x,y,extra=0,flow=false)=>{
     const segs=buckets.get(Math.floor(x/cell)+100*Math.floor(y/cell));
     if(!segs)return;
     let best=Infinity,velocity;
     for(const {a,dx,dy,len,radius} of segs){
       const t=clamp(((x-a.x)*dx+(y-a.y)*dy)/len,0,1);
       const u=a.x+t*dx,v=a.y+t*dy;
       const gap=(x-u)**2+(y-v)**2;
       if(gap>=(radius+extra)**2)continue;
       if(!flow)return {x:u,y:v};
       // Paths run downstream. A tributary feeds into the main current.
       const relative=gap/(radius*radius);
       if(relative>=best)continue;
       best=relative;
       const speed=(61-44*relative)/Math.sqrt(len);
       velocity={x:dx*speed,y:dy*speed}
     }
     return velocity
   }
 }
 const trailAt=!restoreLayout?()=>false:index(trails.map(path=>({path,radius:35})),340);
 const limit=places.expanded?4230:2150,lakeCount=places.expanded?6:rand()<.53?1:2;
 for(let i=0;i<1200&&ponds.length<lakeCount;i++){
   const x=range(400-limit,limit-400),y=range(420-limit,limit-420),p={x,y};
   const rx=range(152,238),ry=range(120,196);
   if(Math.hypot(x,y)<820||[village,cemetery,fort].some(t=>dist(p,t)<785)||
      ponds.some(t=>dist(p,t)<770)||streamAt(x,y,rx+100)||trailAt(x,y,rx+42))continue;
   addPond(x,y,rx,ry)
 }
 function addPond(x,y,rx,ry){
   const phase=range(0,6.28);
   const edge=a=>1+.09*Math.sin(3*a+phase)+.055*Math.cos(5*a+phase*2);
   const path=[];
   for(let j=0;j<=96;j++){
     const a=j*Math.PI/48;
     path.push({x:x+Math.cos(a)*rx*edge(a),y:y+Math.sin(a)*ry*edge(a)})
   }
   ponds.push({x,y,rx,ry,path,edge,kind:biomes.at(x,y)})
 }
 if(places.expanded){
   // Append only outside the former build area. Keep all original random draws intact.
   for(const sign of [-1,1])bridge(trunk,sign*range(4620,5320));
   for(const stream of streams.slice(1))bridge(stream,range(-5450,-4570));
   for(const [kind,count] of [['marsh',15],['snow',7],['desert',5]]){
     let placed=0;
     for(let i=0;i<600&&placed<count;i++){
       const r=kind==='marsh'?range(103,201):range(152,245),ry=r*range(.6,.92);
       const x=kind==='marsh'?biomes.side*range(4530,5530):range(-5480,5480);
       const y=kind==='marsh'?range(-2850,2850):(kind==='snow'?-1:1)*range(4530,5530);
       if(biomes.at(x,y)!==kind||streamAt(x,y,r+105)||ponds.some(t=>Math.hypot(x-t.x,y-t.y)<r+t.rx+194))continue;
       addPond(x,y,r,ry);
       if(!placed){
         const sign=kind==='snow'?1:kind==='desert'?-1:0;
         const target={x:x-(sign?0:biomes.side*(r*1.17+85)),y:y+sign*(ry*1.17+85),kind};
         if(water(target.x,target.y,50)||biomes.at(target.x,target.y)!==kind){ponds.pop();continue}
         biomes.regions.push(target)
       }
       placed++
     }
   }
 }
 function water(x,y,margin=0){
   if(Math.abs(x)>edge+40||Math.abs(y)>edge+40)return;
   for(const pond of ponds){
     const u=(x-pond.x)/pond.rx,v=(y-pond.y)/pond.ry;
     if(Math.abs(u)>2.1||Math.abs(v)>2.1)continue;
     const radius=pond.edge(Math.atan2(v,u)),f=Math.hypot(u,v);
     if(f<radius+margin/pond.ry){
       const k=f>.25?Math.min(.74,radius*.7/f):0;
       return {x:pond.x+k*(x-pond.x),y:pond.y+k*(y-pond.y)}
     }
   }
   return streamAt(x,y,margin)
 }
 function onBridge(x,y,margin=0){
   return crossings.some(t=>{
     const dx=x-t.x,dy=y-t.y,cos=Math.cos(t.angle),sin=Math.sin(t.angle);
     return Math.abs(dx*cos+dy*sin)<t.half+margin&&Math.abs(dy*cos-dx*sin)<49+margin
   })
 }
 // Widen the last bend over the beach. Keep the terrain placement mask
 // unchanged so existing saves still refer to the same resource IDs.
 function mouth(y,pad=0){
   const u=clamp((y-5870)/240,0,1);
   const at=Math.min(y,6010);
   const slope=(river(at+2)-river(at-2))/4;
   const x=river(at)+(y-at)*slope*.8;
   const half=(trunk.radius+pad)*Math.hypot(1,slope)+82*u*u;
   return {x,half,slope};
 }
 function outflow(x,y){
   if(!places.expanded||y<5870||y>6200||x<100||x>960)return;
   const m=mouth(y),u=(x-m.x)/m.half;
   if(Math.abs(u)>=1)return;
   const v=(61-44*u*u)*clamp((6200-y)/130,0,1)/Math.hypot(1,m.slope);
   return {x:v*(m.slope+.45*u),y:v};
 }
 const wet=(x,y)=>(!!water(x,y)||!!outflow(x,y))&&!onBridge(x,y);
 const current=(x,y)=>!onBridge(x,y)&&(outflow(x,y)||streamAt(x,y,0,true))||null;
 return {biomes,river,mouth,outflow,current,wet,water,onBridge,trailAt,streams,crossings,trails,ponds}
}
module.exports=makeLandscape;
