'use strict';
const skills = require('../skills.js');
const sagaRules = require('../saga.js');
const trail = require('../trail.js');
const combat = require('../combat.js');
const { dist } = require('./math.js');

function walkSpeed(p,time,landscape,R,equipped) {
  const attackSlow=p.commitUntil-time>.22?.64:1;
  const boots=trail.stat(p,28);
  const gear=p.riding?1.82:equipped(p,28)?1.12+boots.tier*.02+(boots.perk===2?.05:0):1;
  const ground=p.webbed?76:landscape.wet(p.x,p.y)||R.lakes.some(t=>dist(t,p)<112)?108:216;
  return sagaRules.speed(p,time)*gear*attackSlow*ground;
}

function createPlayerUpdate(map, session, { catalog, sites, movement, journey, saga, damage, actions, intent, petTurn }) {
 const { R, size, landscape, camp, town, inVillage } = map;
 const { crypt } = R;
 const { s, nodes, rnd, event, spawn } = session;
 const { dashDelay, items, cleanBelt, equipped, canLearn, technology, available } = catalog;
 const { warmAt } = sites;
 const { move } = movement;
 const { interact, buy, craft, action } = actions;

 function updatePlayers(players, dt, inputs) {
  for(const p of players){
    if(p.signal?.until<=s.time)delete p.signal;
    while(p.purses?.length&&p.purses.at(-1).until<=s.time)p.purses.pop();
    let u=inputs[p.id]||{};
    p.cd-=dt;p.swing=Math.max(0,p.swing-dt);p.hit=Math.max(0,p.hit-dt);
    p.rest=Math.max(0,p.rest-dt);
    if(p.dead>0){
      p.float=null;p.digging=false;u.intent=null;p.dash=0;u.dodge=u.use=u.tap=u.raid=u.eat=false;u.learn=u.craft=null;
      p.dead=Math.max(0,p.dead-dt);
      p.block=u.buy=false;
      if(!p.dead){
        combat.reset(p);delete p.aboard;delete p.roomSea;delete p.catchAt;delete p.sailing;delete p.course;delete p.surge;delete p.whirlAt;delete p.cave;delete p.deck;delete p.cellar;delete p.tram;
        const bed=s.build.find(b=>b.mode===24&&b.id===p.home&&b.hp>0);
        if(bed&&map.sea?.away(bed)&&!p.boat){p.boat=true;p.vessel=0;p.hull=65}
        Object.assign(p,{x:bed?.x??0,y:bed?.y??0,hp:100,hit:2,satiety:100,hungerTime:0})
      }
      continue
    }
    if(Number.isFinite(u.a))p.angle=u.a;
    if(u.intent){if(!p.sleep||u.intent==='wake')intent(p,u.intent);u.intent=null}
    if(p.roomSea){map.sea.nav.roomMove(p,u,dt,s,damage);continue}
    if(p.aboard){
      if(u.fire||u.tap)session.navy.fire(p);
      u.tap=u.use=u.dodge=false;
      continue
    }
    if(p.cellar){saga.cellarMove(p,dt,u);continue}
    if(p.sleep){u.use=u.buy=u.raid=u.eat=u.tap=u.dodge=false;u.learn=u.craft=null;continue}
    if(p.float&&(s.time>p.float.bite+2||Math.hypot(p.x-p.float.startX,p.y-p.float.startY)>45))p.float=null;
    if(p.pet&&!map.sea?.away(p))petTurn(p,dt);
    if(R.layer(p)===3&&s.time>=(p.burnAt||0)&&R.mine.lava.some(t=>dist(t,p)<t.r)){
      p.burnAt=s.time+.65;damage(p,15)
    }
    if(p.dead)continue;
    p.webbed=s.webs.some(w=>dist(p,w)<94);
    if(p.webbed&&(!p.sting||s.time>=p.sting)){damage(p,7);p.sting=s.time+1}
    p.shot=Math.max(0,p.shot-dt);
    if(u.use){u.use=false;if(!p.deck&&!p.tram)interact(p)}
    const shrine=!p.deck&&!p.cave&&s.shrines.find(t=>dist(t,p)<140);
    if(shrine?.status==='drop'&&s.time-shrine.dropped>.55&&dist(p,shrine.drop)<52){
      p.scrolls++;shrine.status='empty';event(p.x,p.y,'level','+1 zwój','#ffda65',p.id)
    }
    if(u.raid&&!s.left&&shrine?.status==='ready'){
      s.active=shrine.id;shrine.status='active';shrine.owner=p.id;
      s.wave++;s.left=Math.min(12,3+s.wave+players.length-1);
      for(let j=0;j<s.left;j++){
        const a=j*6.283/s.left+rnd()*.24;
        for(let i=0;i<144;i++){
          // When the preferred sector is behind a fence, try the whole circle.
          const angle=a+(i<65?Math.sin(i*2.4)*i*.012:i*2.39996323),d=290+(i%6)*24;
          const spot={x:p.x+Math.cos(angle)*d,y:p.y+Math.sin(angle)*d};
          if(Math.max(Math.abs(spot.x),Math.abs(spot.y))>size-35)continue;
          if(inVillage(spot,180)&&(town.distance(spot)<165||town.distance({x:(p.x+spot.x)/2,y:(p.y+spot.y)/2})<135))continue;
          if(R.blocked(spot,26,s)||R.relief.crosses(p,spot,24))continue;
          if(R.inYard(spot,36)||R.inYard(p,530)&&!R.clear(spot,p,s,24))continue;
          if(i<128&&[camp,...nodes,...s.build,...s.mobs,...s.shrines,...players].some(t=>dist(spot,t)<t.r+37))continue;
          spawn(spot.x,spot.y,true);break
        }
      }
      event(shrine.x,shrine.y-27,'level','Atak zombie!','#8cffad')
    }else if(u.raid)event(p.x,p.y,'info',s.left?'Trwa próba':'Podejdź do aktywnej runy','#fff2ca',p.id);
    if(technology(u.learn)&&canLearn(p,u.learn)&&!p.unlocks.includes(u.learn)&&p.scrolls>0){
      p.scrolls--;p.unlocks.push(u.learn);
      event(p.x,p.y,'level','Odkryto · '+items[u.learn].name,'#ffdf77',p.id)
    }
    u.learn=null;
    if(u.buy){buy(p);u.buy=false}
    if(technology(u.craft))craft(p,u.craft);
    u.craft=null;
    combat.defend(p,!p.sailing&&!!u.block&&equipped(p,13),s.time,dt);p.clang=Math.max(0,p.clang-dt);
    if(p.block){u.tap=false;p.swing=0}
    const invalid=u.mode>=13&&u.mode<100&&!items[u.mode]?.melee&&u.mode!==39||items[u.mode]&&!available(p,u.mode);
    if(items[u.mode]&&!invalid)p.mode=u.mode;
    if(u.dodge&&p.sailing&&p.rest<=.00001){
      p.surge=.3;p.rest=dashDelay(p);
      event(p.x,p.y,'water','','#affbff',p.id)
    }
    if(u.dodge&&!p.sailing&&!p.tram&&p.cart==null&&p.rest<=.00001){
      p.heading=(u.x||u.y)?Math.atan2(u.y||0,u.x||0):p.angle;
      p.rest=dashDelay(p);p.dash=.2;
      event(p.x,p.y,'dodge','','#88fbff')
    }
    u.dodge=false;
    const oldX=p.x,oldY=p.y;
    if(p.cart==null&&(u.x||u.y))p.walk+=dt*13;else p.walk=0;
    if(p.sailing){
      const burst=Math.min(p.surge||0,dt);
      if(burst)p.surge=Math.max(0,p.surge-dt);
      const steer=u.x||u.y;
      const vx=steer?(u.x||0):burst?Math.cos(p.course):0;
      const vy=steer?(u.y||0):burst?Math.sin(p.course):0;
      const wind=p.vessel===2?1+.36*Math.cos(Math.atan2(vy,vx)-map.sea.weather(s.time).wind):1;
      const step=(map.sea.speed(p)*wind*dt+burst*420)/Math.max(1,Math.hypot(vx,vy));
      move(p,vx*step,vy*step);
      if(u.fire||u.tap)session.navy.fire(p);
      u.tap=false
    }else if(p.cart!=null||p.tram){u.tap=false}
    else if(p.dash>0){
      const step=Math.min(p.dash,dt)*630;
      // Short collision steps keep the dash on the near side of a wall.
      const n=Math.ceil(step/8);
      for(let j=0;j<n;j++)move(p,Math.cos(p.heading)*step/n,Math.sin(p.heading)*step/n);
      p.dash=Math.max(0,p.dash-dt);
      if(p.dash<.00001)p.dash=0
    }else{
      const speed=walkSpeed(p,s.time,landscape,R,equipped)*dt/Math.max(1,Math.hypot(u.x||0,u.y||0));
      move(p,(u.x||0)*speed,(u.y||0)*speed)
    }
    if(!p.deck&&!R.below(p)&&!map.sea?.away(p)){
      const flow=landscape.current(p.x,p.y);
      if(flow){
        const drift=dt*(p.riding?.62:1);
        move(p,flow.x*drift,flow.y*drift)
      }
    }
    if(p.horse)journey.horseTurn(p,dt,oldX,oldY);
    if(s.cryptOpen&&!p.crown&&dist(p,crypt)<58){
      p.crown=true;p.rest=0;
      event(p.x,p.y-40,'crown','Korona Władcy!','#ffe78a',p.id)
    }
    p.hungerTime+=dt;
    const hungerPeriod=skills.has(p,'ration')?5:4;
    if(p.hungerTime>=hungerPeriod-1e-8){
      p.hungerTime-=hungerPeriod;p.satiety=Math.max(0,p.satiety-1)
    }
    const warm=warmAt(p,s);
    if(!p.satiety){
      if(p.hp>10)p.hp=Math.max(10,p.hp-dt)
    }else if(p.hp<100)p.hp=Math.min(100,p.hp+dt*(warm?(skills.has(p,'rest')?9:6):p.satiety>90?.6:0));
    const timed=combat.press(p,u,s.time);
    if(invalid)p.beat=null;
    if(u.eat&&p.cd<=0){
      const old=p.mode;p.mode=1;action(p);p.mode=old;u.eat=false
    }else if(!p.sailing&&!p.tram&&p.cart==null&&!p.block&&!invalid&&(u.fire||u.tap||timed)&&p.cd<=0){p.float=null;action(p,timed);u.tap=false}
    if(invalid)u.tap=false;
    cleanBelt(p);
    u.raid=false;
  }
 }

 return updatePlayers;
}

module.exports = createPlayerUpdate;
module.exports.walkSpeed = walkSpeed;
