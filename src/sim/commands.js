'use strict';
const skills = require('../skills.js');
const sagaRules = require('../saga.js');
const trail = require('../trail.js');
const house = require('../house.js');
const farm = require('../farm.js');
const inventoryGrid = require('../inventory.js');
const { dist } = require('./math.js');

function createCommands(map, session, { catalog, sites, construction, journey, extra, saga, storage, reward, craft, damage }) {
 const { R, town, trading, landscape } = map;
 const { water, biomes } = landscape;
 const { s, nodes, rnd, nextId, event } = session;
 const { items, belt, cleanBelt, pickPower, technology, atBench, tasks, taskProgress, gear, caches } = catalog;
 const { bedtime, warmAt, station, nearChest, nearWolf, fishingSpot, nearCache, nearPurse } = sites;
 const { preview, homeSite } = construction;
 const { stashAction } = storage;
 const voyage=map.sea&&map.sea.nav.createVoyages(map.sea,session,reward,damage,journey);

 function intent(p,cmd){
   const ok=performIntent(p,cmd);
   if(ok)cleanBelt(p);
   return ok
 }
 function performIntent(p,cmd){
   if(!p||p.dead||typeof cmd!=='string')return false;
   const say=(text,ok=true)=>{event(p.x,p.y,'info',text,ok?'#c6ff98':'#ffe398',p.id);return ok};
   const fail=text=>say(text,false);
   const pay=cost=>{
     if(cost.some((v,i)=>(p.bag[i]||0)<v))return false;
     cost.forEach((v,i)=>p.bag[i]-=v);return true
   };
   if(cmd==='nav:repel')return session.navy?.deck.repel(p)??false;
   if(p.deckRaid||p.aboard&&s.players[p.aboard]?.deckRaid){
     if(cmd.startsWith('nav:')||cmd.startsWith('sea:'))return fail('Najpierw odeprzyj abordaż · E')
   }
   if(cmd.startsWith('nav:'))return voyage?.(p,cmd,say)??false;
   if(p.roomSea||p.aboard)return false;
   if(cmd.startsWith('skill:')){
     const node=skills.learn(p,cmd.slice(6));
     if(!node)return false;
     event(p.x,p.y,'level',node.name,'#ffde81',p.id);
     return true
   }
   if(cmd.startsWith('sea:')){
     const ok=map.sea?.command(p,cmd,reward,say)??false;
     if(ok&&cmd==='sea:land'){
       const pier=s.fleet?.piers.find(t=>dist(t,p)<115);
       if(pier){p.moor={...pier};say('Zacumowano przy pomoście')}
     }
     return ok
   }
   if(map.sea?.away(p)&&!p.sailing&&!/^(house:|home$|sleep$|wake$|chest$|bed$|well$|plant:|water:|harvest:|well:|pump:|fertilize:|replant:|cook|make:|tagChest:|fileChest:|supply:|put|get|meal:|sortBag$|packLook$|axe$|eat|quick:|belt:|clearSlot:|wear:|move:|snack:|signal:|take:|drop:|recover:|rod$|torch$|pick$|mend:|temper:|service:)/.test(cmd))return false;
   if(p.sailing&&!/^(eat\d+$|quick:|belt:|clearSlot:|wear:|move:|snack:|signal:|take:|drop:|recover:)/.test(cmd))return false;
   if(cmd.startsWith('saga:'))return saga.command(p,cmd,say);
   if(p.cellar)return false;
   if(cmd.startsWith('ext:'))return extra.command(p,cmd,(label,ok)=>{
     s.events=s.events.filter(e=>e.type!=='info'||e.to!==p.id);
     return say(label,ok)
   });
   if(p.tram||p.deck&&!/^(belt:|clearSlot:|wear:|snack:|quick:|axe$|signal:)/.test(cmd))return false;
   if(/^(take|wear|toss|drop|belt|clearSlot):/.test(cmd))return stashAction(p,cmd);
   if(/^(mend:|service:|temper:|ride$|whistle$|board:|call:|brake$|bridle$|recall$|plunder$|hoard$)/.test(cmd))return journey.command(p,cmd);
   if(cmd.startsWith('seal:')){
     const t=nearCache(p,s);
     if(!t||cmd!=='seal:'+t.id+':'+t.code)return false;
     (p.seals??=[]).push(t.id);
     for(const [slot,n] of caches[t.id].loot)p.bag[slot]+=n;
     if(p.seals.length===4)p.scrolls+=2;
     reward(p,35);
     event(t.x,t.y,'chest','Pieczęcie · '+p.seals.length+' / 4','#ffde81',p.id);
     return true
   }
   if(cmd==='signal:rally'||cmd==='signal:danger'){
     if(p.signal?.until>s.time+42)return false;
     const kind=cmd.slice(7);
     p.signal={x:p.x,y:p.y,cave:p.cave,kind,until:s.time+45,serial:nextId()};
     event(p.x,p.y,'signal',p.name+' · '+(kind==='rally'?'Zbiórka':'Zagrożenie'),kind==='rally'?'#78f4ff':'#ff9674');
     return true
   }
   if(cmd.startsWith('recover:')){
      const purse=nearPurse(p,s);
      if(!purse||cmd!=='recover:'+purse.id)return false;
      p.purses.splice(p.purses.indexOf(purse),1);
      p.bag[3]+=purse.n;
      return say('Odzyskano '+purse.n+' złota')
    }
   if(cmd==='wake'){delete p.sleep;return true}
   if(p.sleep)return false;
   if(cmd==='sleep'){
     if(s.expanded&&(sagaRules.moon(s.time)||sagaRules.warning(s.time)))return fail('Krwawy księżyc · broń bazy do świtu');
     if(!bedtime(s.time))return fail('Możesz zasnąć od zmierzchu');
     const bed=station(p,s,p.angle);
     if(!bed||bed.mode!==24)return fail('Podejdź do łóżka');
     if(p.riding)return fail('Najpierw zsiądź z konia');
     if(s.left)return fail('Najpierw ukończ próbę kapliczki');
     if(Object.values(s.players).some(a=>a.sleep?.bed===bed.id))return fail('Łóżko jest zajęte');
     p.sleep={bed:bed.id,since:s.time};p.home=bed.id;
     p.dash=0;p.block=false;p.walk=0;p.float=null;
     return true
   }
   if(cmd==='packLook'){p.packVisible=p.packVisible===false;return true}
   if(cmd==='home'){
     const bed=station(p,s,p.angle);
     if(!bed||bed.mode!==24)return fail('Podejdź do łóżka');
     p.home=bed.id;return say('Tu się odrodzisz')
   }
   if(cmd.startsWith('house:')){
     const parts=/^house:(\d{2}):(-?\d{1,4}):(-?\d{1,4})(?::([0-3]))?$/.exec(cmd);
     if(!parts)return false;
     const mode=+parts[1],x=+parts[2],y=+parts[3];
     if(!house.isPart(mode)||mode!==24&&parts[4]!=null)return false;
     const o=homeSite(p,mode,x,y,s,nodes,Number(parts[4]||0));
     if(!o.ok||o.x!==x||o.y!==y)return fail(o.reason||'Tu nie można budować');
     if(!pay(items[mode].cost))return fail('Brak surowców');
     s.build.push({x,y,r:o.r,mode,...(mode===24?{dir:o.dir}:{}),hp:items[mode].hp,owner:p.id,id:nextId()});
     p.built++;event(x,y,'build','',null,p.id);return true
   }
   const batch=/^make:(10|11):([1-9]\d{0,2})$/.exec(cmd);
   if(batch)return craft(p,Number(batch[1]),Number(batch[2]));
   if(cmd.startsWith('move:'))return inventoryGrid.move(p,nearChest(p,s),cmd);
   const labelChest=/^(tagChest|fileChest):(\d{1,9}):([0-4])$/.exec(cmd);
   if(labelChest){
     const chest=nearChest(p,s),group=+labelChest[3];
     if(!chest||chest.mode!==16||chest.id!==+labelChest[2])return false;
     if(labelChest[1]==='tagChest'){chest.group=group;return true}
     if(!group||group!==chest.group)return false;
     const n=inventoryGrid.transfer(p,chest,inventoryGrid.groupPlan(p,chest),inventoryGrid.category(chest).types);
     return n>0&&say('Odłożono · '+n)
   }
   const supply=/^supply:(\d{1,9}):([a-z]+|[1-9]\d?):([1-9]\d{0,2})$/.exec(cmd);
   if(supply){
     const chest=nearChest(p,s),k=supply[2],amount=+supply[3];
     if(!chest||chest.id!==+supply[1])return false;
     const item=Object.hasOwn(gear,k)?gear[k]:technology(+k)&&p.unlocks.includes(+k)?items[+k]:null;
     if(!item||!item.r&&(amount!==1||p.inventory[k]||p[k]))return false;
     const n=inventoryGrid.transfer(p,chest,inventoryGrid.supply(p,chest,item.cost,amount));
     return n>0&&say('Pobrano na projekt · '+n)
   }
   if(cmd==='sortBag'){inventoryGrid.sort(p);return true}
   const storage=/^(sortChest|stackChest):(\d+)$/.exec(cmd);
   if(storage){
     const chest=nearChest(p,s);
     if(!chest||chest.id!==Number(storage[2]))return false;
     if(storage[1]==='sortChest')inventoryGrid.sort(chest);
     else return inventoryGrid.depositMatching(p,chest);
     return true
   }
   if(cmd==='chest'||cmd==='bed'||cmd==='well'||cmd==='stable'){
     if(p.cave||R.below(p))return false;
     const mode=cmd==='stable'?36:cmd==='chest'?16:cmd==='bed'?farm.bed:farm.well;
     const item=items[mode],o=preview({...p,mode},s,nodes);
     if(!o.ok)return fail('Zostaw więcej miejsca przed sobą');
     if(!pay(item.cost))return fail('Brak surowców');
     const building={...o,mode,hp:item.hp,owner:p.id,id:nextId()};
     if(mode===16)building.store=Array(farm.slots).fill(0);
     s.build.push(building);p.built++;
     event(o.x,o.y,'build',item.name,'#ffecbb',p.id);return true
   }
   if(/^(plant|water|harvest|replant|well|fertilize|pump):/.test(cmd)){
     if(p.cave||R.below(p))return false;
     const result=farm.use(p,s,cmd);
     if(!result)return false;
     const {b,kind,label,color}=result;
     if(kind==='harvest')reward(p,6);
     event(b.x,b.y,kind,label,color,p.id);return true
   }
   if(cmd==='refill'){
     if(R.below(p)||!fishingSpot(p)||p.water>=farm.capacity)return false;
     p.water=farm.capacity;
     return say('Pełna konewka')
   }
   const seed=/^seed:(11|12)$/.exec(cmd);
   if(seed){
     const key=Number(seed[1]),price=farm.prices[key];
     if(!trading(p)||p.bag[3]<price)return false;
     p.bag[3]-=price;p.bag[key]++;
     return say('+1 · '+farm.labels[key-11])
   }
   const meal=/^meal:(13|14|15|29):([1-9]\d{0,2})$/.exec(cmd);
   if(meal){
     if(!warmAt(p,s)||!farm.cook(p,Number(meal[1]),Number(meal[2])))return false;
     return say('Gotowe · '+farm.labels[Number(meal[1])-11]+' × '+meal[2])
   }
   const transfer=/^(put|get)(\d{1,2})(?:x(5|all))?$/.exec(cmd);
   if(transfer){
     const b=nearChest(p,s),i=Number(transfer[2]);
     if(!b||i>=p.bag.length)return false;
     const [a,z]=transfer[1]==='put'?[p.bag,b.store]:[b.store,p.bag];
     if(!a[i])return false;
     const amount=transfer[3]==='all'?a[i]:Math.min(a[i],Number(transfer[3]||1));
     a[i]-=amount;z[i]+=amount;return true
   }
   if(Object.hasOwn(gear,cmd)){
     const item=gear[cmd];
     if(p[cmd]||!atBench(p,s)||!pay(item.cost))return false;
     p[cmd]=true;return say(item.name+' · gotowe')
   }
   if(cmd==='dig'&&pickPower(p)>1){
     p.digging=!p.digging;p.mode=0;p.cut=null;
     return say(p.digging?'Kilof · kamienie, rudy i tunele':'Siekiera')
   }
   if(cmd==='axe'){p.digging=false;p.cut=null;return true}
   if(cmd==='tame'){
     const m=nearWolf(p,s);
     if(p.pet||!m||!p.bag[7])return false;
     p.bag[7]--;m.hp=0;p.pet={x:m.x,y:m.y,r:20,angle:m.angle,pack:m.pack,species:'wolf',cd:0};
     return say('Wilk dołączył do Ciebie')
   }
   if(cmd==='fish'){
     const t=fishingSpot(p);
     if(!p.rod||!t||!trail.sound(p,'rod'))return false;
     if(!p.float){
       p.float={...t,startX:p.x,startY:p.y,bite:s.time+1.6+rnd()*2.2};
       return say('Czekaj na branie…')
     }
     const delay=s.time-p.float.bite;
     p.float=null;
     if(delay<0||delay>2)return fail('Ryba uciekła');
     journey.wear(p,'rod');
     const double=R.deep(p)||biomes.at(t.x,t.y)==='marsh';
     p.bag[8]+=double?2:1;reward(p,6);
     return say(double?'+2 ryby':'+1 ryba')
   }
   if(cmd==='cookAll'){
     if(!warmAt(p,s)||!(p.bag[7]||p.bag[8]))return false;
     for(const i of [7,8]){p.bag[i+2]+=p.bag[i];p.bag[i]=0}
     return say('Upieczono wszystkie porcje')
   }
   if(cmd==='cook7'||cmd==='cook8'){
     const i=+cmd.at(-1);
     if(!warmAt(p,s)||!p.bag[i])return false;
     p.bag[i]--;p.bag[i+2]++;return say('Upieczono')
   }
   if(/^quick:\d{1,2}$/.test(cmd)){
     const slot=+cmd.slice(6);
     if(!Object.hasOwn(farm.foods,slot)||!(p.bag[slot]>0))return false;
     p.quick=slot;return true
   }
   if(/^eat(2|9|10|12|13|14|15|28|29)$/.test(cmd)){
     if(!farm.eat(p,Number(cmd.slice(3))))return false;
     return say('Posiłek zjedzony')
   }
   if(cmd==='sentry:start'||cmd==='sentry:claim'){
     if(!town.nearGuard(p,s))return fail('Podejdź do strażnika przy północnej bramie');
     const task=town.bounty;
     if(p.lordQuest==='done')return false;
     if(cmd==='sentry:start'){
       if(p.lordQuest||s.cryptOpen)return false;
       p.lordQuest='active';
       return say('Przyjęto zadanie · '+task.name)
     }
     // The Lord dies once per world. A party or an older save can have cleared the crypt already.
     if(!s.cryptOpen)return fail('Władca Umarłych nadal strzeże krypty');
     p.bag[3]+=task.gold;p.scrolls++;p.lordQuest='done';
     return say('Nagroda strażnika · +'+task.gold+' złota i zwój')
   }
   if(cmd==='medal'&&p.job===2&&dist(p,R.medal)<92&&!p.medal){
     p.medal=true;return say('Znaleziono medalion!')
   }
   if(/^job[0-3]$/.test(cmd)&&trading(p)){
     const i=+cmd.at(-1);
     if(p.done.includes(i))return false;
     if(p.job===null){p.job=i;p.hunts=0;return say('Przyjęto zlecenie')}
     if(p.job!==i||taskProgress(p,i)<tasks[i].amount)return false;
     if(tasks[i].stock)p.bag[tasks[i].stock]-=tasks[i].amount;
     if(i===2)p.medal=false;
     p.done.push(i);p.job=null;p.bag[3]+=tasks[i].gold;p.scrolls++;
     return say('+'+tasks[i].gold+' złota i zwój')
   }
   if(cmd==='cancel'){p.job=null;return true}
   return false
 }

 return intent;
}

module.exports = createCommands;
