'use strict';
// Private movement plans and velocity samples never travel in multiplayer snapshots.
const Tactics=(()=>{
 function create({s,R,dist,house,nearby,solid,obstacle,camp,town,move,detour}){
   const tracks=new WeakMap(),plans=new WeakMap(),sidesteps=new WeakMap();
   const nearbyGroups=new Map(),attackSlots=new Map();
   let budget=0;
   function begin(live,dt){
     budget=3;nearbyGroups.clear();
     for(const [key,until] of attackSlots)if(until<=s.time)attackSlots.delete(key);
     for(const p of live){
       const old=tracks.get(p);
       const dx=old?p.x-old.x:0,dy=old?p.y-old.y:0;
       const legal=old&&R.same(p,old)&&s.time-old.time<dt*1.6&&Math.hypot(dx,dy)<=dt*375&&p.dash<=0;
       const blend=1-Math.exp(-dt*12);
       const vx=legal?old.vx+(dx/dt-old.vx)*blend:0,vy=legal?old.vy+(dy/dt-old.vy)*blend:0;
       tracks.set(p,{x:p.x,y:p.y,cave:p.cave,deck:p.deck,vx,vy,time:s.time})
     }
     for(const m of s.mobs){
       if(m.hp<=0||m.pack==null||m.species!=='wolf')continue;
       if(!nearbyGroups.has(m.pack))nearbyGroups.set(m.pack,[]);
       nearbyGroups.get(m.pack).push(m)
     }
   }
   function predict(m,p,seconds,limit){
     const t=tracks.get(p);
     if(!t)return p;
     const speed=Math.hypot(t.vx,t.vy);
     if(speed<30)return p;
     const lead=Math.min(seconds,limit/speed);
     const pt={x:p.x+t.vx*lead,y:p.y+t.vy*lead,cave:p.cave};
     return R.clear(m,pt,s,4)&&!R.blocked(pt,5,s)&&!covered(m,pt,4)?pt:p
   }
   // Test the whole lane, including trees and solid construction between its ends.
   function covered(a,b,r=4){
     if(a.cave||R.below(a))return false;
     const x=b.x-a.x,y=b.y-a.y,len=x*x+y*y||1;
     const hits=(o,radius)=>{
       const u=o.x-a.x,v=o.y-a.y,k=Math.max(0,Math.min(1,(u*x+v*y)/len));
       return (u-k*x)**2+(v-k*y)**2<(radius+r)**2
     };
     for(const t of s.build){
       if(t===b||t.hp<=0||!obstacle(t))continue;
       if(!house.edge(t.mode)){if(hits(t,t.r))return true;continue}
       // Intersect the movement segment with a wall expanded by the attacker's radius.
       const v=house.vertical(t),w=(v?7:32)+r,h=(v?32:7)+r;
       const dx=t.x-a.x,dy=t.y-a.y;
       if(Math.abs(dx)>Math.abs(x)+w||Math.abs(dy)>Math.abs(y)+h)continue;
       const left=x?(dx-Math.sign(x)*w)/x:0,right=x?(dx+Math.sign(x)*w)/x:1;
       const top=y?(dy-Math.sign(y)*h)/y:0,bottom=y?(dy+Math.sign(y)*h)/y:1;
       if(Math.max(0,left,top)<=Math.min(1,right,bottom))return true
     }
     if(hits(camp,camp.r)||s.shrines.some(t=>hits(t,t.r))||town.cuts(a,b,r))return true;
     const n=Math.max(1,Math.ceil(Math.sqrt(len)/144));
     for(let i=0;i<n;i++){
       const at=(i+.5)/n;
       for(const t of nearby({x:a.x+x*at,y:a.y+y*at})){
         if((r>=10||t.type!=='fallen')&&solid(t)&&hits(t,t.r*(r<10?.76:1)))return true
       }
     }
     return false
   }
   function canSee(m,p){
     return R.same(m,p)&&R.clear(m,p,s,4)&&!covered(m,p)
   }
   function remember(m,p,share=false){
     if(!p||p.dead||!R.same(m,p))return;
     const trace={x:p.x,y:p.y,id:p.id,until:s.time+3.4};
     m.trace=trace;
     if(share&&m.band!=null&&s.outposts[m.band])s.outposts[m.band].trace=trace
   }
   function select(m,live,radius){
     let best,score=Infinity;
     for(const p of live){
       if(p.dead||Math.abs(m.x-p.x)>radius||Math.abs(m.y-p.y)>radius||town.inside(p))continue;
       const d=dist(m,p);
       if(d>radius||Math.hypot(m.homeX-p.x,m.homeY-p.y)>520)continue;
       const cost=d-(m.trace?.until>s.time&&m.trace.id===p.id?55:0);
       if(cost<score&&canSee(m,p)){best=p;score=cost}
     }
     if(best)remember(m,best,true);
     return best
   }
   function search(m){
     const report=m.band!=null&&s.outposts[m.band]?.trace;
     if(report&&report.until>s.time&&(!m.trace||report.until>m.trace.until)&&dist(m,report)<600)m.trace=report;
     const t=m.trace;
     if(!t||t.until<=s.time){delete m.trace;return}
     if(dist(m,t)>32)return t;
     // Keep looking at the last sighting briefly instead of tracking a hidden player.
     return m
   }
   function walk(m,a,step){
     const x=m.x,y=m.y;
     move(m,Math.cos(a)*step,Math.sin(a)*step);
     return (m.x-x)*Math.cos(a)+(m.y-y)*Math.sin(a)>step*.55
   }
   function approach(m,t,step,doorway=false){
     const d=dist(m,t);
     let nav=plans.get(m);
     if(nav&&(dist(nav,t)>72||nav.count!==s.build.length||nav.until<=s.time||doorway&&!nav.doorway)){
       plans.delete(m);nav=null
     }
     if(!nav&&budget===0&&doorway)return true;
     if(!nav&&budget>0){
       budget--;
       const route=detour(m,t,doorway);
       nav={x:t.x,y:t.y,count:s.build.length,route,doorway,until:s.time+(route.length?1.55:.85)};
       plans.set(m,nav)
     }
     const route=nav?.route;
     while(route?.length&&dist(m,route.at(-1))<5)route.pop();
     const goal=route?.at(-1)||t;
     if(d<3)return;
     m.angle=Math.atan2(goal.y-m.y,goal.x-m.x);
     if(!walk(m,m.angle,step)&&route?.length){
       const side=m.id%2?1:-1;
       walk(m,m.angle+side*Math.PI/2,step*.8)
     }
     return !!route?.length
   }
   // Archers can change firing angle only between shots. Never slide while aiming.
   function strafe(m,t,dt,hasSight){
     let plan=sidesteps.get(m);
     if(!plan||plan.until<=s.time||dist(plan,t)>80){
       const side=(m.id+(m.shotNo||0))%2?1:-1;
       const aim=Math.atan2(t.y-m.y,t.x-m.x);
       plan={x:t.x,y:t.y,until:s.time+.56};
       for(const turn of [side,-side]){
         const a=aim+turn*1.49;
         const q={x:m.x+Math.cos(a)*72,y:m.y+Math.sin(a)*72};
         if(dist(q,{x:m.homeX,y:m.homeY})>385||R.blocked(q,m.r,s)||!R.clear(m,q,s,m.r)||
           covered(m,q,m.r-1)||!canSee(q,t))continue;
         plan.angle=a;break
       }
       sidesteps.set(m,plan)
     }
     if(plan.angle==null)return false;
     m.angle=Math.atan2(t.y-m.y,t.x-m.x);
     return walk(m,plan.angle,dt*(hasSight?86:112))
   }
   function pack(m,p){
     const group=nearbyGroups.get(m.pack);
     if(!group||group.length<2)return 0;
     const members=group.filter(w=>w.hp>0&&R.same(w,p)&&dist(w,p)<470);
     if(members.length<2)return 0;
     // The first hunter pins the target, others take opposite sides.
     const i=members.indexOf(m);
     return i<=0?0:i%2?1:-1
   }
   function reserve(m,p){
     let type,delay;
     if(m.species==='wolf'&&m.pack!=null){type='wolf'+m.pack;delay=.32}
     else if(m.raid||m.servant||m.undead==='zombie'){type='swarm';delay=.18}
     else return true;
     const key=type+':'+p.id;
     if(attackSlots.has(key))return false;
     attackSlots.set(key,s.time+delay);return true
   }
   return {begin,predict,covered,canSee,remember,select,search,approach,strafe,pack,reserve,walk}
 }
 return {create}
})();
module.exports=Tactics;
