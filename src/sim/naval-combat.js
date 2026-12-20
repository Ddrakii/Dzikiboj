'use strict';
const {dist,clamp}=require('./math.js');
const {log,fleet,discover,inReach}=require('./maritime.js');
const house=require('../house.js');
const boarding=require('./boarding.js');
const tau=Math.PI*2;
const bearing=(p,t)=>Math.atan2(t.y-p.y,t.x-p.x);
const stats={sabre:[86,144,82,17],crossbow:[64,114,355,15],snake:[39,117,64,7],crab:[29,57,0,0],turtle:[65,43,0,0]};

function createBattles(sea,{s,event},reward,damage,strike){
 const deck=boarding.createBoarding({s,event},strike,reward);
 function notice(p,text){event(p.x,p.y-36,'info',text,'#ffe899',p.id)}
 function settle(t){
   const f=fleet(s);
   if(f.visited.includes(t.id))return;
   f.visited.push(t.id);
   const camp=sea.sites.find(q=>q.isle===t.id&&q.kind==='camp');
   function unit(pt,kind,i){
     const max=stats[kind][0];
     f.units.push({...pt,kind,isle:t.id,hp:max,max,baseX:pt.x,baseY:pt.y,angle:i,pirate:kind==='sabre'||kind==='crossbow',cd:s.time+.9})
   }
   if(camp)for(let j=0;j<3;j++)unit(sea.point(camp,j*tau/3,54),j?'sabre':'crossbow',j);
   const animals=['crab','turtle','snake','crab','snake'];
   for(let j=0;j<(t.bound>375?5:2);j++){
     const a=t.id*7+j*2.41;
     unit(sea.point(t,a,sea.radius(t,a)*.57),animals[j],j)
   }
 }
 function hit(p,t,n){
   if(t.hp<=0)return;
   t.hp=Math.max(0,t.hp-n);
   event(t.x,t.y,'cut','−'+n,'#fff2c0');
   if(t.hp)return;
   if(t.kind==='kraken'){
     for(const q of Object.values(s.players))if(!q.dead&&dist(q,t)<1300){
       log(q).gems[2]++;q.bag[3]+=70;q.scrolls+=3;reward(q,300);
       notice(q,'Kraken pokonany! Serce Krakena · 70 złota · 3 zwoje')
     }
     s.fleet.marks=[];s.fleet.vortex=null;s.fleet.surge=null;
   }else if(t.kind==='corsair'){
     p.bag[3]+=25+(t.plunder||0);p.bag[0]+=19;p.bag[5]+=4;reward(p,60);
     notice(p,t.plunder?'Zatopiono piratów · dodatkowo '+t.plunder+' złota':'Okręt piratów zatopiony · łup w plecaku');
     delete t.plunder;boarding.release(t,s.time)
   }else if(t.stage){
     p.bag[8]+=5;p.bag[7]+=2;reward(p,27);notice(p,'Rekin · 5 ryb i 2 mięsa')
   }else{
     if(t.pirate){p.bag[3]+=7;p.bag[0]+=6}
     else p.bag[7]+=t.kind==='turtle'?3:1;
     reward(p,t.pirate?25:8)
   }
   p.kills++
 }
 function strikeLand(p,item,timed){
   if(!s.fleet||!sea.away(p)||p.sailing||p.aboard)return false;
   const t=inReach(s.fleet.units,p,(item.reach||91)+24,q=>q.hp>0&&
     (dist(q,p)<25||Math.cos(bearing(p,q)-p.angle)>.34)&&!house.blocked(p,q,s.build));
   if(!t)return false;
   p.cd=item.delay||.37;p.swing=.25;
   hit(p,t,Math.round((23+(item.melee||0)+Math.min(19,p.level*2)+(p.logbook?.blade?16:0))*(timed?1.5:1)));
   return true
 }
 function projectile(p,angle,type,speed,range,power){
   fleet(s).rounds.push({x:p.x,y:p.y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,type,life:range/speed,power,by:p.id})
 }
 function fire(p){
   if(p.dead||p.roomSea||p.cd>0)return;
   const ship=p.aboard?s.players[p.aboard]:p;
   if(!ship?.sailing)return;
   const cannon=ship.vessel>=4,z=log(p);
   p.cd=cannon?.82:.49;p.shot=.2;
   const power=(cannon?84:ship.vessel===3?46:32)+(z.barb?18:0)+(z.blade?16:0);
   projectile(p,p.angle,cannon?'ball':'spear',cannon?755:644,cannon?910:635,power);
   event(p.x,p.y,cannon?'cannon':'shoot','','#ffc270',p.id)
 }
 function updateShots(f,boats,land,dt){
   const targets=[...f.corsairs,...(s.sharks||[]),...(f.boss?[f.boss]:[])];
   f.rounds=f.rounds.filter(v=>{
     v.life-=dt;v.x+=dt*v.vx;v.y+=dt*v.vy;
     if(v.life<=0)return false;
     if(v.type==='bolt'){
       if(sea.barricade(v)||s.build.some(b=>house.edge(b.mode)&&house.gap(v,b)<6))return false;
       const p=inReach(land,v,30);
       if(p)damage(p,v.power,v);
       return !p
     }
     if(sea.nearest(v)?.edge<0||!sea.away(v))return false;
     if(v.type==='bomb'){
       const p=inReach(boats,v,52,q=>q.sailing&&!q.dead);
       if(p)strike(p,17,10,'bite');
       return !p
     }
     const owner=s.players[v.by];if(!owner)return false;
     const t=targets.find(q=>q.hp>0&&dist(q,v)<(q.kind==='kraken'?103:q.stage?49:71));
     if(t)hit(owner,t,v.power);
     return !t
   })
 }
 function walk(q,angle,d){
   const next=sea.point(q,angle,d),b=sea.nearest(next);
   if(b?.t.id!==q.isle||b.edge> -24||sea.barricade(next,14)&&!sea.barricade(q,14))return;
   if(s.build.some(o=>house.edge(o.mode)?house.gap(next,o)<18:!house.floor(o.mode)&&dist(next,o)<o.r+19))return;
   q.x=next.x;q.y=next.y
 }
 function fightIsland(f,land,dt){
   for(const p of land){
     const b=sea.nearest(p);if(!b)continue;
     settle(b.t);
     if(b.t.id===7&&sea.sites.some(q=>q.isle===7&&(q.kind==='lava'||q.kind==='volcano')&&dist(q,p)<(q.kind==='lava'?33:72))&&!(p.burnAt>s.time)){
       p.burnAt=s.time+.65;damage(p,14)
     }
     if(p.toxinSea>s.time&&!(p.venomTick>s.time)){
       p.venomTick=s.time+1;damage(p,3)
     }
   }
   for(const q of f.units){
     if(!q.hp||!land.some(p=>dist(p,q)<820))continue;
     const [,speed,range,power]=stats[q.kind];
     const target=range&&inReach(land,q,q.pirate?480:170,p=>!p.dead&&sea.nearest(p)?.t.id===q.isle&&!house.blocked(q,p,s.build));
     for(const other of f.units){
       if(q===other||!other.hp||other.isle!==q.isle)continue;
       const gap=dist(q,other);
       if(gap<47)walk(q,bearing(other,q),Math.min(47-gap,dt*64))
     }
     if(q.wind){
       if(q.wind>s.time)continue;
       if(q.kind==='crossbow')projectile(q,q.angle,'bolt',414,428,power);
       else if(target&&dist(target,q)<range+14&&Math.cos(bearing(q,target)-q.angle)>.2){
         const before=target.hp;
         damage(target,power,q);
         if(q.kind==='snake'&&target.hp<before)target.toxinSea=s.time+3.3
       }
       delete q.wind;q.cd=s.time+1.23;continue
     }
     if(target){
       q.angle=bearing(q,target);
       if(dist(target,q)>range*.86)walk(q,q.angle,speed*dt);
       else if(q.cd<=s.time)q.wind=s.time+(q.kind==='crossbow'?.68:.43)
     }else{
       const goal={x:q.baseX+Math.cos(s.time*.53+q.baseY)*68,y:q.baseY+Math.sin(s.time*.55+q.baseX)*65};
       q.angle=bearing(q,goal);walk(q,q.angle,dt*speed*.57)
     }
   }
 }
 function sailPirates(f,boats,dt){
   if(!f.corsairs.length)f.corsairs=sea.routes.map(home=>({...home,hp:195,kind:'corsair',angle:0,cd:s.time+1,board:0}));
   f.corsairs.forEach((q,i)=>{
     if(!q.hp)return;
     const home=sea.routes[i],p=inReach(boats,q,705,p=>p.sailing&&!p.dead&&dist(p,home)<1180&&p.y>6330);
     const goal=p||sea.point(home,s.time*.44+i,204),d=dist(q,goal);
     if(q.aim){
       if(q.aim<=s.time){projectile(q,q.angle,'bomb',348,855,17);q.cd=s.time+2.6;delete q.aim}
       return
     }
     q.angle=bearing(q,goal);
     if(p&&d<boarding.reach(p)+(q.hook===p.id?52:0)){
       deck.approach(q,i,p,dt)
     }else{
       if(q.hook!=null)boarding.release(q,s.time);
       else q.board=0;
       const next=sea.point(q,q.angle,(p?185:93)*dt);
       if(!(sea.nearest(next)?.edge<96)&&next.y>6260&&next.y<sea.south-74&&Math.abs(next.x)<sea.limit-74)Object.assign(q,next)
     }
     if(p&&q.hook==null&&d>boarding.reach(p)&&d<613&&q.cd<=s.time)q.aim=s.time+.72
   })
 }
 function leviathan(f,boats,dt){
   const home=sea.kraken;if(!home)return;
   const p=inReach(boats,home,920,t=>t.sailing&&!t.dead);
   if(!p&&!f.boss)return;
   const boss=f.boss??={...home,kind:'kraken',hp:1200,next:s.time+1,turn:0};
   if(!boss.hp)return;
   if(p&&s.time>=boss.next){
     boss.next=s.time+(boss.hp<520?1.8:2.55);
     const phase=boss.turn++%3;
     if(!phase){
       for(let i=-1;i<=1;i++)f.marks.push({...sea.point(p,p.course,i*162),at:s.time+1.12})
     }
     if(phase===1){
       f.vortex={x:p.x,y:p.y,r:195,spin:1,at:s.time+.9,end:s.time+4.4}
     }
     if(phase===2)f.surge={at:s.time+.55,hits:[]}
   }
   for(const t of f.marks){
     if(t.at<=s.time&&!t.hit){
       t.hit=true;
       for(const q of boats)if(dist(t,q)<95)strike(q,29,18,'bite')
     }
   }
   f.marks=f.marks.filter(t=>s.time<t.at+.65);
   if(f.vortex?.end<=s.time)delete f.vortex;
   if(f.surge){
     const r=(s.time-f.surge.at)*390;
     if(r>1150)delete f.surge;
     else for(const q of boats)if(q.sailing&&Math.abs(dist(q,boss)-r)<42&&!f.surge.hits.includes(q.id)){
       f.surge.hits.push(q.id);
       if(q.surge>0)continue;
       const angle=bearing(boss,q),course=q.course;
       for(let i=0;i<8;i++)sea.move(q,14*Math.cos(angle),14*Math.sin(angle));
       q.course=course;strike(q,10,6,'bite')
     }
   }
   for(const q of boats)if(q.sailing&&dist(q,home)<118){
     const a=bearing(home,q),course=q.course;
     sea.move(q,Math.cos(a)*dt*525,Math.sin(a)*dt*525);q.course=course
   }
 }
 function caveBats(f,players,dt){
   for(const g of f.guards||[]){
     if(!g.hp||g.flinch>s.time)continue;
     const divers=players.filter(p=>!p.dead&&p.roomSea?.kind==='cave'&&p.roomSea.id===g.den);
     const target=divers.sort((a,b)=>dist(g,a.roomSea)-dist(g,b.roomSea))[0];
     if(!target)continue;
     const pt=target.roomSea,d=dist(g,pt);
     if(g.wind){
       if(g.wind>s.time)continue;
       if(d<92&&Math.cos(bearing(g,pt)-g.angle)>.3)damage(target,11);
       delete g.wind;g.next=s.time+1.25
     }else{
       g.angle=bearing(g,pt);
       if(d>57)Object.assign(g,sea.point(g,g.angle,124*dt));
       else if(g.next<=s.time)g.wind=s.time+.48
     }
   }
 }
 function update(players,boats,dt){
   if(!s.fleet&&!players.some(p=>sea.coastal(p)))return;
   const f=fleet(s),land=[];
   for(const p of players){
     if(p.dead)continue;
     if(p.catchAt&&(p.catchAt+1.8<s.time||!sea.coastal(p))){delete p.catchAt;notice(p,'Ryba uciekła')}
     if(p.aboard){
       const q=s.players[p.aboard];
       if(!q||!q.sailing||q.dead){
         delete p.aboard;
         const safe=q&&!q.dead&&!q.sailing?q:sea.port;
         p.x=safe.x;p.y=safe.y;
         if(sea.away(p)&&!p.boat){p.boat=true;p.vessel=0;p.hull=65;notice(p,'Na brzeg dotarłeś tratwą')}
       }else{
         const index=players.filter(t=>t.aboard===q.id).indexOf(p);
         const seat=sea.point(q,q.course,index?64:-64);
         p.x=seat.x;p.y=seat.y;
       }
     }
     if(!sea.coastal(p)||p.roomSea)continue;
     if(sea.away(p)||p.aboard){
       discover(sea,p,s,event);
       if(!p.sailing&&!p.aboard)land.push(p)
     }
   }
   if(f.guards?.length&&players.some(p=>p.roomSea))caveBats(f,players,dt);
   if(land.length)fightIsland(f,land,dt);
   if(boats.length){sailPirates(f,boats,dt);leviathan(f,boats,dt)}
   if(f.rounds.length)updateShots(f,boats,land,dt)
 }
 return {update,strikeLand,fire,hit,deck}
}
module.exports=createBattles;
