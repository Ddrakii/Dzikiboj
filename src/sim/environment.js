'use strict';
const sagaRules = require('../saga.js');
const house = require('../house.js');
const farm = require('../farm.js');
const { dist, clamp } = require('./math.js');

function createEnvironment({ R, size, inVillage, sea }, { s, nodes, rnd, event, spawn }, { sites, journey, move, reward, pickup }) {
 const { night, bedtime } = sites;

 function updateSleep(players, inputs) {
  if(players.some(p=>p.sleep)){
    for(const p of players)if(p.sleep){
      const bed=s.build.find(b=>b.mode===24&&b.id===p.sleep.bed&&b.hp>0);
      const u=inputs[p.id]||{};
      if(!bed||!bedtime(s.time)||s.expanded&&(sagaRules.moon(s.time)||sagaRules.warning(s.time))||p.dead||p.riding||s.left||u.x||u.y||u.dodge||u.fire||u.tap||u.block||u.intent==='wake'||
         dist(p,house.nearest(bed,p))>=farm.reach||house.blocked(p,bed,s.build))delete p.sleep
    }
    const living=players.filter(p=>!p.dead);
    if(living.length&&living.every(p=>p.sleep&&s.time-p.sleep.since>=1.55)){
      // Advance the day once. Crop and resource deadlines use the same world clock.
      s.time+=300-s.time%300;
      for(const p of living){
        delete p.sleep;
        event(p.x,p.y,'dawn','Dzień dobry!','#ffe59a',p.id)
      }
    }
  }
 }

 function updateDrops(players) {
  for(let i=s.drops.length-1;i>=0;i--){
    const t=s.drops[i];
    if(s.time-t.t>(t.manual?900:180)){s.drops.splice(i,1);continue}
    if(!t.manual&&s.time-t.t>.47){
      const owner=s.players[t.owner];
      if(owner&&!owner.dead&&pickup(owner,t))continue;
      for(const p of players)if(p!==owner&&!p.dead&&pickup(p,t))break
    }
  }
 }

 function updateEnvironment(players, dt, inputs) {
  updateSleep(players, inputs);
  updateDrops(players);
  s.webs=s.webs.filter(w=>w.until>s.time);
  if(night(s.time)&&!s.night&&!(s.expanded&&sagaRules.moon(s.time))){
    for(const p of players)if(!p.dead&&!p.deck&&!p.cave&&!R.below(p)&&!inVillage(p)&&!sea?.away(p)){
      for(let j=0;j<2;j++){
        const a=rnd()*Math.PI*2;
        const x=clamp(p.x+Math.cos(a)*375,60-size,size-60),y=clamp(p.y+Math.sin(a)*375,60-size,size-60);
        if(inVillage({x,y},92))continue;
        spawn(x,y);
        const m=s.mobs.at(-1);m.shade=true;m.anger=12;move(m,0,0)
      }
      event(p.x,p.y,'info','Noc · z lasu wychodzą cienie','#e2c6ff',p.id)
    }
  }
  s.night=night(s.time);
  if(!s.night&&s.mobs.some(m=>m.shade))s.mobs=s.mobs.filter(m=>!m.shade);
  s.events=s.events.filter(e=>s.time-e.t<1);
  journey.wagons(dt);
  for(const k in s.patch)if(s.patch[k].until<=s.time){
    const tree=nodes[k];
    if(s.build.some(b=>dist(tree,b)<tree.r+b.r)||players.some(p=>dist(tree,p)<tree.r+p.r)
       ||tree.starter&&s.shrines.some(b=>dist(tree,b)<tree.r+b.r))s.patch[k].until=s.time+5;
    else delete s.patch[k]
  }
 }

 function finishTick(players) {
  if(s.mobs.some(m=>!(m.hp>0)))s.mobs=s.mobs.filter(m=>m.hp>0);
  if(s.build.some(b=>!(b.hp>0)))s.build=s.build.filter(b=>b.hp>0);
  if(s.left){
   s.left=s.mobs.filter(m=>m.raid).length;
   if(!s.left){
     const t=s.shrines[s.active];s.won++;s.active=null;
     t.status='drop';t.dropped=s.time;
     t.drop={x:t.x,y:t.y+62};
     for(let i=0;i<16;i++){
       const a=Math.PI/2+i*Math.PI/8,pt={x:t.x+Math.cos(a)*62,y:t.y+Math.sin(a)*62};
       if(!s.build.some(b=>dist(pt,b)<b.r+23)){t.drop=pt;break}
     }
     for(const p of players)reward(p,35);
     event(t.x,t.y,'level','Zwój przy kapliczce!','#ffdc55')
   }
  }
 }

 return { updateEnvironment, finishTick };
}

module.exports = createEnvironment;
