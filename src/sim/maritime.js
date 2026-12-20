'use strict';
const {dist,clamp}=require('./math.js');
const farm=require('../farm.js');
const trail=require('../trail.js');
const boarding=require('./boarding.js');
const gear={
  shovel:[6,1,'Łopata','Wykop skarb oznaczony krzyżykiem'],
  plating:[12,3,'Poszycie','+50 wytrzymałości kadłuba'],
  barb:[8,2,'Harpun z zadziorem','+18 obrażeń na wodzie'],
  blade:[0,3,'Obsydianowy grot','+16 obrażeń na morzu i wyspach · 3 obsydiany'],
  bell:[0,2,'Dzwon nurkowy','+16 s tlenu · 2 perły']
};
const rooms={
  cave:[[-235,-124,'ore'],[178,96,'ore'],[253,-125,'ore'],[-65,-197,'vein']],
  reef:[[-225,65,'shell'],[225,-90,'shell'],[65,-185,'shell'],[-145,-139,'idol']]
};
const rocks=[[-114,58,47],[106,-51,54],[-152,-98,31],[235,2,34],[0,-76,38]];
const kinds={camp:'Splądruj obóz',temple:'Zbadaj runy',cave:'Wejdź do groty',banana:'Zerwij banany',palm:'Zbierz kokosy',coconut:'Zbierz kokosy',cache:'Wykop skarb',volcano:'Odłup obsydian'};
function log(p){
  return p.logbook??={seen:[],fog:{},gems:[0,0,0,0,0],maps:[],found:[],loot:[],fish:[0,0,0]}
}
function fleet(s){
  return s.fleet??={piers:[],taken:{},units:[],visited:[],rounds:[],corsairs:[],marks:[]}
}
function inReach(list,p,r,valid=()=>true){
  let q;
  for(const t of list){
    const d=dist(t,p);
    if(d<r&&valid(t)){q=t;r=d}
  }
  return q
}
const roomKey=(q,i)=>q.kind+q.id+'_'+i;
function chamber(q){
  const flip=q.id%2?-1:1,tilt=q.id%3===2?-1:1;
  return {loot:rooms[q.kind].map(([x,y,k])=>[x*flip,y*tilt,k]),
    stones:rocks.map(([x,y,r])=>[x*flip,y*tilt,r])}
}
function findPickup(q,s){
  return chamber(q).loot.findIndex(([x,y],i)=>!s.fleet?.taken[roomKey(q,i)]&&Math.hypot(q.x-x,q.y-y)<71)
}
function roomMove(p,u,dt,s,damage){
  const q=p.roomSea,x=u.x||0,y=u.y||0,step=dt*(q.kind==='reef'?142:212)/Math.max(1,Math.hypot(x,y));
  q.x+=x*step;q.y+=y*step;
  for(const [a,b,r] of chamber(q).stones){
    const d=Math.hypot(q.x-a,q.y-b),angle=Math.atan2(q.y-b,q.x-a);
    if(d<r+18){q.x=a+Math.cos(angle)*(r+18);q.y=b+Math.sin(angle)*(r+18)}
  }
  const k=Math.max(1,Math.hypot(q.x/335,q.y/230));
  q.x/=k;q.y/=k;p.walk=x||y?p.walk+dt*10:0;
  if(q.kind==='cave'&&(u.tap||u.fire)&&p.cd<=0){
    p.swing=.25;p.cd=.32;
    const target=inReach(s.fleet.guards||[],q,113,t=>t.hp>0&&t.den===q.id&&
      (dist(q,t)<31||Math.cos(Math.atan2(t.y-q.y,t.x-q.x)-p.angle)>.13));
    if(target){
      target.hp=Math.max(0,target.hp-(p.logbook.blade?44:28));target.flinch=s.time+.16;
      if(!target.hp){p.kills++;p.bag[6]+=2}
    }
  }
  if(q.kind==='reef'&&(q.air-=dt)<=0){delete p.roomSea;damage(p,24)}
  u.tap=u.dodge=u.use=u.eat=false;
}
function sequence(q){
  return [q.isle%3,(q.isle+2)%3,(q.isle+1)%3]
}
const runes=['Słońce','Fala','Księżyc'];
function options(sea,p,s){
  if(!sea.coastal(p)||p.dead||p.sleep||p.riding||p.tram||p.cart!=null)return [];
  const out=[],add=(cmd,name,t)=>out.push(['nav:'+cmd,name,t]),z=p.logbook,a=s.fleet;
  const clash=boarding.status(s,p);
  if(clash?.raid){
    add('repel',!clash.ready?'Odnowienie cięcia…':clash.counter?'Kontruj!':'Uderz pirata');
    return out
  }
  if(p.aboard){add('leave','Opuść okręt');return out}
  if(p.roomSea){
    const q=p.roomSea,i=findPickup(q,s);
    if(i>=0)add('gather',({ore:'Wydobądź mitryl',vein:'Wydobądź obsydian',shell:'Zbierz perłę',idol:'Przeszukaj zatopione ruiny'})[rooms[q.kind][i][2]]);
    add('exit',q.kind==='reef'?'Wynurz się':'Wyjdź z groty');
    return out
  }
  const b=sea.nearest(p);
  if(p.catchAt)add('fish',s.time>=p.catchAt?'Bierze! Wyciągnij':'Czekaj na branie…');
  if(p.sailing){
    const w=inReach(sea.wrecks,p,142,t=>!z?.loot.includes('w'+t.id));
    if(w)add('wreck','Przeszukaj wrak',w);
    const reef=inReach(sea.dives,p,160);
    if(reef)add('dive','Zanurkuj na rafie',reef);
  }else if(!sea.away(p)){
    const bottle=inReach(sea.bottles,p,95,t=>!z?.maps.includes(t.id));
    if(bottle)add('bottle','Wyjmij mapę z butelki',bottle);
  }else if(b){
    const buried=inReach(sea.buried,p,74,t=>z?.maps.includes(sea.buried.indexOf(t))&&!z.found.includes(sea.buried.indexOf(t)));
    if(buried)add('dig','Wykop skarb · łopata',buried);
    for(const t of sea.sites){
      if(t.isle!==b.t.id||!kinds[t.kind]||t.kind==='cache'||dist(p,t)>(t.kind==='volcano'?137:88))continue;
      if(a?.taken['s'+t.id]>s.time||z?.loot.includes('s'+t.id))continue;
      add('site'+t.id,kinds[t.kind],t)
    }
  }
  if(sea.prompt(p)?.[0]!=='sea:chest'){
    const captain=inReach(Object.values(s.players),p,177,q=>q!==p&&!q.dead&&q.sailing&&q.vessel>=4&&!q.roomSea);
    if(captain)add('crew','Wejdź na pokład okrętu',captain)
  }
  if(!p.catchAt&&p.rod&&trail.sound(p,'rod')&&(p.sailing||b?.edge>=-100||Math.abs(p.y-sea.shore(p.x))<105))add('fish','Zarzuć wędkę');
  return out
}
function discover(sea,p,s,event){
  const z=log(p);
  const x=Math.floor((p.x+6000)/400),y=Math.floor((p.y-5500)/400);
  const stamp=y*32+x;
  if(z.cell===stamp&&z.seen.length===sea.islands.length)return;
  const changed=z.cell!==stamp;
  z.cell=stamp;
  if(changed)for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
    if(i*i+j*j<=5&&x+i>=0&&x+i<30&&y+j>=0&&y+j<10)z.fog[(y+j)*32+x+i]=1;
  }
  for(const t of sea.islands){
    if(z.seen.includes(t.id)||dist(p,t)>t.bound+590)continue;
    const d=dist(p,t)-sea.radius(t,Math.atan2(p.y-t.y,p.x-t.x));
    if(d<590){
      z.seen.push(t.id);
      if(!p.islandLoot?.includes(t.id))event(p.x,p.y-45,'discovery','Odkryto · '+t.name,'#ffe196',p.id);
    }
  }
}
function createVoyages(sea,{s,rnd,event},reward,damage,journey){
 function command(p,cmd,say){
   if(!sea.coastal(p)||p.riding||p.dead||p.tram||p.cart!=null||p.sleep)return false;
   const z=log(p),a=fleet(s),b=sea.nearest(p),land=!p.sailing&&!p.aboard&&!p.roomSea;
   const fail=text=>say(text,false);
   const pay=(wood,iron)=>{
     if(p.bag[0]<wood||p.bag[5]<iron)return false;
     p.bag[0]-=wood;p.bag[5]-=iron;return true
   };
   const task=options(sea,p,s).find(o=>o[0]===cmd),t=task?.[2];
   const k=cmd.slice(4);
   if(p.roomSea){
     if(k==='exit'){delete p.roomSea;return say('Powrót na powierzchnię')}
     if(k!=='gather')return false;
     const q=p.roomSea,i=findPickup(q,s);
     if(i<0)return false;
     a.taken[roomKey(q,i)]=1;reward(p,15);
     switch(rooms[q.kind][i][2]){
       case 'ore':p.bag[20]+=3;return say('+3 mitrylu');
       case 'vein':z.gems[1]+=2;return say('+2 obsydianu');
       case 'shell':z.gems[0]++;return say('+1 perła');
       case 'idol':p.bag[3]+=15;p.scrolls++;return say('Zatopione ruiny · +15 złota i zwój')
     }
   }
   if(k==='leave'&&p.aboard){
     const q=s.players[p.aboard];
     if(q?.sailing&&sea.prompt(q)?.[0]!=='sea:land')return fail('Podpłyńcie do brzegu');
     delete p.aboard;
     if(!q){p.x=sea.port.x;p.y=sea.port.y}
     else if(q.sailing){
       p.x=q.x;p.y=q.y;p.sailing=true;sea.command(p,'sea:land',reward,say);
       if(sea.away(p)&&!p.boat){p.boat=true;p.vessel=0;p.hull=65;say('Na brzeg dotarłeś tratwą')}
     }
     return true
   }
   if(p.aboard)return false;
   if(k==='crew'&&t){
     if(Object.values(s.players).filter(q=>q.aboard===t.id).length>=2)return fail('Załoga w komplecie');
     if(Object.values(s.players).some(q=>q.aboard===p.id))return fail('Najpierw wysadź załogę');
     p.aboard=t.id;delete p.sailing;delete p.course;delete p.catchAt;p.dash=0;p.block=false;
     return say('Jesteś kanonierem · celuj i strzelaj LPM')
   }
   if(k==='pier'){
     if(!land||!b||b.edge< -115||a.piers.some(t=>dist(t,p)<230)||s.build.some(t=>dist(t,p)<85))return fail('Znajdź wolny brzeg wyspy');
     if(!pay(18,0))return fail('Potrzeba 18 drewna');
     const d=sea.radius(b.t,b.angle);
     a.piers.push({...sea.point(b.t,b.angle,d-24),angle:b.angle,isle:b.t.id});
     return say('Przystań gotowa · przybij tu, aby zacumować')
   }
   if(/^ship[0-5]$/.test(k)){
     const n=Number(k.at(-1)),v=sea.vessels[n];
     if(!land||!['shipyard','sea:launch'].includes(sea.prompt(p)?.[0]))return fail('Podejdź do brzegu');
     if(p.boat&&n<=(p.vessel??1))return fail('Masz już jednostkę tej klasy lub lepszą');
     if(n===5&&!z.gems[2])return fail('Pokonaj Krakena');
     if(!pay(v.wood,v.iron))return fail('Za mało drewna lub żelaza');
     if(n===5)z.gems[2]--;
     p.vessel=n;p.boat=true;p.hull=sea.maxHull(p);delete p.moor;
     if(n>=3)p.hold??={id:999999999,store:Array(farm.slots).fill(0)};
     return sea.command(p,'sea:launch',reward,say)
   }
   if(Object.hasOwn(gear,k)){
     if(!land||z[k]||k==='plating'&&!p.boat)return false;
     if(k==='blade'&&z.gems[1]<3||k==='bell'&&z.gems[0]<2)return fail('Brak skarbów morskich');
     if(!pay(gear[k][0],gear[k][1]))return fail('Brak materiałów');
     if(k==='blade')z.gems[1]-=3;
     if(k==='bell')z.gems[0]-=2;
     if(k==='plating'){p.plating=true;p.hull+=50}
     z[k]=true;return say(gear[k][2]+' · gotowe')
   }
   if(/^rune[012]$/.test(k)){
     const temple=options(sea,p,s).find(o=>o[2]?.kind==='temple')?.[2];
     if(!temple)return false;
     if(z.temple!==temple.id){z.temple=temple.id;z.progress=0}
     if(sequence(temple)[z.progress]!==Number(k.at(-1))){
       z.progress=0;damage(p,13);return fail('Pułapka! Ułóż runy od początku')
     }
     if(++z.progress<3)return say('Runa · '+z.progress+' / 3');
     z.loot.push('s'+temple.id);z.progress=0;
     const gem=temple.isle===1?3:4;z.gems[gem]=1;
     reward(p,95);return say(sea.gems[gem]+' · '+(gem===3?'więcej tlenu':'odporność na sztorm'))
   }
   if(!task)return false;
   if(k==='bottle'){z.maps.push(t.id);return say('Mapa skarbu · wybierz krzyżyk pod Tab')}
   if(k==='dig'){
     if(!z.shovel)return fail('Zrób łopatę w stoczni · F na wybrzeżu');
     z.found.push(sea.buried.indexOf(t));p.bag[3]+=34;p.scrolls+=2;z.gems[0]++;
     reward(p,65);return say('Wykopany skarb · 34 złota, 2 zwoje i perła')
   }
   if(k==='dive'||t?.kind==='cave'){
     if(p.sailing&&Object.values(s.players).some(q=>q.aboard===p.id))return fail('Najpierw wysadź załogę');
     const reef=k==='dive';
     if(!reef){
       a.guards??=[];
       if(!a.guards.some(g=>g.den===t.id)){
         for(const d of [-1,1])a.guards.push({x:d*173,y:-82,den:t.id,hp:56,angle:0,next:s.time+1})
       }
     }
     p.roomSea={kind:reef?'reef':'cave',id:t.id,x:0,y:111,air:18+(z.bell?16:0)+8*z.gems[3]};
     p.dash=0;p.block=false;delete p.catchAt;
     return say('Poruszaj się i zbieraj skarby · E')
   }
   if(k==='wreck'){
     z.loot.push('w'+t.id);p.bag[0]+=14;p.bag[5]+=3;p.bag[3]+=7;
     reward(p,32);return say('Wrak · 14 drewna, 3 żelaza i 7 złota')
   }
   if(k==='fish'){
     if(!p.catchAt){p.catchAt=s.time+1.5+rnd()*2.2;return say('Czekaj na branie…')}
     const delay=s.time-p.catchAt;delete p.catchAt;
     if(delay<0||delay>1.8)return fail('Ryba uciekła');
     const i=Math.floor(rnd()*3);
     z.fish[i]++;p.bag[8]+=i+1;p.bag[3]+=2*i;
     journey.wear(p,'rod');reward(p,10);return say(sea.fish[i]+' · +'+(1+i)+' ryb, +'+2*i+' złota')
   }
   if(t.kind==='camp'){
     if(!a.visited.includes(t.isle)||a.units.some(q=>q.isle===t.isle&&q.hp>0&&q.pirate))return fail('Najpierw pokonaj piratów');
     p.bag[3]+=26;p.bag[5]+=6;p.scrolls++;z.loot.push('s'+t.id);reward(p,58);
     return say('Łup piratów · 26 złota, 6 żelaza i zwój')
   }
   if(t.kind==='temple')return fail('Ułóż runy w dzienniku morskim');
   if(t.kind==='volcano'){
     z.gems[1]+=3;z.loot.push('s'+t.id);reward(p,25);return say('+3 obsydianu')
   }
   a.taken['s'+t.id]=s.time+105;
   p.satiety=Math.min(100,p.satiety+32);p.hp=Math.min(100,p.hp+8);p.bag[0]+=5;
   return say((t.kind==='banana'?'Banany':'Kokosy')+' · +32 sytości i 5 drewna')
 }
 return command
}
function validateVoyage(sea,state){
 const f=state.fleet;
 const valid=(ok)=>{if(!ok)throw Error('Nieprawidłowy zapis wyprawy morskiej')};
 const count=n=>Number.isSafeInteger(n)&&n>=0;
 const point=t=>t&&Number.isFinite(t.x)&&Number.isFinite(t.y);
 const ids=(list,n)=>Array.isArray(list)&&list.length<=n&&list.every(i=>count(i)&&i<n)&&new Set(list).size===list.length;
 const points=(a,max)=>Array.isArray(a)&&a.length<=max&&a.every(point);
 if(f){
   valid(sea&&points(f.piers,500)&&points(f.units,80)&&points(f.corsairs,sea.routes.length)&&
     points(f.marks,16)&&points(f.rounds,256)&&points(f.guards||[],16)&&ids(f.visited,10));
   valid(boarding.valid(state));
   valid(f.taken&&typeof f.taken==='object'&&Object.values(f.taken).every(Number.isFinite));
   valid(f.piers.every(t=>count(t.isle)&&t.isle<10&&Number.isFinite(t.angle)));
   valid(f.units.every(t=>['crab','turtle','snake','sabre','crossbow'].includes(t.kind)&&count(t.hp)&&t.hp<=t.max));
   valid(!f.boss||point(f.boss)&&count(f.boss.hp)&&f.boss.hp<=1200);
   valid(!f.surge||Array.isArray(f.surge.hits)&&Number.isFinite(f.surge.at));
   valid(!f.vortex||point(f.vortex)&&f.vortex.r===195)
 }
 for(const p of Object.values(state.players)){
   const z=p.logbook,q=p.roomSea;
   if(z){
     valid(sea&&ids(z.seen,10)&&ids(z.maps,sea.buried.length)&&ids(z.found,sea.buried.length)&&z.found.every(i=>z.maps.includes(i)));
     valid(Array.isArray(z.gems)&&z.gems.length===5&&z.gems.every(count)&&Array.isArray(z.fish)&&z.fish.length===3&&z.fish.every(count));
     valid(Array.isArray(z.loot)&&z.loot.every(k=>/^[sw][0-9]+$/.test(k))&&z.fog&&typeof z.fog==='object');
   }
   if(q){
     valid(f&&z&&point(q)&&Math.hypot(q.x/335,q.y/230)<1.001&&Number.isFinite(q.air)&&q.air>0&&q.air<=42);
     const reef=q.kind==='reef';
     const entry=reef?sea.dives[q.id]:sea.dens.find(t=>t.id===q.id);
     valid((reef||q.kind==='cave')&&reef===!!p.sailing&&entry&&dist(entry,p)<=(reef?160:88))
   }
   if(p.moor)valid(point(p.moor)&&f?.piers.some(q=>dist(q,p.moor)<1&&q.isle===p.moor.isle));
   if(p.hold)valid(p.hold.id===999999999&&Array.isArray(p.hold.store)&&p.hold.store.length===farm.slots&&p.hold.store.every(count));
   if(p.aboard)valid(p.aboard!==p.id&&state.players[p.aboard]?.sailing)
 }
}
module.exports={boarding,validateVoyage,gear,chamber,rooms,rocks,runes,sequence,options,log,fleet,discover,roomMove,findPickup,roomKey,createVoyages,inReach};
