'use strict';
// Definitions shared by the authoritative simulation, field interactions and journal.
const Saga=(()=>{
 const bosses=[
   ['Niedźwiedź olbrzym','forest','#ffb54d','Podwójne uderzenie łapą. Odsuń się za czerwony krąg.','Kieł olbrzyma'],
   ['Król Bagien','marsh','#95e763','Wyczarowuje kałuże trucizny. Zmieniaj pozycję.','Serce moczarów'],
   ['Lodowy Olbrzym','snow','#86e5ff','Ciska lodem w trzech kierunkach. Unikaj odłamków.','Wieczny lód'],
   ['Skorpion pustyni','desert','#ff9061','Szarżuje po linii prostej. Odskocz w bok.','Kolec skorpiona']
 ];
 const legends=[
   {name:'Krwawy Topór',melee:22,reach:112,delay:.55,desc:'Kradnie do 6 HP przy trafieniu przeciwnika.'},
   {name:'Grom',melee:24,reach:115,delay:.48,desc:'Błyskawica razi dodatkowy cel za 25 obrażeń.'},
   {name:'Szron',range:525,damage:42,delay:.56,desc:'Łuk zamraża przeciwnika. Strzała kosztuje 1 drewno.'},
   {name:'Żądło',melee:19,reach:155,delay:.45,desc:'Włócznia zatruwa na 4 s. Trafienie grotem zadaje więcej obrażeń.'}
 ];
 const people=[
   ['Łowca',2,'Ślady na polanie','Niedźwiedź rozbił nasze pułapki. Przynieś dwie skóry, spróbuję odczytać trop.',{18:2},'Na tropie olbrzyma','Odnalazłem jego legowisko. Pokonaj niedźwiedzia, zanim znów ruszy do wioski.'],
   ['Zielarka',1,'Leśna apteczka','Moi pacjenci potrzebują świeżych ziół. Zbierz trzy zielone kępy na polanach.',{herb:3},'Zatruta woda','Na liściach osiada szlam. Pokonaj Króla Bagien, źródło trucizny.'],
   ['Kowal',0,'Wygasły piec','Mróz zgasił ogień w kuźni. Przynieś mi trzy bryłki węgla z podziemi.',{4:3},'Serce zimy','Piec znów grzeje. Teraz pokonaj Lodowego Olbrzyma i przynieś wieści z północy.'],
   ['Starszy',3,'Zapasy na drogę','Karawana nie dotarła na targ. Przynieś dwa bochenki dla moich zwiadowców.',{13:2},'Ostatnia karawana','Zwiadowcy odkryli ślady wielkiego skorpiona. Pokonaj go na pustyni.']
 ];
 const stages=[
   ['Kuźnia','Kowal otworzy sklep z metalem i zacznie wykuwać legendarne bronie.',{0:40,1:22}],
   ['Zielarnia','Zielarka otworzy sklep z ziołami i miksturami.',{0:45,1:30,2:12}],
   ['Baszty','Łucznicy zyskają zasięg, a strażnicy przyspieszą ataki.',{0:65,1:55,5:4}]
 ];
 const goods={herb:'Zioło',toxin:'Trujące jagody',bud:'Sadzonka'};
 const plants=['Rumianek','Borowik','Wilcza jagoda','Młody dąb'];
 const ruins=['Spalona chata','Złamana baszta','Porzucony biwak','Wrak łodzi','Ukryta skrytka'];
 const potions=[
   ['Leczenie',{herb:2,2:2},0,'Przywraca 50 HP i usuwa truciznę.'],
   ['Szybkość',{herb:1,12:1},60,'Bieg szybszy o 30%.'],
   ['Siła',{toxin:1,25:1},60,'+12 obrażeń przy trafieniu.'],
   ['Odporność',{herb:1,25:1},75,'O 30% mniej obrażeń i odporność na truciznę.'],
   ['Niewidzialność',{toxin:2,herb:1,6:1},35,'Wrogowie tracą trop do pierwszego ataku.']
 ];
 const slots=['Hełm','Napierśnik','Spodnie','Buty','Rękawice'];
 const sets=[['Tropiciel','#93db8a','Bieg szybszy o 18%'],['Strażnik','#8adfff','+10 obrażeń i dodatkowe 2 obrony']];
 const armorCost=(i,j)=>i?{5:[3,6,4,3,2][j],4:2}:{18:[2,4,3,2,1][j],0:4};
 const shops=[
   [['Żelazo × 3',8,5,3],['Węgiel × 4',6,4,4],['Kryształ',9,6,1]],
   [['Zioła × 3',5,'herb',3],['Trujące jagody × 2',6,'toxin',2],['Mikstura leczenia',7,'heal',1]]
 ];
 const build={table:['Stół alchemiczny',{0:15,1:8,2:4}],cellar:['Piwnica',{0:24,1:18}],plant:['Posadź dąb',{bud:1}]};
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const surface=p=>!p.cave&&!p.deck&&!p.cellar;
 const legacy=[31,14,null,28,null];
 const active=(p,i,time)=>p.saga?.until[i]>time;
 const full=(p,i)=>p.saga?.worn.every(v=>v===i);
 const speed=(p,time)=>(active(p,1,time)?1.3:1)*(full(p,0)?1.18:1)*(p.chilled>time?.6:1);
 const power=(p,time)=>(active(p,2,time)?12:0)+(full(p,1)?10:0);
 function protect(p,d,time){
   if(!p.saga)return d;
   const defence=p.saga.worn.reduce((v,k,j)=>v+(k===null?0:k+1+(j===1?1:0)),0);
   return Math.max(1,Math.round((d-defence-(full(p,1)?2:0))*(active(p,3,time)?.7:1)))
 }
 const moon=t=>Math.floor(t/300)%3===2&&t%300>=190&&t%300<280;
 const warning=t=>Math.floor(t/300)%3===2&&t%300>=150&&t%300<190;
 function profile(p){
   return p.saga??={herb:0,toxin:0,bud:0,potions:[0,0,0,0,0],until:[0,0,0,0,0],
     owned:[0,0],worn:[null,null,null,null,null],quests:[0,0,0,0],cores:[false,false,false,false]}
 }
 const count=(p,k)=>Object.hasOwn(goods,k)?p.saga?.[k]||0:p.bag[k]||0;
 const afford=(p,cost)=>Object.entries(cost).every(([k,n])=>count(p,k)>=n);
 function add(p,k,n){if(Object.hasOwn(goods,k))p.saga[k]+=n;else p.bag[k]+=n}
 function pay(p,cost){
   if(!afford(p,cost))return false;
   for(const [k,n] of Object.entries(cost))add(p,k,-n);
   return true
 }
 function occupant(p,town,z){
   if(!surface(p)||!town.inside(p))return -1;
   const h=town.room(p);
   if(h)return people.findIndex(a=>town.huts[a[1]]===h);
   return town.stalls.find((t,i)=>i<z?.stage&&dist(p,t)<95&&!town.cuts(p,t))?.npc??-1
 }
 function site(p,k){
   const a=Math.round(p.angle*2/Math.PI)*Math.PI/2,d=k==='plant'?113:k==='cellar'?0:80;
   return {x:Math.round(p.x+d*Math.cos(a)),y:Math.round(p.y+d*Math.sin(a))}
 }
 function closest(list,p,max,filter=()=>true){
   let best;
   for(const t of list){
     if(Math.abs(t.x-p.x)>max||Math.abs(t.y-p.y)>max)continue;
     const d=dist(t,p);if(d<max&&filter(t)){max=d;best=t}
   }
   return best
 }
 function prompt(p,s,R,town,house){
   const z=s.saga;
   if(!z||p.dead||p.sleep||p.tram||p.cart!=null)return;
   if(p.cellar){
     const t=z.cellars[p.cellar-1];
     if(t&&p.y>t.y+45&&Math.abs(p.x-t.x)<63)return ['exit','Wyjdź z piwnicy'];
     return ['storage','Otwórz spiżarnię']
   }
   if(!surface(p)||R.below(p))return;
   const npc=occupant(p,town,z);
   if(npc>=0)return ['npc',people[npc][0]+' · porozmawiaj',npc];
   const clear=t=>R.clear(p,t,s)&&!house.blocked(p,t,s.build);
   if(closest(z.cellars,p,46,clear))return ['enter','Zejdź do piwnicy'];
   if(closest(z.tables,p,99,clear))return ['brew','Stół alchemiczny'];
   const cache=closest(z.ruins,p,99,t=>!t.open&&clear(t));
   if(cache)return ['loot',ruins[cache.kind]+' · przeszukaj'];
   const crop=closest(z.plants,p,81,t=>t.at<=s.time&&clear(t));
   if(crop)return ['pick','Zbierz · '+plants[crop.kind]]
 }
 const occupied=(s,p,r)=>!!s.saga&&[...s.saga.cellars,...s.saga.tables,...s.saga.trees].some(t=>dist(t,p)<r+t.r);
 function create({s,R,town,house,atBench,landscape,nodes,rng,spawn,damage,hurt,event,reward,move,camp}){
   const tell=(p,label,color='#ffdf86')=>event(p.x,p.y-22,'info',label,color,p.id);
   let z;
   const dry=(t,r)=>!landscape.water(t.x,t.y,r)&&!landscape.onBridge(t.x,t.y,r)&&!R.inYard(t,r+70)&&!R.inFort(t,r+65)&&!town.inside(t,r+120)&&!R.relief.reserved(t,r+35)&&!R.blocked(t,r,s);
   function init(saved){
     if(!s.expanded)return;
     for(const p of Object.values(s.players))profile(p);
     if(saved){s.saga=z=saved;return}
     z=s.saga={stage:0,paid:{},bosses:[],plants:[],ruins:[],trees:[],tables:[],cellars:[],hazards:[],wave:0,cycle:-1};
     const rand=rng(s.seed^0x9cebabb);
     const reserve=[...s.shrines,...s.passages,...s.caches,...s.outposts,...s.plus.villages,...s.plus.pens,...s.build,...s.plus.floors,...s.plus.routes.map(r=>r.top),...Object.values(s.players)];
     const free=(t,r)=>dry(t,r)&&reserve.every(a=>Math.abs(a.x-t.x)>r+420||dist(t,a)>r+(a.r||95)+40)&&
        !s.outposts.some(a=>dist(a,t)<r+380)&&!s.plus.villages.some(a=>dist(a,t)<r+360);
     const nearNode=(t,r)=>nodes.some(n=>Math.abs(n.x-t.x)<r+80&&s.patch[n.id]?.hp!==0&&dist(n,t)<r+n.r);
     const point=()=>({x:Math.round((rand()-.5)*11100),y:Math.round((rand()-.5)*11100)});
     for(let i=0;i<4;i++){
       let best,score=Infinity;
       for(let j=0;j<3200;j++){
         const t=point();
         if(landscape.biomes.at(t.x,t.y)!==bosses[i][1]||Math.hypot(t.x,t.y)<1750||!free(t,235))continue;
         const cost=nodes.reduce((n,a)=>n+(Math.abs(a.x-t.x)<290&&dist(t,a)<a.r+215?(a.type==='gold'?80:1):0),0);
         if(cost<score){score=cost;best=t}
         if(!cost||j>180&&best)break
       }
       if(!best)continue;
       for(const n of nodes)if(dist(n,best)<n.r+215)s.patch[n.id]={hp:0,cleared:true};
       const hp=[490,550,680,600][i];
       const anchor={...best,kind:i,r:240,dead:false};reserve.push(anchor);z.bosses.push(anchor);
       spawn(best.x,best.y);
       Object.assign(s.mobs.at(-1),{champion:i,r:44,hp,max:hp,cd:1,phase:0})
     }
     for(let j=0;j<20;j++){
       const kind=j%5;
       for(let k=0;k<220;k++){
         let t=point();
         if(kind===3){
           const river=landscape.streams[0],pt=river.path[Math.floor(rand()*river.path.length)];
           t={x:Math.round(pt.x+(river.radius+112)*(rand()<.5?1:-1)),y:Math.round(pt.y)};
           if(Math.max(Math.abs(t.x),Math.abs(t.y))>5700||!landscape.water(t.x,t.y,138))continue
         }
         if(Math.hypot(t.x,t.y)<950||!free(t,73)||nearNode(t,67))continue;
         const box={...t,r:180,kind,roll:Math.floor(rand()*100),open:false};z.ruins.push(box);reserve.push(box);break
       }
     }
     for(let i=0;i<1600&&z.plants.length<170;i++){
       const t=point();
       if(i<65){t.x=Math.round(t.x*.21);t.y=Math.round(t.y*.21)}
       if(Math.hypot(t.x,t.y)<485||!free(t,23)||nearNode(t,32)||z.plants.some(a=>dist(a,t)<124))continue;
       z.plants.push({...t,kind:z.plants.length%3,at:0})
     }
   }
   function command(p,cmd,say){
     if(!z||p.dead||p.tram||p.sleep||p.cart!=null)return false;
     const a=profile(p),[,k,raw,sub]=cmd.split(':'),i=Number(raw),j=Number(sub);
     const bad=t=>say(t,false),poor=()=>bad('Brakuje składników');
     const action=prompt(p,s,R,town,house)?.[0];
     if(p.cellar){
       const b=z.cellars[p.cellar-1];
       if(k==='exit'&&action==='exit'){
         delete p.cellar;delete p.deck;Object.assign(p,{x:b.x,y:b.y});return say('Parter')
       }
       if((k==='store'||k==='take')&&action==='storage'&&Number.isInteger(i)&&i>=0&&i<p.bag.length){
         const deposit=k==='store',from=deposit?p.bag:b.stock,to=deposit?b.stock:p.bag;
         const n=Math.min(from[i]||0,10);
         if(!n)return false;
         from[i]-=n;to[i]=(to[i]||0)+n;return true
       }
       return false
     }
     if(k==='enter'&&action==='enter'){
       if(p.riding||s.left)return bad('Zsiądź z konia i zakończ próbę');
       const t=closest(z.cellars,p,46,t=>R.clear(p,t,s)&&!house.blocked(p,t,s.build));
       p.cellar=z.cellars.indexOf(t)+1;p.deck=true;p.dash=0;p.block=false;p.float=null;
       p.x=t.x;p.y=t.y+80;return true
     }
     if(k==='pick'&&action==='pick'){
       const t=closest(z.plants,p,81,t=>t.at<=s.time&&R.clear(p,t,s)&&!house.blocked(p,t,s.build));
       t.at=s.time+150;
       if(t.kind===2&&!active(p,3,s.time))p.poison=s.time+5;
       add(p,['herb',25,'toxin'][t.kind],2);
       return say(['Rumianek · +2 zioła','+2 grzyby',p.poison>s.time?'Trucizna! +2 jagody':'Trujące jagody +2'][t.kind])
     }
     if(k==='loot'&&action==='loot'){
       const box=closest(z.ruins,p,99,t=>!t.open&&R.clear(p,t,s)&&!house.blocked(p,t,s.build));
       box.open=true;
       const n=4+box.roll%10;
       p.bag[3]+=n;p.bag[[0,5,18,6,20][box.kind]]+=2;
       a.potions[box.roll%5]++;a.bud++;
       if(box.kind===4)p.scrolls++;
       reward(p,12);
       return say('+'+n+' złota · mikstura · sadzonka'+(box.kind===4?' · zwój':''))
     }
     if(k==='build'&&Object.hasOwn(build,raw)){
       const t=site(p,raw),r=raw==='plant'?45:26;
       if(!surface(p)||R.below(p)||p.riding||Math.max(Math.abs(t.x),Math.abs(t.y))>5840||
          !dry(t,r)||R.restricted({...t,r})||occupied(s,t,r)||dist(t,camp)<r+35||!R.clear(p,t,s)||
          s.plus.floors.some(b=>b.stair&&dist(t,b)<r+32)||s.plus.pens.some(b=>dist(t,b)<r+140)||
          s.plus.routes.some(b=>dist(b.top,t)<r+52)||s.build.some(b=>!house.floor(b.mode)||raw==='plant'?
          house.edge(b.mode)?house.gap(t,b)<r:dist(t,b)<r+b.r||b.mode===24&&dist(t,house.foot(b))<r+35:false)||
          [...s.shrines,...s.passages,...s.caches,...z.ruins].some(b=>dist(t,b)<r+95)||
          nodes.some(b=>s.patch[b.id]?.hp!==0&&dist(t,b)<b.r+r+5)||house.blocked(p,t,s.build))return bad('Wybierz wolne pole na powierzchni');
       if(z.trees.length>=100&&raw==='plant'||raw!=='plant'&&z.tables.length+z.cellars.length>=60)return bad('Brak miejsca na kolejne obiekty');
       if(!pay(p,build[raw][1]))return poor();
       if(raw==='table')z.tables.push({...t,r});
       if(raw==='cellar')z.cellars.push({...t,r,stock:p.bag.map(()=>0)});
       if(raw==='plant')z.trees.push({...t,r,grown:s.time+105,hp:3,planted:true});
       return say(raw==='plant'?'Dąb wyrośnie za 105 s':build[raw][0]+' · gotowe')
     }
     if(k==='brew'||k==='drink'){
       if(!Number.isInteger(i)||!potions[i])return false;
       const [name,cost,seconds]=potions[i];
       if(k==='brew'){
         if(action!=='brew')return bad('Podejdź do stołu alchemicznego');
         if(!pay(p,cost))return poor();
         a.potions[i]++;return say('Uwarzono · '+name)
       }
       if(!a.potions[i]||!i&&p.hp>=100&&!(p.poison>s.time))return bad('Nie potrzebujesz teraz tej mikstury');
       if(!i){p.hp=Math.min(100,p.hp+50);p.poison=0}
       else{a.until[i]=s.time+seconds;if(i===3)p.poison=0}
       a.potions[i]--;return say(name+(seconds?' · '+seconds+' s':''))
     }
     const npc=occupant(p,town,z);
     if(k==='quest'&&npc===i&&people[i]){
       const q=a.quests[i],who=people[i];
       if(q===0||q===2){a.quests[i]++;return say('Zadanie · '+who[q?5:2])}
       if(q===1){
         if(!pay(p,who[4]))return poor();
         p.bag[3]+=12;a.bud+=2;a.quests[i]++;return say('+12 złota i 2 sadzonki')
       }
       if(q!==3||!z.bosses.some(t=>t.kind===i&&t.dead))return false;
       a.quests[i]=4;if(!p.inventory[37+i])a.cores[i]=true;p.scrolls++;p.bag[3]+=28;return say('+28 złota i zwój')
     }
     if(k==='donate'&&i===z.stage&&stages[i]&&town.inside(p)&&town.distance(p)<0){
       const goal=stages[i][2];let n=0;
       for(const [slot,amount] of Object.entries(goal)){
         const gift=Math.min(amount-(z.paid[slot]||0),p.bag[slot]);
         n+=gift;p.bag[slot]-=gift;z.paid[slot]=(z.paid[slot]||0)+gift
       }
       if(!n)return poor();
       if(!Object.entries(goal).every(([slot,v])=>z.paid[slot]>=v))return say('Przekazano zapasy · '+n);
       z.stage++;z.paid={};
       event(R.village.x,R.village.y,'level','Wioska · '+stages[i][0],'#ffda67');return true
     }
     if(k==='buy'&&i===npc&&Number.isInteger(j)){
       const store=i===2?0:i===1?1:-1,offer=shops[store]?.[j];
       if(!offer||z.stage<=store||!pay(p,{3:offer[1]}))return poor();
       if(offer[2]==='heal')a.potions[0]++;else add(p,offer[2],offer[3]);
       return say(offer[0])
     }
     if(k==='forge'&&npc===2&&z.stage>=1&&Number.isInteger(i)&&legends[i]){
       if(!a.cores[i]||p.inventory[37+i]||!pay(p,{5:4,4:2}))return poor();
       a.cores[i]=false;p.inventory[37+i]=1;
       return say(legends[i].name+' · przypisz do paska w plecaku')
     }
     if((k==='armor'||k==='equip')&&Number.isInteger(i)&&sets[i]&&Number.isInteger(j)&&slots[j]){
       if(k==='armor'){
         if(!atBench(p,s)&&!(npc===2&&z.stage>=1))return bad('Podejdź do warsztatu lub kuźni');
         if(a.owned[i]&(1<<j))return false;
         if(!pay(p,armorCost(i,j)))return poor();
         a.owned[i]|=1<<j
       }
       if(!(a.owned[i]&(1<<j)))return false;
       const on=a.worn[j]!==i;
       a.worn[j]=on?i:null;
       if(on&&legacy[j]){
         p.unequipped??=[];
         if(p.inventory[legacy[j]]&&!p.unequipped.includes(legacy[j]))p.unequipped.push(legacy[j])
       }
       return say((on?'Założono · ':'Zdjęto · ')+slots[j])
     }
     return false
   }
   function chop(p,t){
     if(t.grown>s.time||!t.hp)return;
     t.hp--;p.wood+=5;p.bag[0]+=5;
     if(!t.hp){profile(p).bud+=2;p.bag[16]++;z.trees.splice(z.trees.indexOf(t),1)}
     sayWood(p,t)
   }
   function sayWood(p,t){event(t.x,t.y,'wood',t.hp?'+5 drewna':'+5 drewna i 2 sadzonki','#ffdb87',p.id)}
   function cellarMove(p,dt,u){
     const t=z.cellars[p.cellar-1],len=Math.max(1,Math.hypot(u.x||0,u.y||0));
     p.x=Math.min(t.x+143,Math.max(t.x-143,p.x+(u.x||0)*dt*180/len));
     p.y=Math.min(t.y+98,Math.max(t.y-90,p.y+(u.y||0)*dt*180/len));
     if(u.x||u.y)p.walk+=dt*12;
     u.buy=u.dodge=u.tap=u.use=u.raid=false
   }
   function drop(m,p){
     if(!z)return false;
     if(m.blood){p.bag[3]+=2;reward(p,10);return true}
     if(m.champion==null)return false;
     const i=m.champion,anchor=z.bosses.find(t=>t.kind===i);
     if(!anchor||anchor.dead)return true;
     anchor.dead=true;
     for(const a of Object.values(s.players)){
       if(a!==p&&(a.dead||!R.same(a,m)||dist(a,m)>675))continue;
       profile(a).cores[i]=true;a.bag[3]+=22;a.scrolls++;reward(a,110);
       event(a.x,a.y,'level',bosses[i][4]+' · +22 złota i zwój','#ffe382',a.id)
     }
     return true
   }
   function strike(p,t,k){
     if(k===37&&t.raid!==undefined&&t.species!=='deer'&&t.species!=='hare')p.hp=Math.min(100,p.hp+6);
     if(k===38){
       const other=closest(s.mobs,t,185,m=>m!==t&&m.hp>0&&m.species!=='deer'&&m.species!=='hare'&&R.same(m,t)&&R.clear(t,m,s)&&!house.blocked(t,m,s.build)&&!town.cuts(t,m));
       if(other){
         event(t.x,t.y,'spark','','#a0f4ff');Object.assign(s.events.at(-1),{tx:other.x,ty:other.y});
         hurt(other,25,p)
       }
     }
     if(k===39&&!(t.frostUntil>s.time)){
       t.stunnedUntil=s.time+(t.champion!=null||t.lord||t.dragon||t.golem||t.queen ? .45 : 1.75);
       t.frostUntil=s.time+3
     }
     if(k===40){t.venom=s.time+4.1;t.poisoner=p.id;t.tock??=s.time+1}
   }
   function monster(m,live,dt,tactics){
     const i=m.champion,home={x:m.homeX,y:m.homeY};
     const can=p=>!p.dead&&R.same(p,m)&&!town.inside(p)&&!R.relief.crosses(m,p);
     const target=closest(live,m,650,p=>can(p)&&dist(home,p)<770);
     function hit(p,n){if(can(p)&&R.clear(m,p,s,3)&&!house.blocked(m,p,s.build))damage(p,n,m)}
     if(m.rush>0){
       m.rush-=dt;move(m,dt*515*Math.cos(m.angle),dt*515*Math.sin(m.angle));
       for(const p of live)if(dist(p,m)<74)hit(p,31);
       return
     }
     if(m.castAt){
       if(s.time<m.castAt)return;
       delete m.castAt;
       if(i===0){
         for(const p of live)if(dist(p,m)<151)hit(p,27);
         z.hazards.push({x:m.x,y:m.y,r:185,at:s.time+.64,end:s.time+.83,kind:0})
       }else if(i===1){
         for(const [x,y] of [[0,0],[106,-64],[-105,61]])z.hazards.push({x:m.tx+x,y:m.ty+y,r:83,at:s.time+.42,end:s.time+5,kind:1})
       }else if(i===2){
         for(const a of [m.angle-.4,m.angle,m.angle+.4])for(let n=1;n<=6;n++)
           z.hazards.push({x:m.x+Math.cos(a)*76*n,y:m.y+Math.sin(a)*76*n,r:47,at:s.time+n*.104,end:s.time+n*.104+.23,kind:2})
       }else m.rush=.53;
       m.cd=m.hp<m.max*.4?1.12:1.85;return
     }
     const to=target||home,d=dist(m,to);
     if(!target&&d<25)return;
     m.angle=Math.atan2(to.y-m.y,to.x-m.x);
     if(target&&m.cd<=0&&d<[132,355,410,295][i]&&tactics.canSee(m,target)){
       m.castAt=s.time+[.71,.69,.78,.62][i];m.tx=target.x;m.ty=target.y;
       event(m.x,m.y,'windup');return
     }
     if(d>75)tactics.approach(m,to,dt*[135,97,103,158][i])
   }
   function wave(players){
     const bases=s.build.filter(t=>t.hp>0&&[12,24,16,5,4].includes(t.mode));
     const goals=[];
     for(const p of players){
       const b=bases.find(t=>t.owner===p.id);
       const goal=b||(!p.dead&&!p.cave&&!p.deck&&!R.below(p)&&!town.inside(p)?p:null);
       if(goal&&!goals.some(t=>dist(t,goal)<420))goals.push(goal)
     }
     for(const goal of goals){
       const n=Math.max(3,Math.floor((7+z.wave*2)/Math.sqrt(goals.length)));
       for(let j=0;j<n;j++){
         for(let k=0;k<12;k++){
           const a=j*6.283/n+z.wave*.7+k*.27,d=410+k*14;
           const x=goal.x+Math.cos(a)*d,y=goal.y+Math.sin(a)*d;
           if(Math.max(Math.abs(x),Math.abs(y))>5800||!dry({x,y},26)||s.build.some(t=>dist(t,{x,y})<t.r+48))continue;
           spawn(x,y);const m=s.mobs.at(-1);
           Object.assign(m,{blood:true,hp:65,max:65,anger:120,base:goal.owner?goal.id:null});move(m,0,0);break
         }
       }
       event(goal.x,goal.y,'level','Krwawy księżyc · fala '+(z.wave+1),'#ff8368')
     }
   }
   function invader(m,live,dt,tactics){
     let target=closest(live,m,360,p=>R.same(m,p)&&!town.inside(p));
     const base=s.build.find(b=>b.hp>0&&b.id===m.base);
     const near=closest(s.build,m,92,b=>b.hp>0&&!house.floor(b.mode)&&b.mode!==17);
     target=near||target||base||closest(live,m,1300,p=>R.same(m,p)&&!town.inside(p));
     if(!target)return;
     m.angle=Math.atan2(target.y-m.y,target.x-m.x);
     const gap=house.edge(target.mode)?house.gap(m,target):dist(m,target)-(target.r||20);
     if(gap<53&&!house.blocked(m,target,s.build)&&R.clear(m,target,s)){
       if(m.cd<=0){m.cd=1.28;damage(target,target.owner?14:16,m);if(target.mode===3&&(s.players[target.owner]||live[0]))hurt(m,27,s.players[target.owner]||live[0])}
     }else tactics.approach(m,target,dt*135)
   }
   function tick(players){
     if(!z)return;
     const cycle=Math.floor(s.time/300);
     if(z.cycle!==cycle){z.cycle=cycle;z.wave=0}
     if(moon(s.time)){
       if(z.wave<2&&s.time%300>=190+z.wave*41){wave(players);z.wave++}
     }else if(z.wave){s.mobs=s.mobs.filter(m=>!m.blood);z.wave=0}
     if(z.hazards.length)z.hazards=z.hazards.filter(t=>s.time<t.end);
     for(const p of players){
       if(p.dead||p.cellar)continue;
       for(const t of z.hazards){
         if(t.at>s.time||!R.same(t,p)||dist(t,p)>t.r||!R.clear(t,p,s)||house.blocked(t,p,s.build))continue;
         if(t.kind===2)p.chilled=s.time+2.6;
         if(t.kind===1){
           if(active(p,3,s.time))continue;
           p.poison=s.time+3;
           if(p.nextSlime>s.time)continue;
           p.nextSlime=s.time+.85
         }
         damage(p,[25,8,18][t.kind],t)
       }
       if(p.poison>s.time&&!(p.poisonTick>s.time)&&!active(p,3,s.time)){
         p.poisonTick=s.time+1;damage(p,5)
       }
     }
   }
   return {init,command,chop,cellarMove,drop,strike,monster,invader,tick}
 }
 return {create,profile,bosses,legends,people,stages,shops,goods,plants,ruins,potions,slots,sets,armorCost,build,legacy,moon,warning,active,full,speed,power,protect,occupant,site,closest,prompt,occupied,count,afford}
})();
module.exports=Saga;
