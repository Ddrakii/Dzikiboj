'use strict';
// A single footprint is shared by movement, projectiles, sight and the village artwork.
const Settlement=(()=>{
 function layout(v){
   const huts=[[-218,-176,-.07,1.35],[218,-176,.07,1.32],[-247,72,.055,1.23,1],
     [247,72,-.055,1.24],[-114,184,-.055,1.21],[114,184,.055,1.22,1]]
     .map(([x,y,angle,k,tent])=>({x:x+v.x,y:y+v.y,r:k*65,angle,k,tent:!!tent}));
   const merchant={x:v.x,y:v.y-55,r:35};
   const stalls=[{x:v.x-169,y:v.y-264,r:31,npc:2},{x:v.x+169,y:v.y-264,r:31,npc:1}];
   const fire={x:v.x-96,y:v.y+69,r:30};
   const objects=[merchant,...huts,fire];
   const shapes=[],walls=[],palisade=[];
   function wall(a,b,r,outer=false){
     const x=b.x-a.x,y=b.y-a.y,len=Math.hypot(x,y);
     const t={a,b,r,len,nx:x/len,ny:y/len};
     walls.push(t);
     if(outer)palisade.push(t)
   }
   function pal(x,y,u,w){wall({x:v.x+x,y:v.y+y},{x:v.x+u,y:v.y+w},9,true)}
   for(const i of [-1,1])for(const j of [-1,1]){
     pal(83*i,330*j,218*i,330*j);
     pal(218*i,330*j,388*i,160*j);
     pal(388*i,160*j,388*i,75*j)
   }
   function point(h,x,y){
     const c=Math.cos(h.angle),s=Math.sin(h.angle);
     return {x:h.x+c*x-s*y,y:h.y+s*x+c*y}
   }
   for(const h of huts){
     const w=60*h.k,d=56*h.k;
     h.floor=[[-45,d],[-w,d-7],[-w,-20],[-w*.69,-d],[w*.69,-d],[w,-20],[w,d-7],[45,d]];
     const edges=h.floor.map(([x,y])=>point(h,x,y));
     h.door=point(h,0,d);
     for(let i=1;i<edges.length;i++)wall(edges[i-1],edges[i],4)
   }
   // Resolve the outer boundary last when a hut and the fence are both in reach.
   walls.push(...walls.splice(0,palisade.length));
   function room(p){
     if(!inside(p))return;
     for(const h of huts){
       const c=Math.cos(h.angle),s=Math.sin(h.angle),dx=p.x-h.x,dy=p.y-h.y;
       const x=Math.abs(c*dx+s*dy),y=c*dy-s*dx;
       if(x<60*h.k&&y>=-56*h.k&&(y<=56*h.k||x<45&&y<56*h.k+13))return h
     }
   }
   function add(t,points){
     const a=t.angle||0,x=Math.cos(a)*(t.k||1),y=Math.sin(a)*(t.k||1);
     const corners=points.map(([u,w])=>({x:t.x+x*u-y*w,y:t.y+y*u+x*w}));
     const edges=corners.map((o,i)=>{
       const b=corners[(i+1)%corners.length],dx=b.x-o.x,dy=b.y-o.y,d=Math.hypot(dx,dy);
       return {x:o.x,y:o.y,nx:dy/d,ny:-dx/d}
     });
     shapes.push({t,edges})
   }

   add(merchant,[[-60,-78],[60,-78],[63,45],[-63,45]]);
   add(fire,Array.from({length:10},(_,i)=>[Math.cos(i*Math.PI/5)*36,Math.sin(i*Math.PI/5)*28]));
   const inside=(p,r=0)=>!p.deck&&!p.cave&&Math.abs(p.x-v.x)<401+r&&Math.abs(p.y-v.y)<343+r;
   function contact(p,r,push=false){
     if(!inside(p,r))return false;
     let blocked=false;
     for(const t of walls){
       const x=p.x-t.a.x,y=p.y-t.a.y;
       if(Math.abs(x)>t.len+r+t.r||Math.abs(y)>t.len+r+t.r)continue;
       const u=Math.min(t.len,Math.max(0,x*t.nx+y*t.ny)),dx=x-t.nx*u,dy=y-t.ny*u;
       const d2=dx*dx+dy*dy,gap=t.r+r;
       if(d2>=gap*gap-.0001)continue;
       if(!push)return true;
       const d=Math.sqrt(d2);
       p.x+=(d>1e-6?dx/d:-t.ny)*(gap-d);
       p.y+=(d>1e-6?dy/d:t.nx)*(gap-d);
       blocked=true
     }
     for(const {t,edges} of shapes){
       if(Math.abs(p.x-t.x)>93+r||Math.abs(p.y-t.y)>93+r)continue;
       let best=-Infinity,edge;
       for(const e of edges){
         const d=(p.x-e.x)*e.nx+(p.y-e.y)*e.ny;
         if(d>best){best=d;edge=e}
       }
       if(best>=r-1e-6)continue;
       if(!push)return true;
       p.x+=(r-best)*edge.nx;p.y+=(r-best)*edge.ny;blocked=true
     }
     return blocked
   }
   function cuts(a,b,r=0){
     if(a.cave||a.deck||Math.min(a.x,b.x)>v.x+401+r||Math.max(a.x,b.x)<v.x-401-r||
       Math.min(a.y,b.y)>v.y+343+r||Math.max(a.y,b.y)<v.y-343-r)return false;
     const dx=b.x-a.x,dy=b.y-a.y;
     for(const t of walls){
       const x=a.x-t.a.x,y=a.y-t.a.y;
       const side=x*t.ny-y*t.nx,ds=dx*t.ny-dy*t.nx;
       const along=x*t.nx+y*t.ny,da=dx*t.nx+dy*t.ny;
       const pad=r+t.r;
       let lo=0,hi=1;
       if(Math.abs(ds)<1e-8){if(Math.abs(side)>pad)continue}
       else{
         const l=(-pad-side)/ds,h=(pad-side)/ds;
         lo=Math.max(0,Math.min(l,h));hi=Math.min(1,Math.max(l,h))
       }
       if(lo>hi)continue;
       const u=along+da*lo,w=along+da*hi;
       if(Math.max(u,w)>=-pad&&Math.min(u,w)<=t.len+pad)return true
     }
     for(const {edges} of shapes){
       let lo=0,hi=1;
       for(const e of edges){
         const start=(a.x-e.x)*e.nx+(a.y-e.y)*e.ny-r;
         const travel=(b.x-a.x)*e.nx+(b.y-a.y)*e.ny;
         if(Math.abs(travel)<1e-8){if(start>0){lo=2;break}}
         else if(travel<0)lo=Math.max(lo,-start/travel);
         else hi=Math.min(hi,-start/travel);
         if(lo>hi)break
       }
       if(lo<=hi)return true
     }
     return false
   }
   // The clearance is rounded at corners so animals can turn along the outskirts.
   function distance(p){
     const x=Math.abs(p.x-v.x),y=Math.abs(p.y-v.y);
     return Math.max(x-388,y-330,(x+y-548)*Math.SQRT1_2)
   }
   function avoid(m,dt,move){
     if(!inside(m,100))return false;
     const d=distance(m);
     if(d>m.r+(m.raid?18:64))return false;
     const x=m.x-v.x,y=m.y-v.y;
     let u=Math.sign(x)*Math.max(0,Math.abs(x)-257),w=Math.sign(y)*Math.max(0,Math.abs(y)-195);
     if(!u&&!w){
       if(Math.abs(x)-257>Math.abs(y)-195)u=Math.sign(x)||1;
       else w=Math.sign(y)||1
     }
     const away=Math.atan2(w,u),side=m.id%2?1:-1;
     const angle=away+(d>m.r?side*.94:0);
     if(m.attack)m.attack=null;
     if(m.windup){m.windup=0;m.volley=false}
     m.anger=0;delete m.heard;delete m.trace;m.searching=false;
     m.angle=angle;
     const step=dt*(m.species==='wolf'?200:156);
     for(const turn of [0,side*1.35,-side*1.35]){
       const ox=m.x,oy=m.y;
       move(m,Math.cos(angle+turn)*step,Math.sin(angle+turn)*step);
       if(Math.hypot(m.x-ox,m.y-oy)>step*.4){m.angle=angle+turn;break}
     }
     return true
   }
   const bounty={name:'Cisza na cmentarzu',post:1,gold:25};
   function nearGuard(p,s){
     const g=s.watch?.[bounty.post];
     return !!g&&!p.dead&&!p.cave&&!p.deck&&!p.tram&&Math.hypot(g.x-p.x,g.y-p.y)<105&&!cuts(p,g)
   }
   const patrol=[
     [-67,-282,-54,-224,8], [85,-266,69,-182,27],
     [348,-41,335,15,8],[162,-16,75,66,27],
     [23,282,-32,270,8],[-7,96,7,190,27],
     [-350,-42,-337,19,8],[-163,9,-120,-27,27]
   ];
   function init(s,nodes){
     // Don't renumber resources or regenerate saves when enlarging the clearing.
     for(const t of nodes)if(inside(t,120+t.r)){
       const x=Math.abs(t.x-v.x),y=Math.abs(t.y-v.y);
       const gate=x<83+t.r&&y<438+t.r||y<75+t.r&&x<496+t.r;
       if(gate||distance(t)<0||contact(t,t.r+.1))s.patch[t.id]={hp:0,cleared:true}
     }
     s.watch??=patrol.map(([x,y,,,weapon],i)=>({x:v.x+x,y:v.y+y,angle:Math.atan2(y,x),r:21,weapon,post:i,cd:0,leg:1}));
     for(const p of Object.values(s.players))contact(p,p.r,true)
   }
   const hostile=m=>m.hp>0&&!m.cave&&m.species!=='deer'&&m.species!=='hare'&&!m.dragon;
   function defend(s,dt,move,tactics,hurt,shoot){
     const threats=s.mobs.filter(m=>inside(m,174)&&hostile(m)&&distance(m)<(m.raid?62:146));
     for(const g of s.watch){
       const [x,y,u,w]=patrol[g.post],bow=g.weapon===8;
       g.cd=Math.max(0,g.cd-dt);g.swing=Math.max(0,(g.swing||0)-dt);
       let enemy,range=bow?(s.saga?.stage===3?425:354):255;
       for(const m of threats){
         const d=Math.hypot(m.x-g.x,m.y-g.y);
         if(d<range&&hostile(m)&&tactics.canSee(g,m)){enemy=m;range=d}
       }
       // The north sentry stays by his gate while a player talks to him.
       if(g.post===bounty.post&&!enemy){
         const visitor=Object.values(s.players).find(p=>nearGuard(p,s));
         if(visitor){g.angle=Math.atan2(visitor.y-g.y,visitor.x-g.x);g.walk=0;continue}
       }
       const home={x:v.x+x,y:v.y+y};
       const target=enemy||(g.leg?{x:v.x+u,y:v.y+w}:home);
       const dx=target.x-g.x,dy=target.y-g.y,d=Math.hypot(dx,dy);
       if(!enemy&&d<5){g.leg=1-g.leg;continue}
       g.angle=Math.atan2(dy,dx);
       if(enemy&&(bow||range<98)){
         g.walk=0;
         if(g.cd>0)continue;
         g.swing=.27;g.cd=(bow?1.18:.82)*(s.saga?.stage===3?.67:1);
         if(bow)shoot(g);else hurt(enemy,26,g);
       }else{
         const step=Math.min(d,dt*(enemy?138:36));
         g.walk=(g.walk||0)+dt*(enemy?12:6);
         const ox=g.x,oy=g.y;
         move(g,Math.cos(g.angle)*step,Math.sin(g.angle)*step);
         if(Math.hypot(g.x-home.x,g.y-home.y)>(g.post===bounty.post?102:190)||distance(g)>22){
           g.x=ox;g.y=oy;g.leg=0
         }else if(!enemy&&Math.hypot(g.x-ox,g.y-oy)<step*.38)g.leg=1-g.leg
       }
     }
   }
   return {huts,merchant,stalls,fire,bounty,nearGuard,objects,inside,room,point,palisade,contact,cuts,distance,avoid,init,hostile,defend}
 }
 return {layout}
})();
module.exports=Settlement;
