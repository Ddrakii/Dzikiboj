'use strict';
const stockTypes=require('./farm.js').slots;
const { makeHighlands }=require('./highlands.js');
// All entrances lead into the same continuous underground grid.
function makeRuins(seed=42,expanded=false,legacyGrid=false){
 const relief=makeHighlands();
 let state=(seed^0x3bc52d91)>>>0;
 const random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
 const roll=(a,b)=>a+Math.floor(random()*(b-a+1));
 const classic=!expanded&&seed===42,edge=expanded?(legacyGrid?4124:5924):2044,depth=expanded?(legacyGrid?224:256):120;
 const fort=expanded?{x:roll(2120,3050),y:roll(-2200,1950)}:classic?{x:1480,y:-110}:{x:roll(1210,1500),y:roll(-1260,820)},cell=72,origin=expanded?(legacyGrid?15000:17000):9000;
 const below=p=>p.x>(expanded?6200:4000);
 const layer=p=>!below(p)?0:p.y>depth*1.5*cell?3:p.y>depth/2*cell?2:1;
 const deep=p=>layer(p)===2;
 const same=(a,b)=>layer(a)===layer(b)&&(a.cave||0)===(b.cave||0)&&!!a.deck===!!b.deck&&(a.cellar||0)===(b.cellar||0);
 const underground=(col,row)=>({x:origin+cell*col,y:cell*row});
 const surface=(x,y)=>({x:fort.x+x,y:fort.y+y});
 // Physics stores floors apart. Both maps use the same world coordinates and scale.
 const entrance=surface(224,-30);
 const anchor=underground(6,-9);
 const offset={x:anchor.x-entrance.x,y:anchor.y-entrance.y};
 const down=p=>({x:p.x+offset.x,y:p.y+offset.y});
 const up=p=>({x:p.x-offset.x,y:p.y-offset.y-Math.max(0,layer(p)-1)*depth*cell});
 const cx=expanded?roll(Math.ceil((-3200-up(underground(0,0)).x)/cell),Math.floor((-2100-up(underground(0,0)).x)/cell)):classic?-34:roll(Math.ceil((-1590-up(underground(0,0)).x)/cell),-34);
 const rows=[];
 for(let row=expanded?-80:-40;row<=(expanded?80:40);row++){
   if(Math.abs(row)<8)continue;
   const y=up(underground(cx,row)).y;
   if(Math.abs(y)<(expanded?2750:1430)&&Math.abs(y+Math.sign(row)*14*cell)<edge-34)rows.push(row)
 }
 const cy=classic?-8:rows[roll(0,rows.length-1)],dir=Math.sign(cy),ay=cy+dir*8;
 const cemetery=classic?{x:-1190,y:-35}:up(underground(cx,cy));
 // Both the renderer and simulation use these same iron rails and grave positions.
 const yard={w:350,h:290,gap:68,rails:[],plots:[],crypt:{x:-201,y:-203}};
 const inYard=(p,pad=0)=>Math.abs(p.x-cemetery.x)<=yard.w+pad&&Math.abs(p.y-cemetery.y)<=yard.h+pad;
 const local=(x,y)=>({x:cemetery.x+x,y:cemetery.y+y});
 for(const sign of [-1,1])for(const end of [-1,1]){
   const {w,h,gap}=yard;
   yard.rails.push({...local(end*(w+gap)/2,sign*h),w:(w-gap)/2,h:10,kind:'rail'});
   yard.rails.push({...local(sign*w,end*(h+gap)/2),w:10,h:(h-gap)/2,kind:'rail'})
 }
 const burialRows=[
   [-218,[-295,0],[-100,1],[108,0],[202,2],[298,1]],
   [-117,[-290,1],[-201,0],[-105,3],[119,2],[208,1],[295,0]],
   [93,[-298,2],[-194,1],[-104,0],[102,1],[193,3],[287,0]],
   [198,[-211,0],[-110,2],[111,0],[199,1],[298,2]]
 ];
 for(const [y,...plots] of burialRows)for(const [x,shape] of plots){
   const i=yard.plots.length;
   yard.plots.push({...local(x+Math.round(4*Math.sin(i*17)),y+Math.round(5*Math.cos(i*13))),
     grave:i,shape,kind:'grave',w:19,h:13,r:21,lean:.17*Math.sin(i*3.4),scale:.93+.06*Math.cos(i*7),detail:[1,0,2,4,3,2,1][i%7]})
 }
 const yardBlocks=[...yard.rails,{...local(yard.crypt.x,yard.crypt.y-16),w:49,h:31,kind:'crypt'},...yard.plots];
 const standing=(b,state)=>b.grave===undefined||state?.graves?.[b.grave]!==0;
 const exit=down(entrance),catacombs=down(cemetery);
 const arena={...underground(cx,ay),r:46},crypt=underground(cx-4,ay-4);
 const village={x:-680,y:650};
 if(!classic){
   for(let i=0;i<80;i++){
     const x=expanded?roll(-3350,-850):roll(-1550,0),y=expanded?roll(-3350,3350):roll(-1600,1600);
     if(Math.abs(y)<(expanded?1650:610)||Math.hypot(x-cemetery.x,y-cemetery.y)<(expanded?2300:850))continue;
     Object.assign(village,{x,y});break
   }
   if(Math.hypot(village.x-cemetery.x,village.y-cemetery.y)<800)village.y=cemetery.y>0?-950:950
 }
 const stairs=[
   {top:entrance,bottom:exit,place:'Spalona Twierdza',area:'Loch twierdzy'},
   {top:cemetery,bottom:catacombs,place:'Cmentarz',area:'Krypta Władcy'}
 ];
 function setPassages(points=[]){
   stairs.length=2;
   for(const top of points)stairs.push({top,bottom:down(top),place:'Szyb '+(stairs.length-1),area:'Stare tunele',shaft:true})
 }
 const zero=up(underground(0,0));
 const left=Math.ceil((-edge-zero.x)/cell),right=Math.floor((edge-zero.x)/cell);
 const top=Math.ceil((-edge-zero.y)/cell),bottom=Math.floor((edge-zero.y)/cell);
 const column=p=>Math.round((p.x-origin)/cell);
 const zones=new Map();
 const zone=p=>zones.get(key(column(p),Math.round(p.y/cell)))||0;
 const inCrypt=p=>below(p)&&zone(p)===-1;
 const inVault=p=>below(p)&&zone(p)===1&&column(p)>=5&&Math.abs(p.y)<4*cell;
 const rubble=[-30,-11].map((x,i)=>({...underground(x,0),w:36,h:36,r:36,index:i,rubble:true}));
 const caveIns=()=>rubble.map(t=>({...t,hp:5,max:5}));
 function nextBlock(a,b,s){
   if(!below(a)||!below(b))return null;
   const [west,east]=s.rubble;
   const from=zone(a),to=zone(b);
   if(from===to)return null;
   const source=from===-1?west:from===1?east:null;
   const dest=to===-1?west:to===1?east:null;
   return source?.hp>0?source:dest?.hp>0?dest:null
 }
 const door=underground(5,0);
 const inFort=(p,margin=0)=>Math.abs(p.x-fort.x)<386+margin&&Math.abs(p.y-fort.y)<326+margin;
 const walls=[];
 function block(x,y,w,h,kind='wall'){
   walls.push({...surface(x,y),w:w/2,h:h/2,kind})
 }
 // A wide western gate, broken southern curtain and two inner courtyards.
 block(0,-292,710,42);block(350,0,42,590);
 block(-350,-185,42,218);block(-350,187,42,214);
 block(-129,292,450,42);block(305,292,96,42);
 for(const x of [-350,350])for(const y of [-292,292])block(x,y,78,78,'tower');
 for(const y of [-95,95])block(-350,y,75,60,'tower');
 block(-123,-218,38,148);block(94,206,40,162);
 block(212,-175,171,38);block(-176,158,132,34);
 block(-122,-151,54,52,'pillar');block(94,132,54,52,'pillar');
 block(142,-174,54,52,'pillar');block(-122,157,48,48,'pillar');
 const tiles=new Set(),masonry=[],vaultGate={...door,w:cell/2,h:cell/2,kind:'gate'};
 const key=(col,row)=>col+row*(expanded?256:100);
 function room(l,t,r,b){
   for(let j=t;j<=b;j++)for(let i=l;i<=r;i++)tiles.add(key(i,j))
 }
 room(-10,-2,-6,2);room(-5,-1,5,1);
 room(-8,-6,0,-3);room(-5,-2,-4,-2);room(-1,-2,0,-2);
 room(2,-6,4,-3);room(3,-2,3,-2);
 room(-4,3,4,6);room(-3,2,-2,2);room(2,2,3,2);
 room(-10,4,-6,6);room(-9,3,-9,3);
 room(6,-3,10,3);
 // Octagonal burial chamber and a separate landing outside the combat radius.
 for(let row=-6;row<=6;row++){
   const span=6-Math.max(0,Math.abs(row)-3);
   room(cx-span,row+ay,cx+span,row+ay)
 }
 room(cx-2,cy-1,cx+2,cy+1);
 room(cx-1,Math.min(cy,0),cx,Math.max(cy,0));
 room(cx-1,-1,-31,1);
 // North gallery links the fort stairs, both wings and the western mine.
 room(4,-11,8,-8);room(-9,-10,3,-9);room(-10,-10,-9,-2);
 room(-5,-8,-4,-7);room(1,-8,1,-1);
 room(-30,0,-28,0);room(-13,0,-11,0);
 tiles.delete(key(5,1));tiles.delete(key(5,-1));
 for(const [x,y] of [[-6,-5],[-2,-4],[0,4],[-8,1],[7,2],[9,2],[7,-2],[9,-2]])tiles.delete(key(x,y));
 const inside=(x,y)=>x>=left&&x<=right&&y>=top&&y<=bottom;
 const onGrid=(x,y)=>inside(x,y-(y>depth*1.5?2:y>depth/2?1:0)*depth);
 const floor=(x,y)=>onGrid(x,y)&&tiles.has(key(x,y));
 // Leave a ring of solid rock around the crypt, fortress and both entrances.
 const reserved=new Set();
 for(let y=top;y<=bottom;y++)for(let x=left;x<=right;x++){
   if(!floor(x,y))continue;
   const side=x<=-30||x<-20&&Math.abs(y)>7?-1:x>=-11?1:0;
   if(!side)continue;
   zones.set(key(x,y),side);
   for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)reserved.add(key(x+i,y+j))
 }
 // A shared wall still needs its masonry face when a tunnel runs along its far side.
 const masonryEdge=(x,y)=>zones.has(key(x-1,y))||zones.has(key(x+1,y))||zones.has(key(x,y-1))||zones.has(key(x,y+1));
 // Random spanning tree rooted in the original mine, plus shortcuts and supply chambers.
 const mineLights=[],caches=[],frontier=[],seen=new Set();
 const free=(x,y)=>x>=left&&x<=right&&y>=top&&y<=bottom&&!reserved.has(key(x,y));
 // Bend passages away from the underlying graph, without carving through protected rooms.
 const veins=[],stride=7;
 function carve(x,y,a,b,bend){
   const points=[],d=Math.hypot(a-x,b-y),count=Math.ceil(d*6);
   for(let j=0;j<=count;j++){
     const t=j/count,k=Math.sin(Math.PI*t)*bend;
     const i=x+(a-x)*t-(b-y)*k/d,h=y+(b-y)*t+(a-x)*k/d;
     if(bend&&!free(Math.round(i),Math.round(h)))return carve(x,y,a,b,0);
     points.push([i,h])
   }
   const width=.83+random()*.22;
   const path=[];
   for(const [i,h] of points){
     path.push(origin+i*cell,h*cell);
     for(let u=Math.ceil(i-width);u<=i+width;u++)for(let v=Math.ceil(h-width);v<=h+width;v++){
       if(Math.hypot(u-i,v-h)<=width&&free(u,v))tiles.add(key(u,v))
     }
   }
   veins.push({path,width:width*cell*1.78})
 }
 carve(-28,0,-20,-4,-1.25);carve(-20,-4,-13,0,1.42);
 carve(-28,0,-20,3,1.36);carve(-20,3,-13,0,-1.18);
 function branch(x,y){
   seen.add(key(x,y));
   for(const [dx,dy] of [[1,0],[0,1],[-1,0],[0,-1]]){
     if(seen.has(key(x+dx*stride,y+dy*stride)))continue;
     let steps=0;
     while(steps<stride&&free(x+dx*(steps+1),y+dy*(steps+1)))steps++;
     if(steps===stride)frontier.push({x,y,dx,dy});
     else if(steps>=4&&random()<.48)carve(x,y,x+steps*dx,y+steps*dy,random()*2-1)
   }
 }
 branch(-20,-4);branch(-20,3);
 while(frontier.length){
   const j=roll(0,frontier.length-1),{x,y,dx,dy}=frontier[j];
   frontier[j]=frontier.at(-1);frontier.pop();
   const a=x+dx*stride,b=y+dy*stride,visited=seen.has(key(a,b));
   if(visited&&random()>.20)continue;
   carve(x,y,a,b,(random()<.5?-1:1)*(.65+random()*1.7));
   if(visited)continue;
   branch(a,b);
   if(Math.abs(b)<=6&&a>=-28&&a<=-12)continue;
   if(random()<.7)mineLights.push(underground(a,b));
   if(random()<.38){
     for(let i=a-1;i<=a+1;i++)for(let k=b-1;k<=b+1;k++)if(free(i,k))tiles.add(key(i,k));
     if(caches.length<7&&caches.every(t=>Math.hypot(t.x-origin-cell*a,t.y-cell*b)>890))caches.push(underground(a,b))
   }
 }
 // When the crypt or vault blocks a whole branch, extend the closest mine to the missed sector.
 const sector=(x,y)=>{
   const p=up(underground(x,y));
   return Math.floor((p.x+edge+36)/((edge+36)*2/3))+3*Math.floor((p.y+edge+36)/((edge+36)*2/3))
 };
 const missing=new Set([0,1,2,3,4,5,6,7,8]),rim=[],visited=new Set();
 for(let y=top;y<=bottom;y++)for(let x=left;x<=right;x++){
   if(!floor(x,y)||!free(x,y))continue;
   visited.add(key(x,y));missing.delete(sector(x,y));rim.push({x,y})
 }
 for(let i=0;i<rim.length&&missing.size;i++){
   const p=rim[i];
   for(const [x,y] of [[p.x+1,p.y],[p.x-1,p.y],[p.x,p.y+1],[p.x,p.y-1]]){
     if(!free(x,y)||visited.has(key(x,y)))continue;
     const next={x,y,prev:p};visited.add(key(x,y));rim.push(next);
     if(!missing.delete(sector(x,y)))continue;
     const path=[];
     for(let q=next;q;q=q.prev){tiles.add(key(q.x,q.y));path.push(origin+q.x*cell,q.y*cell)}
     veins.push({path,width:78});mineLights.push(underground(x,y))
   }
 }
 // Distance is measured along walkable tunnels from either cave-in.
 const deposits=[],fronts=[[-29,0,0],[-12,0,0]],depths=new Set(),candidates=[];
 for(let i=0;i<fronts.length;i++){
   const [x,y,depth]=fronts[i],id=key(x,y);
   if(depths.has(id)||zones.has(id)||!floor(x,y))continue;
   depths.add(id);
   const faces=[];
   for(const [dx,dy] of [[1,0],[0,1],[-1,0],[0,-1]]){
     if(floor(x+dx,y+dy))fronts.push([x+dx,y+dy,depth+1]);
     else faces.push([dx,dy])
   }
   if(!faces.length||!depth)continue;
   const center=underground(x,y),[dx,dy]=faces[roll(0,faces.length-1)];
   const p={x:center.x+dx*29,y:center.y+dy*29};
   if(Math.hypot(p.x-origin+20*cell,p.y-3*cell)<86||caches.some(t=>Math.hypot(p.x-t.x,p.y-t.y)<85)||
      mineLights.some(t=>Math.hypot(p.x-t.x+24,p.y-t.y+27)<50))continue;
   candidates.push({...p,dx,dy,depth,order:random()})
 }
 candidates.sort((a,b)=>a.order-b.order);
 for(const {x,y,dx,dy,depth} of candidates){
   if(deposits.some(t=>(t.x-x)**2+(t.y-y)**2<206**2))continue;
   deposits.push({x,y,dx,dy,depth,r:18,hp:4,id:deposits.length})
 }
 // Guarantee a mix in each stretch, even in a small world.
 deposits.sort((a,b)=>a.depth-b.depth);
 for(let i=0;i<deposits.length;i+=12){
   const pool=deposits[i].depth<22?[4,4,4,4,4,5,5,5,5,3,3,6]:[4,4,4,5,5,5,5,3,3,3,6,6];
   for(const t of deposits.slice(i,i+12))t.slot=pool.splice(roll(0,pool.length-1),1)[0]
 }
 // A second grid shares the surface coordinates of the first one.
 const dx0=Math.round((left+right)/2),dy0=Math.round((top+bottom)/2)+depth;
 const lower=(x,y)=>underground(dx0+x,dy0+y);
 const depthGate=underground(-20,3),landing=underground(-20,depth+3);
 const nest=lower(14,-8);
 const lakes=[lower(-12,-7),lower(8,10)];
 const cocoons=[lower(14,-12),lower(17,-6),lower(11,-5)];
 function cavern(x,y,r){
   for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++)
     if(i*i+j*j<=r*r+.5)tiles.add(key(x+i,y+j))
 }
 const lowerPaths=[];
 function tunnel(a,b,bend,paths=lowerPaths){
   const path=[];
   const n=Math.ceil(Math.hypot(a.x-b.x,a.y-b.y)/20);
   for(let i=0;i<=n;i++){
     const t=i/n;
     const x=a.x+(b.x-a.x)*t,y=a.y+(b.y-a.y)*t+Math.sin(t*Math.PI)*bend*cell;
     path.push(x,y);
     cavern(column({x}),Math.round(y/cell),1)
   }
   paths.push(path)
 }
 const hub=lower(0,0),fork=lower(-16,9);
 for(const [a,b] of [[landing,hub],[hub,lakes[0]],[lakes[0],fork],[fork,lakes[1]],[lakes[1],hub],[hub,nest],[nest,lakes[1]],[lakes[0],nest]]){
   tunnel(a,b,roll(-3,3))
 }
 const lowerRooms=[hub,fork,landing,nest,...lakes].map(t=>({...t,r:t===nest?6:t===landing?2:4}));
 for(const t of lowerRooms)cavern(column(t),Math.round(t.y/cell),t.r);
 for(let x=left;x<=right;x++)for(let y=top+depth;y<=bottom+depth;y++){
   if(!floor(x,y)||random()>.38)continue;
   const p=underground(x,y);
   if([landing,nest,...cocoons].some(t=>Math.hypot(t.x-p.x,t.y-p.y)<165))continue;
   for(const [dx,dy] of [[0,1],[1,0],[0,-1],[-1,0]]){
     if(floor(x+dx,y+dy))continue;
     const a=p.x+29*dx,b=p.y+29*dy;
     if(deposits.every(t=>(t.x-a)**2+(t.y-b)**2>155**2))
       deposits.push({x:a,y:b,dx,dy,slot:[3,3,6,6,6,4,5][roll(0,6)],id:deposits.length,r:18,hp:6});
     break
   }
 }
 const cells=new Map(),dug=new Set();
 // Append a separate mine without renumbering veins in older worlds.
 const pit=(x,y)=>underground(dx0+x,dy0+depth+y);
 const mine={gate:fork,entry:pit(-16,9),heart:pit(13,-6),paths:[],ores:[],lava:[],carts:[]};
 const junction=pit(-4,1),north=pit(-11,-10),east=pit(10,9);
 mine.rooms=[mine.entry,junction,north,east,mine.heart].map((t,i)=>({...t,r:[3,4,4,4,6][i]}));
 for(const t of mine.rooms)cavern(column(t),Math.round(t.y/cell),t.r);
 for(const [a,b,bend] of [[mine.entry,junction,1],[junction,north,2],[junction,east,-1],[north,mine.heart,2],[east,mine.heart,-1],[junction,mine.heart,-1]])tunnel(a,b,bend,mine.paths);
 for(const [x,y,r] of [[-13,-10,74],[-3,3,68],[8,11,66],[14,-9,73],[16,-4,64],[10,-5,60]])mine.lava.push({...pit(x,y),r});
 // Only continuous, safe stretches carry passenger wagons.
 for(const [index,from,to] of [[0,'Schody','Rozjazd'],[1,'Rozjazd','Północna sztolnia'],[2,'Rozjazd','Wschodnia sztolnia'],[4,'Wschodnia sztolnia','Podejście do areny']]){
   const path=mine.paths[index],track=[];
   let length=0;
   for(let i=0;i<path.length;i+=2){
     const x=path[i],y=path[i+1];
     if(Math.hypot(x-path[0],y-path[1])<155||Math.hypot(x-path.at(-2),y-path.at(-1))<(index===4?565:155))continue;
     const last=track.at(-1);
     if(last)length+=Math.hypot(x-last.x,y-last.y);
     track.push({x,y,d:length,angle:Math.atan2(path[i+3]-y,path[i+2]-x)})
   }
   mine.carts.push({from,to,track,length})
 }
 for(let x=-20;x<=20;x++)for(let y=-15;y<=14;y++){
   const col=dx0+x,row=dy0+depth+y;
   if(!floor(col,row))continue;
   const p=pit(x,y);
   if(mine.lava.some(t=>Math.hypot(p.x-t.x,p.y-t.y)<t.r+68)||mine.ores.some(t=>Math.hypot(p.x-t.x,p.y-t.y)<235))continue;
   for(const [dx,dy] of [[1,0],[0,1],[-1,0],[0,-1]]){
     if(floor(col+dx,row+dy))continue;
     const i=mine.ores.length;
     mine.ores.push({x:p.x+29*dx,y:p.y+29*dy,dx,dy,r:18,hp:5,slot:(i+seed)%3===0?21:20,id:'m'+i});break
   }
 }
 const ores=deposits.concat(mine.ores);
 const bands=[[left,right,top,bottom],[left,right,top+depth,bottom+depth],[dx0-23,dx0+23,dy0+depth-18,dy0+depth+18]];
 for(const [l,r,t,b] of bands)for(let i=l-1;i<=r+1;i++)for(let j=t-1;j<=b+1;j++){
   if(floor(i,j))continue;
   const stone={...underground(i,j),w:36,h:36,kind:'stone',col:i,row:j};
   for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){
     const id=key(i+dx,j+dy);
     if(!cells.has(id))cells.set(id,[]);
     cells.get(id).push(stone);
   }
   if(t===top)masonry.push(stone)
 }
 function soft(x,y){
   return onGrid(x,y)&&(y<=depth*1.5||Math.abs(x-dx0)<=23&&Math.abs(y-dy0-depth)<=18)&&!reserved.has(key(x,y))&&!floor(x,y)&&
     (floor(x+1,y)||floor(x-1,y)||floor(x,y+1)||floor(x,y-1))&&
     !ores.some(t=>column(t)+t.dx===x&&Math.round(t.y/cell)+t.dy===y)
 }
 function dig(x,y){
   if(!soft(x,y))return false;
   const k=key(x,y);tiles.add(k);dug.add(k);
   for(let i=x-1;i<=x+1;i++)for(let j=y-1;j<=y+1;j++){
     const id=key(i,j);
     cells.set(id,cells.get(id).filter(b=>b.col!==x||b.row!==y))
   }
   return true
 }
 // Search outwards from a shaft to a public tunnel. Carve in reverse order
 // so each new tile touches open rock and the usual dig rules are preserved.
 function shaftPlan(x,y){
   const queue=[{x,y}],seen=new Set(),dirs=[[1,0],[0,1],[-1,0],[0,-1]];
   for(let i=0;i<queue.length&&i<1200;i++){
     const a=queue[i],u=a.x,v=a.y,id=key(u,v);
     if(seen.has(id)||!inside(u,v)||reserved.has(id))continue;
     seen.add(id);
     if(floor(u,v)){
       const plan=[];
       for(let p=a.prev;p;p=p.prev)plan.push([p.x,p.y]);
       return plan
     }
     if(deposits.some(t=>column(t)+t.dx===u&&Math.round(t.y/cell)+t.dy===v))continue;
     for(const [dx,dy] of dirs)queue.push({x:u+dx,y:v+dy,prev:a})
   }
 }
 const none=[];
 let posts=[];
 function setOutposts(list){
   posts=list.map(t=>({...t,blocks:[
     [-120,-189,83,13],[120,-189,83,13],[-120,189,83,13],[120,189,83,13],
     [-190,-119,13,65],[190,-119,13,65],[-190,119,13,65],[190,119,13,65],
     [-111,-99,42,37],[111,-93,41,38]
   ].map(([x,y,w,h],i)=>({x:t.x+x,y:t.y+y,w,h,kind:i>=8?'tent':'stakes'}))}))
 }
 function near(p){
   if(!below(p)){
     if(inFort(p,95))return walls;
     if(inYard(p,110))return yardBlocks;
     for(const t of posts)if(Math.abs(p.x-t.x)<280&&Math.abs(p.y-t.y)<280)return t.blocks;
     return none
   }
   return cells.get(key(Math.round((p.x-origin)/cell),Math.round(p.y/cell)))||none
 }
 function overlaps(x,y,r,b){
   const dx=Math.abs(x-b.x)-b.w,dy=Math.abs(y-b.y)-b.h;
   return dx<r&&dy<r&&Math.max(0,dx)**2+Math.max(0,dy)**2<r*r
 }
 const settlement=new WeakMap();
 function remains(p,state){
   const z=state?.plus;
   if(!z||below(p)||p.deck)return none;
   for(const a of z.pens)if(Math.abs(a.x-p.x)<190&&Math.abs(a.y-p.y)<165){
     if(!settlement.has(a))settlement.set(a,[{x:a.x,y:a.y,w:107,h:82}]);
     return settlement.get(a)
   }
   for(const a of z.villages)if(Math.abs(a.x-p.x)<390&&Math.abs(a.y-p.y)<390){
     if(!settlement.has(a)){
       const blocks=[{x:a.x,y:a.y,w:31,h:31}];
       for(const [u,v,d] of [[-171,-96,1],[156,88,-1],[-140,153,1]]){
         for(const [x,y,w,h] of [[-65,-70,25,13],[37,-70,55,13],[-81,-11,13,39],[81,37,13,41]])
           blocks.push({x:a.x+u+d*x,y:a.y+v+d*y,w,h})
       }
       settlement.set(a,blocks)
     }
     return settlement.get(a)
   }
   return none
 }
 function blocked(p,r,state,ignore=null){
   if(p.cave)return relief.caveBlocked(p,r);
   if(below(p)){
     if((state.keys??state)<2&&overlaps(p.x,p.y,r,vaultGate))return true;
     if(state.rubble?.some(t=>t!==ignore&&t.hp>0&&overlaps(p.x,p.y,r,t)))return true
   }
   if(!below(p)&&relief.contact(p,r))return true;
   if(remains(p,state).some(b=>overlaps(p.x,p.y,r,b)))return true;
   return near(p).some(b=>b!==ignore&&standing(b,state)&&overlaps(p.x,p.y,r,b))
 }
 function correct(p,b){
   const dx=p.x-b.x,dy=p.y-b.y;
   const sx=Math.abs(dx)-b.w,sy=Math.abs(dy)-b.h;
   if(sx>=p.r||sy>=p.r)return;
   if(sx>0&&sy>0){
     const d=Math.hypot(sx,sy);
     if(d<p.r){
       p.x+=Math.sign(dx)*sx*(p.r/d-1);
       p.y+=Math.sign(dy)*sy*(p.r/d-1)
     }
   }else if(sx>sy)p.x+=(dx<0?-1:1)*(p.r-sx);
   else p.y+=(dy<0?-1:1)*(p.r-sy)
 }
 function collide(p,state){
   if(p.cave)return relief.caveMove(p);
   for(const b of near(p))if(standing(b,state))correct(p,b);
   if(!below(p)){relief.contact(p,p.r,true);for(const b of remains(p,state))correct(p,b);return}
   if(state.keys<2)correct(p,vaultGate);
   for(const t of state.rubble)if(t.hp>0)correct(p,t)
 }
 function clear(a,b,keys,r=2){
   if(!same(a,b))return false;
   if(a.cave){
     const n=Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/8);
     for(let i=1;i<n;i++)if(relief.caveBlocked({x:a.x+(b.x-a.x)*i/n,y:a.y+(b.y-a.y)*i/n,cave:a.cave},r))return false;
     return true
   }
   if(!below(a)&&relief.crosses(a,b,r))return false;
   if(!below(a)&&!remains(a,keys).length&&!remains(b,keys).length&&!inYard(a,550)&&!inYard(b,550)&&!inFort(a,340)&&!inFort(b,340)&&!posts.some(t=>Math.abs(a.x-t.x)<640&&Math.abs(a.y-t.y)<640))return true;
   const n=Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/(r>2?6:16));
   for(let i=1;i<n;i++)if(blocked({x:a.x+(b.x-a.x)*i/n,y:a.y+(b.y-a.y)*i/n},r,keys,b.rubble||b.grave!==undefined?b:null))return false;
   return true
 }
 // Find the shortest passage on the dungeon grid, then cut only corners wide enough for a player.
 function route(start,target,keys){
   if(!below(start)||!below(target))return [];
   const toGrid=p=>[Math.round((p.x-origin)/cell),Math.round(p.y/cell)];
   const [sx,sy]=toGrid(start),[tx,ty]=toGrid(target);
   const queue=[{x:sx,y:sy,prev:null}],seen=new Set([key(sx,sy)]);
   for(let i=0;i<queue.length;i++){
     const q=queue[i];
     if(q.x===tx&&q.y===ty){
       const path=[];
       for(let v=q;v;v=v.prev)path.push(underground(v.x,v.y));
       path.reverse();
       if(!blocked(target,22,keys))path.push({x:target.x,y:target.y});
       const result=[];
       let a=start;
       for(let j=0;j<path.length;j++){
         if(j<path.length-1&&clear(a,path[j+1],keys,22.3))continue;
         if(Math.hypot(a.x-path[j].x,a.y-path[j].y)>.5){a=path[j];result.push(a)}
       }
       return result
     }
     for(const [x,y] of [[q.x+1,q.y],[q.x-1,q.y],[q.x,q.y+1],[q.x,q.y-1]]){
       if(!floor(x,y)||seen.has(key(x,y))||(keys<2&&x===5&&y===0))continue;
       seen.add(key(x,y));queue.push({x,y,prev:q})
     }
   }
   return []
 }
 const treasure=[
   {...surface(-243,-201),name:'Skrzynia z zapasami',bag:[25,12,4,2]},
   {...surface(229,192),name:'Kufer straży',bag:[10,15,2,6]},
   {...underground(-7,5),name:'Zapas lekarstw',bag:[0,0,7,3]},
   {...underground(3,-5),name:'Szkatuła',bag:[0,0,2,10]},
   {...underground(9,0),name:'Serce Żaru',bag:[0,0,5,20],relic:true},
   ...caches.map(t=>({...t,name:'Zapasy górników',bag:[10,5,3,4]}))
 ];
 for(const t of treasure)while(t.bag.length<stockTypes)t.bag.push(0);
 const guards=[
   {...surface(-190,4),type:'shield'}, {...surface(40,-178),type:'bow'},
   {...surface(211,82),type:'shield'}, {...surface(-58,221),type:'bow'},
   {...underground(-4,-5),type:'warden'}, {...underground(1,5),type:'warden'},
   {...underground(-1,0),type:'shield'}, {...underground(3,-4),type:'bow'},
   {...underground(-7,5),type:'shield'}
 ];
 function interactable(p){
   if(p.cave)return null;
   const distance=a=>Math.hypot(p.x-a.x,p.y-a.y);
   const third=layer(p)===3,shaft=third?mine.entry:mine.gate;
   if(distance(shaft)<=72)return {stairs:true,point:shaft,destination:third?mine.gate:mine.entry,
     area:third?'Groty pajęcze':'Opuszczona kopalnia',label:third?'Wróć do grot · II':'Zejdź do kopalni · III'};
   const point=deep(p)?landing:depthGate;
   if(distance(point)<=72)return {stairs:true,point,destination:deep(p)?depthGate:landing,
     area:deep(p)?'Stare tunele':'Groty pajęcze',label:deep(p)?'Wróć do tuneli':'Zejdź do grot · II'};
   const cocoon=cocoons.findIndex((t,i)=>!p.silk?.includes(i)&&distance(t)<76);
   if(cocoon>=0)return {cocoon,point:cocoons[cocoon],label:'Kokon'};
   const up=below(p);
   for(const pair of stairs){
     const point=up?pair.bottom:pair.top;
     if(distance(point)<=74)return {stairs:true,point,destination:up?pair.top:pair.bottom,
       area:up?pair.place:pair.area,label:up?'Wyjdź · '+pair.place:pair.shaft?'Zejdź do tuneli':pair.top===cemetery?'Zejdź do krypty':'Zejdź do lochu'}
   }
   const index=treasure.findIndex((t,i)=>!p.loot.includes(i)&&distance(t)<76);
   if(index>=0)return {index,point:treasure[index],label:treasure[index].name};
   return null
 }
 const restricted=p=>below(p)||relief.reserved(p,Math.max(p.r,36))||inYard(p,p.r+18)||blocked(p,p.r+1,2)||stairs.some(t=>Math.hypot(t.top.x-p.x,t.top.y-p.y)<p.r+85)||treasure.some(a=>Math.hypot(a.x-p.x,a.y-p.y)<p.r+65);
 return {shaftPlan,relief,yard,inYard,masonryEdge,expanded,legacyGrid,depth,fort,cell,origin,below,same,entrance,exit,door,inFort,walls,underground,surface,floor,masonry,vaultGate,
  blocked,collide,clear,route,treasure,guards,interactable,restricted,deposits,
  setPassages,setOutposts,layer,mine,ores,deep,depthGate,landing,nest,lakes,cocoons,soft,dig,dug,near,lowerRooms,lowerPaths,medal:lower(-15,-7),
  cemetery,catacombs,arena,crypt,stairs,left,right,top,bottom,column,caveIns,nextBlock,down,up,inCrypt,inVault,seed,village,cx,cy,ay,zone,mineLights,veins}
}
let Ruins=makeRuins();
Ruins.generate=makeRuins;
module.exports=Ruins;
