'use strict';
const House=(()=>{
 const step=64,half=step/2,reach=290;
 const orders={planks:19,paving:20,timber:21,window:22,door:23,bunk:24,table:25,lamp:26};
 const parts=[
   ['Deski',[2],30,84,'Drewniana podłoga'],
   ['Posadzka',[0,3],30,168,'Kamienne płyty'],
   ['Ściana',[5],32,210,'Zamyka pokój'],
   ['Okno',[5,1],32,155,'Ściana z szybą'],
   ['Drzwi',[7,1],32,180,'Przepuszczają graczy'],
   ['Łóżko',[10],22,125,'1×2 · sen i odrodzenie'],
   ['Stół',[6],21,125,'Wyposażenie domu'],
   ['Latarnia',[4,2],11,90,'Oświetla nocą']
 ].map(([name,cost,r,hp,desc])=>({name,cost,r,hp,desc}));
 const isPart=m=>Number.isInteger(m)&&m>=19&&m<=26;
 const floor=m=>m===19||m===20,edge=m=>m===21||m===22||m===23;
 const snap=n=>Math.round(n/step)*step;
 function target(mode,x,y){
   const a=snap(x),b=snap(y);
   if(!edge(mode))return {mode,x:a,y:b};
   return Math.abs(x-a)>Math.abs(y-b)?{mode,x:a+(x<a?-half:half),y:b}:{mode,x:a,y:b+(y<b?-half:half)}
 }
 const vertical=b=>b.x%step!==0;
 // An edge is a short rectangle, not a row of circular collision bodies.
 function gap(t,b){
   const v=vertical(b);
   return Math.hypot(Math.max(0,Math.abs(t.x-b.x)-(v?7:32)),Math.max(0,Math.abs(t.y-b.y)-(v?32:7)))
 }
 function push(p,b){
   if(b.mode===23&&p.bag||Math.abs(p.x-b.x)>p.r+32||Math.abs(p.y-b.y)>p.r+32)return;
   const v=vertical(b),w=v?7:32,h=v?32:7;
   const x=p.x-b.x,y=p.y-b.y;
   const dx=x-Math.max(-w,Math.min(w,x)),dy=y-Math.max(-h,Math.min(h,y)),d=Math.hypot(dx,dy);
   if(d>=p.r)return;
   if(d){p.x+=dx*(p.r/d-1);p.y+=dy*(p.r/d-1)}
   else if(v)p.x=b.x+Math.sign(x||1)*(w+p.r);
   else p.y=b.y+Math.sign(y||1)*(h+p.r)
 }
 // The head is the saved anchor. The second tile extends down, right, up or left.
 function foot(b){
   const d=b.dir??0;
   return {x:b.x+[0,step,0,-step][d],y:b.y+[step,0,-step,0][d],r:b.r,mode:24}
 }
 function nearest(b,p){
   if(b.mode!==24||b.compact)return b;
   const f=foot(b);
   return (p.x-f.x)**2+(p.y-f.y)**2<(p.x-b.x)**2+(p.y-b.y)**2?f:b
 }
 function conflicts(o,t){
   if(t.hp<=0)return false;
   if(o.mode!==24&&t.mode!==24)return overlap(o,t);
   const a=o.mode===24&&!o.compact?[o,foot(o)]:[o],b=t.mode===24&&!t.compact?[t,foot(t)]:[t];
   if(edge(t.mode)&&a.length===2&&blocked(o,a[1],[t]))return true;
   if(edge(o.mode)&&b.length===2&&blocked(t,b[1],[o]))return true;
   return a.some(x=>b.some(y=>overlap(x,y)))
 }
 function overlap(o,t){
   if(edge(o.mode)&&edge(t.mode)||floor(o.mode)&&floor(t.mode))return o.x===t.x&&o.y===t.y;
   if(floor(o.mode)||floor(t.mode))return false;
   if(edge(o.mode))return gap(t,o)<t.r;
   if(edge(t.mode))return gap(o,t)<o.r;
   return Math.hypot(t.x-o.x,t.y-o.y)<o.r+t.r+1
 }
 function blocked(a,b,build){
   return build.some(w=>{
     if(!edge(w.mode)||w.hp<=0||b===w)return false;
     const v=vertical(w),k=v?'x':'y',j=v?'y':'x';
     const delta=b[k]-a[k];if(!delta)return false;
     const f=(w[k]-a[k])/delta;
     return f>0&&f<1&&Math.abs(a[j]+(b[j]-a[j])*f-w[j])<=32
   })
 }
 // Flood all cells inside the wall bounds plus an open ring. A component
 // touching the ring is outdoors. Doors remain boundaries while sliding.
 const key=(x,y)=>x*16384+y;
 function rooms(build){
   const walls=new Set();
   let l=Infinity,r=-Infinity,t=Infinity,b=-Infinity;
   for(const w of build){
     if(!edge(w.mode)||w.hp<=0)continue;
     walls.add(key(w.x,w.y));
     l=Math.min(l,w.x);r=Math.max(r,w.x);t=Math.min(t,w.y);b=Math.max(b,w.y)
   }
   const inside=new Map(),areas=[];
   if(walls.size<4)return {inside,areas};
   l=snap(l)-step;r=snap(r)+step;t=snap(t)-step;b=snap(b)+step;
   const seen=new Set(),dirs=[[step,0],[-step,0],[0,step],[0,-step]];
   for(let x=l;x<=r;x+=step)for(let y=t;y<=b;y+=step){
     if(seen.has(key(x,y)))continue;
     const cells=[{x,y}];seen.add(key(x,y));let outside=false;
     for(let i=0;i<cells.length;i++){
       const p=cells[i];
       for(const [dx,dy] of dirs){
         const a=p.x+dx,d=p.y+dy;
         if(a<l||a>r||d<t||d>b){outside=true;continue}
         if(seen.has(key(a,d))||walls.has(key(p.x+dx/2,p.y+dy/2)))continue;
         seen.add(key(a,d));cells.push({x:a,y:d})
       }
     }
     if(!outside){
       areas.push(cells);
       for(const p of cells)inside.set(key(p.x,p.y),cells)
     }
   }
   return {areas,inside}
 }
 function roomAt(plan,p){return plan.inside.get(key(snap(p.x),snap(p.y)))}
 return {step,half,reach,orders,parts,isPart,floor,edge,target,vertical,gap,push,foot,nearest,conflicts,blocked,rooms,roomAt,key}
})();
module.exports=House;
