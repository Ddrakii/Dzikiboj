'use strict';
const Expansion=(()=>{
 const saga=require('./saga.js');
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const prices={
   stair:[14,4],deck:[5],balcony:[7],tower:[18,6],wall:[5],door:[7],remove:[],unbuild:[],
   shaft:[20,10],support:[4],rail:[2,0,0,0,0,1],tram:[8,0,0,0,0,3],
   pen:[18,4],hen:[0,0,0,4],sheep:[0,0,0,7],cow:[0,0,0,9],
   breed:{11:3},feed:{11:1},collect:[],sell:{24:2},plate:{5:5,24:2,26:4}
 };
 const animals={hen:['Kury',22,45],cow:['Krowy',23,70],sheep:['Owce',24,60]};
 const weather=(s,biome)=>{
   if(!s.expanded||s.time<55)return '';
   const i=Math.floor((s.time-55)/105),k=(i+(s.seed%5))%5;
   if((s.time-55)%105>48)return '';
   return k===2?'Mgła':biome==='snow'?'Zamieć':biome==='desert'?'Burza piaskowa':k===1||k===4?'Burza':'Deszcz'
 };
 const above=(p,t)=>Math.abs(t.x-p.x)<=32&&Math.abs(t.y-p.y)<=32;
 const deckAt=(s,p)=>s.plus?.floors.find(t=>above(p,t));
 const byPen=(s,p)=>!p.deck&&!p.cave&&s.plus?.pens.find(t=>dist(t,p)<195);
 const snap=n=>Math.round(n/64)*64;
 function site(R,p,k){
   if(['support','rail','tram'].includes(k))return R.underground(R.column(p),Math.round(p.y/R.cell));
   if(k==='shaft')return R.up(R.underground(R.column(R.down(p)),Math.round(R.down(p).y/R.cell)));
   if(k==='pen')return {x:snap(p.x+Math.cos(p.angle)*166),y:snap(p.y+Math.sin(p.angle)*166)};
   const forward=['deck','balcony','wall','door','remove'].includes(k);
   const a=Math.round(p.angle/(Math.PI/2))*Math.PI/2;
   return {x:snap(p.x)+(forward?Math.round(Math.cos(a))*64:0),y:snap(p.y)+(forward?Math.round(Math.sin(a))*64:0)}
 }
 function occupied(s,p,r,allowStair=false){
   const z=s.plus;
   if(!z)return false;
   return z.pens.some(t=>Math.abs(p.x-t.x)<108+r&&Math.abs(p.y-t.y)<85+r)||
     z.routes.some(a=>a.kind==='shaft'&&dist(a.top,p)<r+49)||z.villages.some(t=>dist(t,p)<310+r)||
     !allowStair&&z.floors.some(t=>t.stair&&dist(p,t)<r+29)
 }
 function action(p,s,R){
   const z=s.plus;
   if(!z||p.dead)return;
   if(p.tram)return ['stop','Zatrzymaj wagonik'];
   if(p.deck){
     const t=z.floors.find(t=>t.stair&&dist(p,t)<52);
     if(t)return ['stairs','Zejdź na parter'];
     return
   }
   const below=R.below(p);
   for(const a of z.routes){
     const t=below?a.bottom:a.top;
     if(R.same(t,p)&&dist(t,p)<69&&R.clear(p,t,s))return ['pass',below?(a.kind==='cave'?'Wróć do jaskini':'Wyjdź po drabinie'):a.kind==='ruin'?'Zejdź do piwnicy':'Zejdź do tuneli']
   }
   if(!p.cave&&!below&&z.floors.some(t=>t.stair&&dist(p,t)<52&&R.clear(p,t,s)))return ['stairs','Wejdź na piętro'];
   if(z.tracks.some(t=>t.tram&&dist(p,t)<52&&R.clear(p,t,s)))return ['ride','Jedź wagonikiem'];
   if(z.boxes.some(b=>!b.open&&dist(p,b)<82&&R.same(p,b)&&R.clear(p,b,s)))return ['loot','Przeszukaj skrytkę'];
   if(p.cave){
     if(z.fungi.some(b=>b.cave===p.cave&&dist(p,b)<80&&s.time>=b.ready&&R.clear(p,b,s)))return ['gather','Zbierz grzyby'];
     return
   }
   if(below)return;
   if(z.nest&&z.dead&&!p.egg&&dist(p,z.nest)<115)return ['egg','Zabierz jajo i łuski'];
   if(z.villages.some(t=>dist(p,t)<85))return ['well','Napełnij konewkę'];
   if(byPen(s,p))return ['farm','Zagroda · hodowla']
 }
 function create({s,R,nodes,landscape,spawn,damage,hurt,rng,move,event,reward,atBench,farm,items,house}){
   function init(saved){
     if(saved){s.plus=saved;return}
     const z=s.plus={villages:[],routes:[],boxes:[],fungi:[],floors:[],pens:[],tracks:[],dead:false};
     if(!R.expanded)return;
     const rand=rng(s.seed^0x45b2a1);
     const summit=R.relief.tiers.find(t=>t.level===3);
     if(summit){
       z.nest={x:summit.x,y:summit.y};
       spawn(summit.x,summit.y);
       Object.assign(s.mobs.at(-1),{dragon:true,r:53,hp:740,max:740,cd:1.75,cycle:0})
     }
     function treasure(t){z.boxes.push({...t,roll:Math.floor(rand()*10000)})}
     const publicCell=t=>R.layer(t)===1&&!R.zone(t)&&R.floor(R.column(t),Math.round(t.y/R.cell))&&
       !R.blocked(t,26,s)&&!R.interactable({...t,loot:[],silk:[]})&&
       !R.ores.some(o=>Math.abs(t.x-o.x)<68&&dist(o,t)<68)&&!z.routes.some(a=>dist(a.bottom,t)<190);
     for(const cave of R.relief.caves){
       const {tier:t,id}=cave;
       const pos=(u,v)=>({x:Math.round(t.x+u*t.w),y:Math.round(t.y+v*t.d),cave:id});
       for(const pt of [pos(-.21,.28),pos(.24,.17),pos(-.26,-.21)])if(!R.blocked(pt,16,s))z.fungi.push({...pt,ready:0});
       if(id%2||t.summit){
         const q=pos(.37,-.04);
         treasure(q);
         spawn(t.x-38,t.y+18);
         Object.assign(s.mobs.at(-1),{bat:true,cave:id,r:15,hp:42,max:42,cd:1.5})
       }
       const center=R.down(t);
       let found;
       for(let j=0;j<90&&!found;j++){
         const x=R.column(center)+(j%9-4),y=Math.round(center.y/R.cell)+Math.floor(j/9)-4;
         const bottom=R.underground(x,y),top={...R.up(bottom),cave:id};
         if(dist(top,t)>Math.min(t.d*.49,t.w*.55)||!publicCell(bottom)||R.blocked(top,28,s)||
            [...z.boxes,...z.fungi,...cave.ores].some(b=>b.cave===id&&dist(b,top)<96))continue;
         z.routes.push({top,bottom,kind:'cave'});found=true
       }
     }
     // The old well, surface chest and basement share a dry, accessible footprint.
     for(let i=0;i<5500&&z.villages.length<4;i++){
       const bottom=R.underground(R.left+6+Math.floor(rand()*(R.right-R.left-12)),R.top+6+Math.floor(rand()*(R.bottom-R.top-12)));
       if(!publicCell(bottom))continue;
       const top=R.up(bottom),t={x:top.x+173,y:top.y+98};
       if(Math.hypot(t.x,t.y)<1250||[R.fort,R.cemetery,R.village].some(a=>dist(a,t)<1060)||
          s.hills.some(a=>dist(t,a)<a.radius+475)||[...s.passages,...s.shrines,...s.horses,...s.caches,...s.build].some(a=>dist(t,a)<530)||
          s.outposts.some(a=>dist(t,a)<810)||z.villages.some(a=>dist(t,a)<2000)||landscape.onBridge(t.x,t.y,450))continue;
       let wet=false;
       for(let a=-300;a<=300;a+=100)for(let b=-300;b<=300;b+=100)if(landscape.water(t.x+a,t.y+b,100))wet=true;
       if(wet)continue;
       // Fit a real four-tile cellar in an existing chamber, keeping every tunnel open.
       const cellar=[[1,1],[-1,1],[1,-1],[-1,-1]].map(([x,y])=>({x:bottom.x+72*x,y:bottom.y+72*y})).find(a=>
         publicCell(a)&&publicCell({x:a.x,y:bottom.y})&&publicCell({x:bottom.x,y:a.y})&&R.clear(a,bottom,s,22));
       if(!cellar)continue;
       z.villages.push(t);
       for(const n of nodes)if(dist(t,n)<365+n.r)s.patch[n.id]={hp:0,cleared:true};
       z.routes.push({top,bottom,kind:'ruin',cellar});treasure({x:t.x+158,y:t.y+88});treasure(cellar)
     }
     for(const m of s.mobs){
       if(m.undead==='zombie')m.kit=14;
       if(m.undead==='skeleton')m.kit=13;
       if(m.band!=null)m.kit=m.guard==='chief'?30:m.guard==='bow'?8:27
     }
   }
   function command(p,cmd,say){
     if(!s.expanded||p.sleep||p.dead||p.cart!=null)return false;
     const [k,dir]=cmd.slice(4).split(':');
     if(dir!==undefined&&!/^[0-3]$/.test(dir))return false;
     const z=s.plus,bad=text=>say(text,false),at=action(p,s,R);
     const cost=Object.hasOwn(prices,k)?prices[k]:null;
     const pay=()=>{for(const [i,n] of Object.entries(cost))p.bag[i]-=n};
     if(cost&&Object.entries(cost).some(([i,n])=>p.bag[i]<n))return bad('Brak materiałów');
     if(p.tram&&k!=='stop')return false;
     if(!cost&&(!at||at[0]!==k||k==='farm'))return bad('Podejdź bliżej');
     if(k==='stop'){delete p.tram;return say('Wagonik zatrzymany')}
     if(k==='loot'){
       const b=z.boxes.find(t=>!t.open&&dist(t,p)<82&&R.same(t,p)&&R.clear(p,t,s));
       b.open=true;const gold=4+b.roll%15;p.bag[3]+=gold;
       const slot=[4,5,6,16,18,24][Math.floor(b.roll/15)%6];
       p.bag[slot]+=3;if(b.roll%4===0)p.scrolls++;
       reward(p,12);return say('+'+gold+' złota · '+('+3 '+(farm.labels[slot-11]||({4:'węgla',5:'żelaza',6:'kryształy'})[slot]))+(b.roll%4===0?' · zwój':''))
     }
     if(k==='gather'){
       const t=z.fungi.find(b=>b.cave===p.cave&&dist(p,b)<80&&s.time>=b.ready&&R.clear(p,b,s));
       t.ready=s.time+180;p.bag[25]+=2;return say('+2 grzyby')
     }
     if(k==='egg'){p.egg=true;p.bag[26]+=6;p.bag[27]++;p.bag[3]+=45;return say('Smocze jajo · 6 łusek · 45 złota')}
     if(k==='well'){p.water=farm.capacity;return say('Pełna konewka')}
     if(k==='pass'){
       const down=!R.below(p),a=z.routes.find(a=>{const t=down?a.top:a.bottom;return R.same(t,p)&&dist(t,p)<69&&R.clear(p,t,s)});
       if(s.left&&s.shrines[s.active]?.owner===p.id||p.riding)return bad('Zsiądź z konia i ukończ próbę');
       const t=down?a.bottom:a.top;
       Object.assign(p,{x:t.x,y:t.y,cave:t.cave,dash:0,digging:false,cut:null,float:null,hit:1});
       return say(down?(a.kind==='ruin'?'Stara piwnica · I':'Tunele · I'):t.cave?'Jaskinia · 0':'Powierzchnia')
     }
     if(k==='plate'){
       if(!atBench(p,s)||!p.inventory[29])return bad('Potrzebujesz warsztatu i kowadła');
       if(p.dragonMail)return false;
       pay();p.dragonMail=true;p.inventory[14]=1;p.gearStats[14]={tier:4,perk:2,used:0,dragon:true};p.kitRevision=(p.kitRevision||0)+1;
       p.unequipped=(p.unequipped||[]).filter(i=>i!==14);return say('Założono smoczą zbroję')
     }
     if(k==='sell'){pay();p.bag[3]+=6;return say('Sprzedano wełnę · +6 złota')}
     if(k==='ride'){
       const t=z.tracks.find(t=>t.tram&&dist(p,t)<52&&R.clear(p,t,s));
       if(Object.values(s.players).some(a=>a.tram?.id===t.tram))return bad('Wagonik zajęty');
       p.tram={id:t.tram,angle:p.angle};p.dash=0;p.x=t.x;p.y=t.y;return say('Wagonik · E zatrzymuje')
     }
     if(['rail','support','tram'].includes(k)){
       if(R.layer(p)!==1||R.zone(p))return bad('Buduj w naturalnych tunelach I');
       const pt=site(R,p,k);
       if(R.blocked(pt,24,s)||R.interactable({...pt,loot:[]})||z.routes.some(a=>dist(a.bottom,pt)<68))return bad('Zostaw wolne przejście');
       let t=z.tracks.find(b=>dist(b,pt)<5);
       if(t?.[k])return bad('Już stoi');
       if(k==='tram'&&!t?.rail)return bad('Najpierw połóż tor');
       if(k==='rail'&&!z.tracks.some(b=>b.support&&dist(b,pt)<=295))return bad('Postaw podporę w promieniu 4 pól');
       if(!t){t=pt;z.tracks.push(t)}
       pay();t[k]=k==='tram'?z.tracks.indexOf(t)+1:true;
       return say(k==='tram'?'Wagonik gotowy':k==='rail'?'Położono tor':'Podparto strop')
     }
     if(p.cave||R.below(p)||p.riding)return bad('Wróć pieszo na powierzchnię');
     if(k==='stairs'){
       const a=z.floors.find(t=>t.stair&&dist(p,t)<52&&(p.deck||R.clear(p,t,s)));
       if(!a)return false;
       p.deck=!p.deck;p.x=a.x;p.y=a.y;p.dash=0;p.float=null;
       return say(p.deck?'Piętro +1':'Parter')
     }
     const pt=site(R,dir===undefined?p:{...p,angle:Number(dir)*Math.PI/2},k);
     if(['deck','balcony','door','wall','remove'].includes(k)){
       const tile=deckAt(s,pt);
       if(k==='remove'){
         if(!p.deck||!tile||tile.stair||tile.owner!==p.id||Object.values(s.players).some(a=>a.deck&&above(a,tile)))return bad('Wybierz wolny segment obok siebie');
         const remaining=z.floors.filter(t=>t!==tile),paths=remaining.filter(t=>!t.wall),seen=new Set(paths.filter(t=>t.stair));
         for(const a of seen)for(const b of paths)if(dist(a,b)<=65)seen.add(b);
         if(seen.size!==paths.length||remaining.some(t=>t.wall&&!paths.some(b=>dist(t,b)<=65)))return bad('Odciąłbyś drogę do schodów');
         z.floors=remaining;return say('Usunięto segment')
       }
       if(!p.deck)return bad('Najpierw wejdź po schodach');
       if(k==='wall'||k==='door'){
         if(!tile||tile.owner!==p.id||tile.stair||Object.values(s.players).some(a=>a.deck&&above(a,tile)))return bad('Wskaż puste pole piętra');
         if(tile[k])return false;
         if(k==='wall'){
           const paths=z.floors.filter(t=>!t.wall&&t!==tile),seen=new Set(paths.filter(t=>t.stair));
           for(const a of seen)for(const b of paths)if(dist(a,b)<=65)seen.add(b);
           if(seen.size!==paths.length)return bad('Zostaw przejście lub wstaw drzwi')
         }
         pay();tile.wall=k==='wall';tile.door=k==='door';return say(tile.wall?'Ściana piętra':'Drzwi piętra')
       }
       if(tile||!z.floors.some(t=>!t.wall&&dist(t,pt)<=65)||R.restricted({...pt,r:40})||Math.max(Math.abs(pt.x),Math.abs(pt.y))>5860)return bad('Dobuduj obok podłogi');
       pay();z.floors.push({...pt,owner:p.id,balcony:k==='balcony'});return say(k==='balcony'?'Balkon':'Podłoga piętra')
     }
     if(p.deck)return bad('Zejdź na parter');
     if(k==='unbuild'){
       const t=z.floors.find(a=>a.owner===p.id&&a.stair&&dist(p,a)<52&&R.clear(p,a,s));
       if(!t)return bad('Stań przy swoich schodach');
       if(z.floors.some(a=>a!==t&&dist(a,t)<65))return bad('Najpierw rozbierz pola obok schodów');
       if(Object.values(s.players).some(a=>a.deck&&above(a,t)))return bad('Ktoś stoi na schodach');
       z.floors.splice(z.floors.indexOf(t),1);return say('Rozebrano schody')
     }
     const pen=byPen(s,p);
     if(Object.hasOwn(animals,k)||['feed','breed','collect'].includes(k)){
       if(!pen)return bad('Podejdź do zagrody');
       if(Object.hasOwn(animals,k)){
         if(pen.kind&&pen.kind!==k||pen.n+(pen.birth?1:0)>=6)return bad('Jeden gatunek, do 6 sztuk');
         pay();pen.kind=k;pen.n++;return say('Zwierzęta w zagrodzie · '+pen.n)
       }
       if(!pen.kind)return bad('Najpierw kup zwierzę');
       if(k==='feed'){
         if(pen.at)return bad('Zwierzęta już nakarmione');
         pay();pen.at=s.time+animals[pen.kind][2];return say('Nakarmiono stado')
       }
       if(k==='breed'){
         if(pen.n<2||pen.n>=6||pen.birth)return bad('Potrzebujesz pary i miejsca');
         pay();pen.birth=s.time+95;return say('Młode za 95 s')
       }
       if(!pen.at||s.time<pen.at)return bad('Poczekaj na produkty');
       pen.at=0;p.bag[animals[pen.kind][1]]+=pen.n;
       return say('Zebrano · '+pen.n+' szt.')
     }
     if(!['pen','shaft','stair','tower'].includes(k))return false;
     const r=k==='pen'?124:k==='tower'?76:34;
     if(Math.max(Math.abs(pt.x),Math.abs(pt.y))>5860||R.restricted({...pt,r})||saga.occupied(s,pt,r)||occupied(s,pt,r)||landscape.water(pt.x,pt.y,r+35)||
        landscape.onBridge(pt.x,pt.y,r)||Math.hypot(pt.x+164,pt.y+78)<r+35||dist(R.village,pt)<380+r||
        s.shrines.some(t=>dist(t,pt)<r+90)||s.caches.some(t=>dist(t,pt)<r+90)||!R.clear(p,pt,s)||
        s.build.some(t=>!house.floor(t.mode)&&(house.edge(t.mode)?house.gap(pt,t)<(k==='stair'?24:r):dist(t,pt)<t.r+r))||
        nodes.some(n=>s.patch[n.id]?.hp!==0&&dist(n,pt)<n.r+r)||deckAt(s,pt))return bad('Wybierz wolne miejsce');
     if(k==='pen'){
       pay();z.pens.push({...pt,n:0});return say('Zagroda · E przy płocie')
     }
     if(k==='shaft'){
       const bottom=R.down(pt),path=R.shaftPlan(R.column(bottom),Math.round(bottom.y/R.cell));
       if(!path||path.length>14||R.interactable({...bottom,loot:[]})||z.routes.some(t=>dist(t.bottom,bottom)<160)||R.ores.some(o=>dist(o,bottom)<75))return bad('Tu nie da się bezpiecznie połączyć tuneli');
       for(const [x,y] of path){if(!R.dig(x,y))return bad('Twarda skała');s.dug.push([x,y])}
       pay();z.routes.push({kind:'shaft',top:pt,bottom});return say('Szyb z drabiną · E')
     }
     const tiles=[{...pt,stair:true,owner:p.id,tower:k==='tower'}];
     if(k==='tower')for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)if(x||y){
       const a={x:pt.x+x*64,y:pt.y+y*64,r:32,balcony:true,owner:p.id};
       if(deckAt(s,a)||R.restricted(a)||occupied(s,a,34))return bad('Wieża potrzebuje 3 × 3 pól');
       tiles.push(a)
     }
     pay();z.floors.push(...tiles);return say('Wejdź po schodach · E')
   }
   function tick(dt){
     const z=s.plus;
     for(const pen of z.pens)if(pen.birth&&pen.birth<=s.time){pen.n=Math.min(6,pen.n+1);pen.birth=0}
     if(Math.floor(s.time)!==Math.floor(s.time-dt))for(const b of s.build){
       if(!farm.dry(b,s.time))continue;
       const w=weather(s,landscape.biomes.at(b.x,b.y));
       if((w==='Deszcz'||w==='Burza')&&!deckAt(s,b))farm.water(b,s.time)
     }
     for(const p of Object.values(s.players))if(p.tram){
       const ride=p.tram,t=z.tracks.find(a=>a.tram===ride.id);
       if(!t||p.dead){delete p.tram;continue}
       if(!ride.next){
         const options=z.tracks.filter(a=>a.rail&&dist(t,a)===72&&!(a.x===ride.px&&a.y===ride.py)&&!a.tram&&R.clear(t,a,s,22));
         const score=a=>Math.cos(Math.atan2(a.y-t.y,a.x-t.x)-p.angle);
         const next=options.sort((a,b)=>score(b)-score(a))[0];
         if(!next){delete p.tram;continue}
         ride.next={x:next.x,y:next.y}
       }
       const u=ride.next,d=dist(p,u),step=420*dt;
       if(d<=step){
         const node=z.tracks.find(a=>a.x===u.x&&a.y===u.y);
         if(!node||node.tram){p.x=t.x;p.y=t.y;delete p.tram;continue}
         ride.px=t.x;ride.py=t.y;node.tram=t.tram;delete t.tram;delete ride.next;p.x=u.x;p.y=u.y
       }else{p.x+=step*(u.x-p.x)/d;p.y+=step*(u.y-p.y)/d}
     }
   }
   function monster(m,live,dt,tactics){
     const players=live.filter(p=>R.same(p,m)&&dist(p,m)<525&&R.clear(m,p,s));
     const p=players.sort((a,b)=>dist(a,m)-dist(b,m))[0];
     if(!p){m.breath=null;return}
     if(m.bat){
       const a=Math.atan2(p.y-m.y,p.x-m.x);
       m.angle=a;
       if(dist(p,m)>44)move(m,dt*144*Math.cos(a),dt*144*Math.sin(a));
       else if(m.cd<=0){m.cd=1.6;damage(p,9,m)}
       return
     }
     if(m.breath){
       if(s.time>=m.breath.at){
         const b=m.breath;
         for(const t of players){
           const dot=Math.cos(Math.atan2(t.y-m.y,t.x-m.x)-m.angle);
           if(b.ring?dist(m,t)<154:dot>.78&&dist(m,t)<335)damage(t,b.ring?28:36,m)
         }
         m.flame={until:s.time+.45,ring:b.ring,angle:m.angle};m.breath=null;m.cd=m.hp<m.max*.48?.85:1.55
       }
       return
     }
     if(m.flame?.until>s.time)return;
     const range=dist(p,m);
     const aim=tactics.predict(m,p,.28,Math.min(68,range*.32));
     m.angle=Math.atan2(aim.y-m.y,aim.x-m.x);
     if(m.cd<=0&&range<335){
       const close=players.filter(t=>dist(t,m)<148);
       const surrounded=close.some(t=>Math.cos(Math.atan2(t.y-m.y,t.x-m.x)-m.angle)<.3);
       m.cycle++;
       const ring=close.length>0&&(surrounded||m.cycle%3===0);
       m.breath={at:s.time+(m.hp<m.max*.48?.78:1.16),ring}
     }else if(range>114){
       const home=s.plus.nest;
       const side=Math.atan2(p.y-m.y,p.x-m.x),dx=Math.cos(side)*dt*55,dy=Math.sin(side)*dt*55;
       if(Math.hypot(m.x+dx-home.x,m.y+dy-home.y)<120)move(m,dx,dy)
     }
   }
   function drop(m,p){
     if(m.dragon){
       s.plus.dead=true;reward(p,240);event(m.x,m.y,'level','Smok pokonany · przeszukaj gniazdo','#ffc357');return true
     }
     if(m.bat){p.bag[3]+=2;reward(p,8);return true}
     if(m.kit&&rng((s.seed^Math.imul(m.id,78931))>>>0)()<.40){
       const k=m.kit;
       if(!p.inventory[k]){p.inventory[k]=1;event(p.x,p.y,'craft','Łup · '+items[k].name,'#ffde87',p.id)}
       else{p.bag[5]+=2;event(p.x,p.y,'craft','Zapasowy sprzęt · +2 żelaza','#ffe692',p.id)}
     }
     return false
   }
   return {init,tick,command,monster,drop}
 }
 return {create,prices,animals,weather,deckAt,byPen,occupied,site,action}
})();
module.exports=Expansion;
