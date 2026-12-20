'use strict';
const Trail=(()=>{
 const ranks=['Zwykły','Niepospolity','Rzadki','Epicki','Legendarny'];
 const rankName=(k,tier)=>{
   if(k===28||k===34)return ['Zwykłe','Niepospolite','Rzadkie','Epickie','Legendarne'][tier];
   if([0,9,13,15,27,'rod'].includes(k))return ['Zwykła','Niepospolita','Rzadka','Epicka','Legendarna'][tier];
   return ranks[tier]
 };
 const colors=['#d7e1eb','#91e778','#69cafa','#d59aff','#ffc356'];
 const capacity={0:160,7:100,8:95,9:80,13:85,14:140,15:220,27:95,28:130,30:125,31:105,32:185,34:155,pick:115,rod:50};
 const weapons=[0,8,9,15,27,30,34],armor=[14,31],loot=[8,9,13,14,15,27,28,30,31,32];
 const owns=(p,k)=>Object.hasOwn(capacity,k)&&(+k===0||+k===7||!!(k==='rod'||k==='pick'?p[k]:p.inventory[k]));
 const stat=(p,k)=>p.gearStats?.[k]||{tier:0,perk:0,used:0};
 const max=(k,g)=>Math.round(capacity[k]*(1+g.tier*.15+(g.perk===1?.6:0)));
 const sound=(p,k)=>{const g=stat(p,k);return g.used<max(k,g)};
 const active=(p,k)=>k===35?(p.inventory[32]&&(sound(p,32)||!p.pick)?32:'pick'):k===0&&p.inventory[15]&&sound(p,15)?15:k;
 const armorValue=(p,k)=>{const g=stat(p,k);return (k===14?3:2)+Math.ceil(g.tier/2)+(g.perk===2?1:0)};
 function roll(k,tier,random){
   const choices=weapons.includes(k)?[1,2,3]:armor.includes(k)||k===28||k===32?[1,2]:[1,3];
   return {tier,perk:choices[Math.floor(random()*choices.length)],used:0}
 }
 function describe(k,g){
   if(!g.tier)return 'Standardowa jakość';
   const bonus=weapons.includes(k)?'+'+g.tier*3+' obrażeń':armor.includes(k)?'+'+Math.ceil(g.tier/2)+' ochrony':k===28?'+'+g.tier*2+'% biegu':k===32?'+'+g.tier*5+'% na dodatkową sztukę':'+'+g.tier*5+'% na darmowy blok';
   return bonus+' · '+(g.perk===1?'+60% trwałości':weapons.includes(k)?g.perk===2?'15% na podwójny cios':'+2 HP za trafienie':armor.includes(k)?'+1 ochrony':k===28?'+5% biegu':k===32?'+10% na dodatkową sztukę':'+2 HP za blok')
 }
 function repair(k,g){
   const basic=[0,7,'pick','rod'].includes(k),n=Math.ceil(3*g.used/max(k,g));
   return {basic,slot:basic?0:1,cost:n*(basic?2:3)}
 }
 function wagonAction(p,s,R){
   if(R.layer(p)!==3)return;
   if(p.cart!=null)return ['brake','Wysiądź z wagonika'];
   let nearest=null,d=89;
   for(const [i,w] of s.wagons.entries()){
     if(w.dir)continue;
     const line=R.mine.carts[i],here=Math.hypot(w.x-p.x,w.y-p.y);
     if(here<d&&R.clear(p,w,s)){
       nearest=['board:'+i,'Jedź · '+(w.next===1?line.to:line.from)];d=here
     }
     for(const side of [0,1]){
       const t=side?line.track.at(-1):line.track[0];
       const delta=Math.hypot(t.x-p.x,t.y-p.y);
       if(delta<d&&Math.abs(w.d-t.d)>64&&R.clear(p,t,s)){
         nearest=['call:'+i+':'+side,'Przywołaj wagonik'];d=delta
       }
     }
   }
   return nearest
 }
 function repairPlan(p){
   const keys=[],cost=[0,0];
   let locked=0;
   for(const id of Object.keys(capacity)){
     const k=isNaN(+id)?id:+id;
     if(!owns(p,k)||!stat(p,k).used)continue;
     const item=repair(k,stat(p,k));
     if(!item.basic&&!p.inventory[29]){locked++;continue}
     keys.push(k);cost[item.slot]+=item.cost
   }
   return {keys,cost,locked,ok:keys.length>0&&cost.every((n,i)=>n<=p.bag[i])}
 }
 function create({s,R,rng,dist,size,water,onBridge,inVillage,nodes,spawn,random,event,items,gear,atBench,house,damage,move,detour,reward,slots}){
   const name=k=>(gear[k]||items[k]).name;
   const say=(p,label,ok=true)=>{
     const last=s.events.at(-1);
     if(last?.type==='info'&&last.to===p.id&&s.time-last.t<.65)s.events.pop();
     event(p.x,p.y-32,'info',label,ok?'#bdff94':'#ffce87',p.id);return ok
   };
   function init(){
     const rand=rng(s.seed^0x6cb3a21);
     if(!s.outposts){
       s.outposts=[];
       for(let i=0;i<1800&&s.outposts.length<(R.expanded?5:2);i++){
         const a=rand()*Math.PI*2,d=1100+rand()*(s.outposts.length?size-1100:650);
         const x=Math.round(Math.cos(a)*d),y=Math.round(Math.sin(a)*d),t={x,y};
         if(Math.max(Math.abs(x),Math.abs(y))>size-350||water(x,y,305)||onBridge(x,y,285)||inVillage(t,380)||R.inFort(t,365)||dist(t,R.cemetery)<780||
           s.outposts.some(b=>dist(b,t)<1250)||s.shrines.some(b=>dist(b,t)<410)||s.build.some(b=>dist(b,t)<380)||Object.values(s.players).some(b=>dist(b,t)<330))continue;
         if(nodes.some(n=>n.type==='gold'&&dist(n,t)<325))continue;
         const id=s.outposts.length;
         s.outposts.push({x,y,id});
         for(const n of nodes)if(dist(n,t)<290+n.r)s.patch[n.id]={hp:0,cleared:true};
         for(const [dx,dy,guard,hp] of [[-94,82,'shield',82],[110,56,'bow',66],[0,-40,'chief',180]]){
           spawn(x+dx,y+dy);
           Object.assign(s.mobs.at(-1),{band:id,guard,hp,max:hp,windup:0,cd:.5,r:guard==='chief'?28:22})
         }
       }
       s.horses=[];
       for(let i=0;i<1000&&s.horses.length<(R.expanded?14:5);i++){
         const angle=rand()*6.283,d=s.horses.length<2?535+rand()*380:900+rand()*(size-1150);
         const x=Math.round(Math.cos(angle)*d),y=Math.round(Math.sin(angle)*d),t={x,y};
         if(water(x,y,70)||inVillage(t,135)||R.inFort(t,160)||dist(t,R.cemetery)<520||s.horses.some(h=>dist(h,t)<550)||
           s.outposts.some(b=>dist(b,t)<410)||s.shrines.some(b=>dist(b,t)<125)||s.build.some(b=>dist(b,t)<110)||nodes.some(n=>dist(n,t)<n.r+83))continue;
         s.horses.push({x,y,angle,coat:s.horses.length%4})
       }
     }
     if(!s.golemSpawned){
       const {x,y}=R.mine.heart;
       spawn(x,y);Object.assign(s.mobs.at(-1),{golem:true,hp:740,max:740,r:45,cd:1.6,turn:0});
       s.golemSpawned=true
     }
     s.wagons??=R.mine.carts.map(({track})=>({...track[0],dir:0,next:1,speed:0}));
     R.setOutposts(s.outposts)
   }
   function wear(p,k){
     if(!owns(p,k)||!sound(p,k))return;
     const g=(p.gearStats??={})[k]??={tier:0,perk:0,used:0};
     p.kitRevision=(p.kitRevision||0)+1;
     if(++g.used>=max(k,g)){
       if(k===13)p.block=false;
       if(k===32||k==='pick')p.digging=false;
       say(p,name(k)+' · uszkodzony sprzęt',false)
     }else if(g.used===max(k,g)-10)say(p,name(k)+' · 10 użyć',false)
   }
   function hit(p,k){
     const g=stat(p,k);
     return {bonus:g.tier*3,crit:g.perk===2&&random()<.15,heal:g.perk===3?2:0}
   }
   function prize(p,legend){
     const pool=legend?[34,30,32,14,9]:loot;
     const possible=pool.filter(k=>stat(p,k).tier<(legend?4:3));
     if(!possible.length){p.bag[20]+=4;p.bag[21]+=2;return say(p,'+4 mitrylu i 2 rubiny')}
     const k=possible[Math.floor(random()*possible.length)],v=random();
     const tier=legend?4:Math.max(stat(p,k).tier+1,v<.1?3:v<.5?2:1);
     p.inventory[k]=1;p.kitRevision=(p.kitRevision||0)+1;
     (p.gearStats??={})[k]=roll(k,tier,random);
     event(p.x,p.y-50,'level',rankName(k,tier)+' · '+name(k),colors[tier],p.id);
     return true
   }
   // Pick an open spot beside the rider, testing the whole short path.
   function park(p){
     const h=p.horse;
     p.riding=false;
     if(!h)return;
     h.walk=0;h.calledUntil=0;
     for(const side of [1,-1,2,0,1.5,-1.5,.5,-.5]){
       const a=h.angle+side*Math.PI/2,dx=10*Math.cos(a),dy=10*Math.sin(a);
       const probe={x:p.x,y:p.y,r:22};
       for(let i=0;i<8;i++)move(probe,dx,dy);
       if(dist(p,probe)<69||dist(p,probe)>96||!R.clear(p,probe,s)||house.blocked(p,probe,s.build))continue;
       h.x=probe.x;h.y=probe.y;return
     }
     h.x=p.x;h.y=p.y
   }
   const routes=new WeakMap();
   function horseTurn(p,dt,oldX,oldY){
     const h=p.horse;
     if(p.riding){
       const dx=p.x-oldX,dy=p.y-oldY;
       if(dx*dx+dy*dy>.01){
         const turn=Math.atan2(dy,dx)-h.angle;
         h.angle+=Math.atan2(Math.sin(turn),Math.cos(turn))*Math.min(1,dt*19)
       }
       h.x=p.x;h.y=p.y;return
     }
     if(!h.calledUntil)return;
     if(p.dead||R.below(p)||s.time>=h.calledUntil||dist(p,h)<88&&R.clear(p,h,s)&&!house.blocked(p,h,s.build)){
       h.calledUntil=0;h.walk=0;routes.delete(h);
       if(!p.dead&&!R.below(p)&&dist(p,h)>=110)say(p,'Droga zablokowana · użyj stajni',false);
       return
     }
     h.r=22;
     let nav=routes.get(h);
     if(!nav||s.time-nav.at>.72){
       nav={at:s.time,points:detour(h,p)};routes.set(h,nav)
     }
     while(nav.points.length&&dist(h,nav.points.at(-1))<10)nav.points.pop();
     const goal=nav.points.at(-1)||p;
     h.angle=Math.atan2(goal.y-h.y,goal.x-h.x);
     const step=Math.min(dist(goal,h),dt*325);
     move(h,Math.cos(h.angle)*step,Math.sin(h.angle)*step);
     h.walk=(h.walk||0)+dt*15
   }
   function wagons(dt){
     for(const [i,w] of s.wagons.entries()){
       if(!w.dir)continue;
       const {track,length}=R.mine.carts[i];
       const remaining=w.dir>0?length-w.d:w.d;
       w.speed=Math.min(585,w.speed+1120*dt,Math.max(92,Math.sqrt(2350*remaining)));
       const step=Math.min(remaining,w.speed*dt);
       w.d=Math.max(0,Math.min(length,w.d+w.dir*step));
       let j=1;
       while(j<track.length-1&&track[j].d<w.d)j++;
       const a=track[j-1],b=track[j],k=(w.d-a.d)/(b.d-a.d);
       w.x=a.x+(b.x-a.x)*k;w.y=a.y+(b.y-a.y)*k;w.angle=a.angle;
       const rider=s.players[w.rider];
       if(rider&&rider.cart===i&&!rider.dead){rider.x=w.x;rider.y=w.y}
       if(step>=remaining){
         if(rider?.cart===i)delete rider.cart;
         w.next=-w.dir;w.dir=0;w.speed=0;delete w.rider;
         event(w.x,w.y,'rail','','#ffe581')
       }
     }
   }
   function command(p,cmd){
     if(cmd==='brake'){
       const w=s.wagons[p.cart];
       if(!w||w.rider!==p.id)return false;
       w.next=w.dir;w.dir=0;w.speed=0;delete w.rider;delete p.cart;
       return true
     }
     if(cmd.startsWith('board:')||cmd.startsWith('call:')){
       if(wagonAction(p,s,R)?.[0]!==cmd)return false;
       const [action,index,side]=cmd.split(':'),w=s.wagons[index];
       if(action==='board'){
         w.rider=p.id;w.dir=w.next;p.cart=+index;
         p.x=w.x;p.y=w.y;p.walk=p.dash=0;p.digging=false;p.cut=null
       }else w.dir=side==='1'?1:-1;
       event(w.x,w.y,'rail','','#ffe581');return true
     }
     if(cmd.startsWith('service:')){
       if(!atBench(p,s))return false;
       const plan=repairPlan(p);
       // Reject stale prices if another hit changed the quote during online play.
       if(!plan.ok||cmd!=='service:'+plan.cost.join(':'))return false;
       plan.cost.forEach((v,i)=>p.bag[i]-=v);
       for(const k of plan.keys)p.gearStats[k].used=0;
       p.kitRevision=(p.kitRevision||0)+1;
       return say(p,'Naprawiono sprzęt · '+plan.keys.length)
     }
     const m=/^(mend|temper):(0|7|8|9|13|14|15|27|28|30|31|32|34|pick|rod)$/.exec(cmd);
     if(m){
       const k=isNaN(+m[2])?m[2]:+m[2],g=stat(p,k);
       if(!owns(p,k)||!atBench(p,s))return false;
       if(m[1]==='mend'){
         const {cost,slot,basic}=repair(k,g);
         if(!cost||p.bag[slot]<cost||!basic&&!p.inventory[29])return false;
         p.bag[slot]-=cost;g.used=0;p.kitRevision=(p.kitRevision||0)+1;return say(p,'Naprawiono · '+name(k))
       }
       if(!p.inventory[29]||!loot.includes(k)&&k!==34||g.tier>=4||p.bag[20]<g.tier+2||p.bag[21]<1)return false;
       p.bag[20]-=g.tier+2;p.bag[21]--;p.kitRevision=(p.kitRevision||0)+1;
       (p.gearStats??={})[k]=roll(k,g.tier+1,random);
       return say(p,'Przekuto · '+name(k))
     }
     if(cmd==='hoard'){
       if(!s.golemDead||p.motherlode||dist(p,R.mine.heart)>94)return false;
       p.motherlode=true;p.bag[20]+=5;p.bag[21]+=3;return prize(p,true)
     }
     if(cmd==='plunder'){
       const camp=s.outposts.find(t=>dist(t,p)<92);
       if(!camp||p.raids?.includes(camp.id))return false;
       if(s.mobs.some(t=>t.band===camp.id&&t.hp>0))return say(p,'Pokonaj całą bandę',false);
       (p.raids??=[]).push(camp.id);p.bag[3]+=15;p.scrolls++;reward(p,48);
       return prize(p,false)
     }
     if(p.cave||R.below(p))return false;
     const horse=p.horse;
     if(cmd==='bridle'){
       const wild=s.horses.find(t=>dist(t,p)<105&&R.clear(p,t,s)&&!house.blocked(p,t,s.build));
       if(!wild||horse)return false;
       if(p.bag[12]<1)return say(p,'Przynieś marchew',false);
       p.bag[12]--;s.horses.splice(s.horses.indexOf(wild),1);
       p.horse={...wild,id:999999999,store:Array(slots).fill(0)};
       return say(p,p.saddle?'Koń oswojony · wsiądź pod X':'Koń oswojony · siodło w warsztacie')
     }
     if(!horse)return false;
     if(cmd==='whistle'){
       if(p.riding||horse.calledUntil>s.time)return false;
       if(dist(p,horse)<100&&R.clear(p,horse,s)&&!house.blocked(p,horse,s.build))return say(p,'Koń jest obok');
       if(dist(p,horse)>780)return say(p,'Za daleko · przywołaj konia w stajni',false);
       horse.calledUntil=s.time+6;routes.delete(horse);
       event(p.x,p.y-25,'whistle','Do mnie!','#b8fff2',p.id);return true
     }
     if(cmd==='recall'){
       if(p.riding||!s.build.some(b=>b.mode===36&&b.hp>0&&dist(b,p)<140))return false;
       park(p);return say(p,'Koń przy stajni')
     }
     if(cmd==='ride'){
       if(!p.saddle)return say(p,'Potrzebujesz siodła',false);
       if(!p.riding&&(dist(horse,p)>=110||!R.clear(p,horse,s)||house.blocked(p,horse,s.build)))return say(p,'Podejdź do konia',false);
       if(p.riding)park(p);
       else{
         p.riding=true;
         Object.assign(horse,{x:p.x,y:p.y,calledUntil:0,walk:0});
         routes.delete(horse)
       }
       return say(p,p.riding?'W siodle · X, aby zejść':'Zsiadasz z konia')
     }
     return false
   }
   function golem(m,live,dt){
     const center=R.mine.heart;
     if(m.warning){
       const w=m.warning;
       if((w.left-=dt)>0)return;
       for(const p of live)if(w.zones.some(t=>dist(p,t)<t.r+p.r*.45)&&R.clear(m,p,s))damage(p,w.crush?38:29,m);
       for(const t of w.zones)event(t.x,t.y,'slam');
       m.warning=null;m.cd=m.hp<m.max/2?.87:1.34;return
     }
     let target=null,range=530;
     for(const p of live)if(dist(center,p)<545&&dist(m,p)<range&&R.clear(m,p,s)){range=dist(m,p);target=p}
     const t=target||center;
     m.angle=Math.atan2(t.y-m.y,t.x-m.x);
     if(target&&m.cd<=0){
       const crush=range<160&&m.turn%2===0;
       m.turn++;
       const zones=crush?[{x:m.x,y:m.y,r:164}]:[{x:t.x,y:t.y,r:91}];
       if(!crush)for(let i=0;i<(m.hp<m.max/2?5:3);i++){
         const a=m.turn*1.7+i*2.4;
         zones.push({x:center.x+Math.cos(a)*244,y:center.y+Math.sin(a)*244,r:80})
       }
       m.warning={zones,left:crush?.83:1.06,crush};event(m.x,m.y,'windup')
     }else if(dist(t,m)>(target?80:8)&&(!target||dist(m,center)<305||dist(center,target)<300)){
       move(m,Math.cos(m.angle)*dt*96,Math.sin(m.angle)*dt*96)
     }
   }
   return {init,wear,hit,command,golem,horseTurn,park,wagons}
 }
 return {ranks,rankName,colors,capacity,weapons,armor,loot,owns,stat,max,sound,active,armorValue,describe,repair,repairPlan,create,wagonAction}
})();
module.exports=Trail;
