'use strict';
const skills = require('../skills.js');
const sagaRules = require('../saga.js');
const trail = require('../trail.js');
const combat = require('../combat.js');
const house = require('../house.js');
const farm = require('../farm.js');
const { dist } = require('./math.js');
const { trunkPoint, prey } = require('./entities.js');

function createActions(map, session, { catalog, sites, construction, movement, journey, saga, storage, reward, hurt }) {
 const { R, town, trading, scrollPrice } = map;
 const { s, nodes, rnd, nextId, event } = session;
 const { items, pickPower, technology, available, craftError, buildingMode } = catalog;
 const { nearby, solid } = movement;
 const { pickWall } = sites;
 const { preview, repairTarget } = construction;
 const { yieldStock } = storage;

 function interact(p){
   const contact=R.interactable(p);
   const info=label=>event(p.x,p.y-25,'info',label,'#fff0c1',p.id);
   if(!contact||!R.clear(p,contact.point,s))return info('Podejdź do schodów lub skrzyni');
   if(contact.stairs){
     const below=R.below(p);
     if(!below&&s.left&&s.shrines[s.active]?.owner===p.id)return info('Najpierw ukończ próbę');
     const dest=contact.destination;
     if(p.riding)journey.park(p)
     p.digging=false;p.cut=null;p.float=null;
     Object.assign(p,{x:dest.x,y:dest.y,dash:0,walk:0,hit:Math.max(p.hit,1.3)});
     return event(p.x,p.y,'stairs',contact.area,'#ffdda3',p.id)
   }
   if(contact.cocoon!==undefined){
     if(!s.queenDead)return info('Najpierw pokonaj Królową Pająków');
     p.silk.push(contact.cocoon);p.bag[3]+=8;p.bag[6]+=2;
     return info('+8 złota i 2 kryształy')
   }
   const t=contact.point;
   if(t.relic&&s.keys!==2)return info('Zdobądź oba klucze');
   p.loot.push(contact.index);t.bag.forEach((v,i)=>p.bag[i]+=v);
   if(t.relic)p.relic=true;
   const gains=t.bag.map((v,i)=>v?'+'+v+' '+['drewna','kamienia','jagód','złota'][i]:'').filter(Boolean);
   event(t.x,t.y,t.relic?'relic':'chest',t.relic?'Serce Żaru!':gains.join('  '),'#ffe278',p.id);
   reward(p,t.relic?100:12)
 }
 function buy(p){
   if(!trading(p)||p.bag[3]<scrollPrice)return false;
   p.bag[3]-=scrollPrice;p.scrolls++;
   event(p.x,p.y,'craft','+1 zwój','#ffda65',p.id);return true
 }
 function craft(p,mode,amount=1){
   const reason=craftError(p,s,mode,amount);
   if(reason){event(p.x,p.y,'info',reason,'#ffe9a8',p.id);return false}
   items[mode].cost.forEach((v,i)=>p.bag[i]-=v*amount);
   p.inventory[mode]=(p.inventory[mode]||0)+amount;
   if(items[mode].r){
     p.crafted??={};
     p.crafted[mode]=(p.crafted[mode]||0)+amount
   }
   event(p.x,p.y,'craft','+'+amount+' · '+items[mode].name,'#b3ff96',p.id);
   return true
 }
 function action(p,timed=false){
  p.beat=null;
  let mode=p.mode,item=items[mode];
  const info=label=>event(p.x,p.y-30,'info',label,'#fff2ca',p.id);
  p.cd=.34;
  if(!available(p,mode))return info('Wytwórz w warsztacie');
  if(p.deck&&mode<100&&mode!==1)return info('Piętro · rozbudowa pod L');
  const weapon=trail.active(p,mode);
  const broken=trail.owns(p,weapon)&&!trail.sound(p,weapon);
  if(broken&&mode!==0)return info('Napraw sprzęt w warsztacie');
  if(p.saga&&(item.range||item.melee||mode===0))p.saga.until[4]=0;
  if(item.range){
    if(mode===8||mode===39){
      if(p.bag[0]<1){p.cd=.6;return info('Brak drewna na strzałę')}
      p.bag[0]--
    }
    p.cd=item.delay*(skills.has(p,'reload')?.8:1);p.shot=.22;
    const vx=Math.cos(p.angle),vy=Math.sin(p.angle);
    s.shots.push({x:p.x,y:p.y,cave:p.cave,vx,vy,owner:p.id,mode,force:sagaRules.power(p,s.time)+(skills.has(p,'aim')?5:0),remaining:item.range*(skills.has(p,'range')?1.3:1),id:nextId(),ember:p.relic,...journey.hit(p,mode)});
    journey.wear(p,mode);
    return event(p.x,p.y,'shoot','',null,p.id)
  }
  if(mode===7){
    const b=repairTarget(p,s);
    if(!b)return info('Podejdź do konstrukcji');
    const amount=Math.min(skills.repair(p,item),items[b.mode].hp-b.hp);
    if(!amount)return info('Bez uszkodzeń');
    if(p.bag[0]<item.cost[0])return info('Potrzeba 2 drewna');
    p.bag[0]-=item.cost[0];b.hp+=amount;p.swing=.25;journey.wear(p,7);
    return event(b.x,b.y,'repair','+'+amount+' HP','#99ffc1')
  }
  if(mode>0&&!item.melee){
    if(mode===1||mode>=100){
      const snack=mode===1?farm.snack(p):mode-100;
      if(!farm.foods[snack])return info('Materiał · otwórz warsztat lub budowę (V)');
      if(p.hp>=100&&p.satiety>=100)return info('Pełne zdrowie i sytość');
      if(!farm.eat(p,snack))return info('Wybierz jedzenie w plecaku (I)');
      return event(p.x,p.y,'heal','Sytość · '+p.satiety+'%','#a6ff80')
    }
    if(buildingMode(mode)&&p.cave)return info('Buduj na powierzchni');
    if(buildingMode(mode)&&R.below(p))return info('W lochu nie można budować');
    if(!technology(mode)&&item.cost.some((c,i)=>p.bag[i]<c))return info('Brak zasobów');
    const o=preview(p,s,nodes);
    if(!o.ok)return info('Brak miejsca');
    s.build.push({...o,mode,hp:item.hp,owner:p.id,cd:0,id:nextId()});
    p.built++;reward(p,10);event(o.x,o.y,'build')
    if(technology(mode)){
      if(--p.inventory[mode]===0)p.mode=0
    }else item.cost.forEach((c,i)=>p.bag[i]-=c);
    return
  }
  if(session.navy?.strikeLand(p,item,timed)){journey.wear(p,weapon);return}
  p.swing=.25;
  const power=pickPower(p),tool=power===3?32:power===2?'pick':weapon;
  const usePick=p.digging&&mode===0&&power>1;
  function extract(left){
    const g=trail.stat(p,tool);
    const bonus=tool===32&&g.tier&&rnd()<.05*g.tier+(g.perk===2?.1:0)?1:0;
    journey.wear(p,tool);return Math.min(left,power+bonus)
  }
  const mineAhead=t=>dist(p,t)<=t.r+91&&Math.cos(Math.atan2(t.y-p.y,t.x-p.x)-p.angle)>.38&&R.clear(p,t,s);
  if(usePick&&R.below(p)&&!s.rubble.some(t=>t.hp>0&&mineAhead(t))&&
     !R.ores.some(t=>Math.abs(p.x-t.x)<110&&s.mined[t.id]?.hp!==0&&mineAhead(t))){
    const b=pickWall(p);
    if(!b)return info('Wyceluj w miękką skałę');
    if(p.cut?.x!==b.col||p.cut?.y!==b.row)p.cut={x:b.col,y:b.row,hits:0};
    journey.wear(p,tool);
    if(++p.cut.hits>=(power===3?2:4)&&R.dig(b.col,b.row)){
      s.dug.push([b.col,b.row]);p.cut=null;yieldStock(p,b,1,2);
      return event(b.x,b.y,'rock','Przekop · +2 kamienia','#cfecff')
    }
    return event(b.x,b.y,'rock',p.cut.hits+' / 4','#ffe2ad')
  }
  let best=Infinity,target;
  const style=combat.style(mode),sweep=style.count>1?[]:null;
  function aim(t){
    const hostile=t.raid!==undefined&&!prey(t);
    const fallen=t.type==='fallen',point=fallen?trunkPoint(t,p):house.nearest(t,p);
    const radius=fallen?point.r:t.r;
    const d=dist(point,p),a=Math.atan2(point.y-p.y,point.x-p.x);
    // Inside the enemy's body a single movement step can flip the aim by 180 degrees.
    const dot=hostile&&d<=t.r?1:Math.cos(a-p.angle);
    if(d-radius>(item.reach||91)||dot<(hostile?Math.cos(style.arc):.38)||town.cuts(p,t)||!R.clear(p,t,s)||!p.cave&&house.blocked(p,t,s.build))return;
    let score=d-radius+100*(1-dot)+(house.floor(t.mode)?200:0);
    if(hostile){
      score-=combat.counter(p,t,s.time)?1000:300;
      if(sweep)sweep.push({t,score})
    }
    if(score<best){best=score;target=t}
  }
  let inFight=false;
  for(const t of s.mobs)if(t.hp>0){
    if(!prey(t)&&dist(p,t)<155+t.r&&R.clear(p,t,s)&&!house.blocked(p,t,s.build))inFight=true;
    aim(t)
  }
  if(usePick){target=undefined;best=Infinity}
  if(!timed&&!item.melee&&R.below(p)){
    for(const t of s.rubble)if(t.hp>0)aim(t);
    for(const t of R.ores)if(s.mined[t.id]?.hp!==0&&Math.abs(t.x-p.x)<110&&Math.abs(t.y-p.y)<110)aim(t)
  }
  if(!timed&&p.cave&&!item.melee){
    for(const ore of R.relief.caves[p.cave-1].ores)if(s.mined[ore.id]?.hp!==0)aim(ore)
  }
  if(!timed&&!p.cave&&!p.deck&&!target&&!item.melee){
    for(const t of nearby(p))if(Math.abs(t.x-p.x)<160&&solid(t)&&(!usePick||t.type==='rock'||t.type==='gold'))aim(t);
    if(!usePick&&s.saga)for(const tree of s.saga.trees)if(tree.grown<=s.time)aim(tree);
    if(!usePick&&R.inYard(p,140))for(const t of R.yard.plots)if(s.graves[t.grave]>0)aim(t);
    if(!inFight&&!usePick)for(const t of s.build)if(t.owner===p.id)aim(t)
  }
  const t=target;
  if(!t){
    if(usePick)return info('Wyceluj w skałę lub rudę');
    if(inFight||timed){p.cd=.58;p.lastSwing=p.cd;p.commitUntil=s.time+p.cd}
    return event(p.x,p.y,'miss','',null,p.id)
  }
  if(t.planted){journey.wear(p,weapon);return saga.chop(p,t)}
  if(t.grave!==undefined){
    const left=--s.graves[t.grave];
    journey.wear(p,weapon);
    if(!left){yieldStock(p,t,1,2);p.stone+=2;reward(p,4)}
    return event(t.x,t.y,'rock',left?'Nagrobek · '+left+' / 3':'+2 kamienia','#d3e2ed')
  }
  if(t.rubble){
    const n=extract(t.hp);t.hp-=n;yieldStock(p,t,1,n);p.stone+=n;reward(p,5);
    return event(t.x,t.y,'rock',t.hp?'+'+n+' kam.':'Przejście otwarte!','#d4e5f7')
  }
  if(t.slot!==undefined){
    const ore=s.mined[t.id]??={hp:t.hp};
    const n=extract(ore.hp);ore.hp-=n;ore.hit=s.time;
    yieldStock(p,t,t.slot,n);reward(p,5);
    const label=t.slot===20?'mitrylu':t.slot===21?'rubinu':['złota','węgla','żelaza','kryształ'][t.slot-3];
    return event(t.x,t.y,'rock','+'+n+' '+label,t.slot===20?'#c5bfff':t.slot===21?'#ff8b9b':['#ffdb52','#d3deef','#ffa073','#73fff4'][t.slot-3],p.cave?p.id:null)
  }
  if(t.raid!==undefined){
    const hit=journey.hit(p,weapon);
    const base=broken?6:20+(skills.has(p,'force')?4:0)+sagaRules.power(p,s.time)+Math.min(25,(p.level-1)*4)+(p.relic?6:0)+(item.melee||(weapon===15?8:0))+hit.bonus;
    journey.wear(p,weapon);
    const counter=combat.counter(p,t,s.time),enemy=!prey(t);
    const rhythm=enemy&&timed&&!broken&&!counter;
    const tip=enemy&&style.tip&&dist(p,t)-t.r>=style.tip;
    if(enemy){
      p.cd=counter?.34:(item.delay||.46);p.lastSwing=p.cd;p.commitUntil=s.time+p.cd;
      if(!broken)p.beat={mode,due:p.commitUntil};
      event(p.x,p.y,'cut','',null,p.id);
      Object.assign(s.events.at(-1),{angle:p.angle,mode,reach:item.reach||91,rhythm,tip:!!tip,counter});
      if(counter){
        p.counter=null;
        event(t.x,t.y-31,'riposte',skills.has(p,'counter')?'Kontra ×2,5':'Kontra ×2','#92fbff',p.id)
      }
    }
    if(hit.heal&&!prey(t))p.hp=Math.min(100,p.hp+hit.heal);
    const factor=counter?(skills.has(p,'counter')?2.5:2):(hit.crit?2:1)+(rhythm?(skills.has(p,'tempo')?.5:.25):0)+(tip?.35:0);
    const mark=counter?'':rhythm&&tip?'Rytm + grot ':rhythm?'Rytm ':tip?'Grot ':hit.crit?'Kryt. ':'';
    if(mode>=37&&mode<=40)saga.strike(p,t,mode);
    hurt(t,Math.round(base*factor),p,{crush:rhythm&&mode===0,mark,color:counter?'#89ffff':mark?'#ffe075':null});
    if(enemy&&sweep){
      const others=sweep.filter(b=>b.t!==t).sort((a,b)=>a.score-b.score).slice(0,style.count-1);
      for(const b of others)hurt(b.t,Math.round(base*(rhythm?.75:.5)),p,{color:'#ffd391'})
    }
    return
  }
  if(t.mode){
    if(t.store?.some(n=>n>0))return info('Najpierw opróżnij skrzynię');
    if(t.crop)return info('Najpierw zbierz plony');
    journey.wear(p,weapon);t.hp-=42;event(t.x,t.y,'wood','−42');return
  }
  if(t.type==='fallen'){
    const v=s.patch[t.id]??={hp:t.hp};
    v.hit=s.time;journey.wear(p,weapon);
    if(--v.hp)return event(t.x,t.y-22,'wood','Powalony pień · '+v.hp+' / '+t.hp,'#ffe4a3');
    const wood=broken?1:5;
    yieldStock(p,t,0,wood);p.wood+=wood;reward(p,5);
    return event(t.x,t.y-22,'wood','+'+wood+' drewna','#ffe4a3')
  }
  let idx={oak:0,pine:0,rock:1,berries:2,gold:3}[t.type],amount=[5,4,2,1][idx];
  const v=s.patch[t.id]??={hp:t.hp};
  v.hit=s.time;
  const count=idx===1||idx===3?extract(v.hp):1;
  if(idx===0)journey.wear(p,weapon);
  if(t.biome==='snow'&&idx===0)amount+=2;
  if(t.biome==='desert'&&idx===3)amount++;
  if(idx===0&&skills.has(p,'wood'))amount+=2;
  if(idx===1&&skills.has(p,'stone'))amount++;
  if(broken&&idx===0)amount=1;
  amount*=count;v.hp-=count;
  if(!v.hp){
    if(t.type!=='gold')v.until=s.time+32;
    v.angle=p.angle;
    if(!idx){yieldStock(p,t,t.type==='oak'?16:17,2);if(p.saga)p.saga.bud++}
  }
  yieldStock(p,t,idx,amount);
  if(idx===0)p.wood+=amount;
  if(idx===1)p.stone+=amount;
  reward(p,5);
  event(t.x,t.y-22,['wood','rock','berries','coin'][idx],'+'+amount+' '+['drewna','kamienia','jagody','złota'][idx],['#ffe4a3','#eef7ff','#ffcabb','#ffdb52'][idx])
 }

 return { interact, buy, craft, action };
}

module.exports = createActions;
