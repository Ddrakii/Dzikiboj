'use strict';
const house = require('../house.js');
const { dist, clamp } = require('./math.js');
const { prey } = require('./entities.js');

function createDefense(map, { s, event, nextId }, { catalog, movement, saga, hurt, damage }) {
 const {R,town}=map;
 const { items } = catalog;
 const { move, tactics, nearby, blocksShot, obstacle } = movement;

 function updateShots(dt) {
  s.shots=s.shots.filter(a=>{
    const step=Math.min(a.remaining,dt*(a.mode===8?570:780)),owner=a.watch!=null?s.watch[a.watch]:s.players[a.owner];
    if(!owner)return false;
    a.x+=a.vx*step;a.y+=a.vy*step;a.remaining-=step;
    if(R.blocked(a,3,s)||town.contact(a,3)||a.y>6250&&map.sea?.barricade(a))return false;
    if(a.cave){const bat=s.mobs.find(t=>t.bat&&t.hp>0&&R.same(t,a)&&dist(t,a)<t.r+6);if(bat){hurt(bat,items[a.mode].damage,owner);return false}return a.remaining>0}
    if(s.build.some(b=>house.edge(b.mode)&&house.gap(a,b)<4)||nearby(a).some(n=>blocksShot(a,n)))return false;
    const islandFoe=s.fleet?.units.find(t=>t.hp>0&&dist(t,a)<29);
    if(islandFoe){session.navy.hit(owner,islandFoe,items[a.mode].damage+(a.force||0));return false}
    const m=s.mobs.find(t=>t.hp>0&&R.same(t,a)&&dist(t,a)<t.r+5&&(a.watch==null||town.hostile(t)));
    if(m){
      if(a.heal&&!owner.dead&&!prey(m))owner.hp=Math.min(100,owner.hp+a.heal);
      if(a.mode===39)saga.strike(owner,m,39);
      hurt(m,(items[a.mode].damage+(a.force||0)+(a.ember?6:0)+(a.bonus||0))*(a.crit?2:1),owner,a);return false
    }
    return a.remaining>0
  });
 }

 function updateDefenses(live, dt) {
  for(const b of s.build){
    if(b.hp<=0)continue;
    if(b.mode===11){
      b.cd-=dt;
      if(b.cd<=0&&live.length&&s.mobs.some(m=>!prey(m)&&m.hp>0&&Math.abs(b.x-m.x)<56&&dist(b,m)<56)){
        b.cd=2;b.hp-=10;event(b.x,b.y,'flame');
        for(const m of s.mobs)if(!prey(m)&&m.hp>0&&dist(b,m)<105&&R.clear(b,m,s))hurt(m,40,s.players[b.owner]||live[0])
      }
    }
    if(b.mode===23){
      const open=live.some(p=>!p.cave&&!p.dead&&dist(p,b)<62);
      b.open=clamp((b.open||0)+(open?1:-1)*dt*8,0,1);continue
    }
    if(b.mode===6){
      const near=live.some(p=>!p.cave&&dist(b,p)<73);
      b.open=clamp((b.open||0)+(near?1:-1)*dt*6,0,1)
    }
    if(b.mode!==5||(b.cd-=dt)>0)continue;
    let m=s.mobs.find(t=>!prey(t)&&t.hp>0&&Math.abs(b.x-t.x)<298&&dist(t,b)<298&&R.clear(b,t,s));
    if(m&&live.length){
      b.cd=.8;event(b.x,b.y-38,'arrow','',null,{x:m.x,y:m.y});
      hurt(m,20,s.players[b.owner]||live[0])
    }
  }
  tactics.begin(live,dt);
  town.defend(s,dt,move,tactics,hurt,g=>{
    s.shots.push({x:g.x,y:g.y,vx:Math.cos(g.angle),vy:Math.sin(g.angle),mode:8,watch:g.post,remaining:375,id:nextId()});
    event(g.x,g.y,'shoot')
  });
 }

 function updateHostileShots(live, dt) {
  s.bolts=s.bolts.filter(a=>{
    const step=dt*340;
    a.x+=a.vx*step;a.y+=a.vy*step;a.range-=step;
    if(R.blocked(a,4,s)||town.contact(a,4)||nearby(a).some(n=>blocksShot(a,n)))return false;
    const target=s.build.find(b=>b.hp>0&&obstacle(b)&&dist(a,b)<b.r+4)||live.find(p=>!p.dead&&R.same(a,p)&&dist(a,p)<p.r+5);
    if(target){a.bolt=true;damage(target,16,a);return false}
    return a.range>0
  });
  s.orbs=s.orbs.filter(o=>{
    const step=dt*255;
    o.x+=o.vx*step;o.y+=o.vy*step;o.range-=step;
    if(R.blocked(o,10,s))return false;
    const block=s.build.find(b=>b.hp>0&&obstacle(b)&&dist(b,o)<b.r+10);
    const target=block||live.find(p=>!p.dead&&dist(o,p)<p.r+10);
    if(target){damage(target,block?35:22,o);return false}
    return o.range>0
  });
 }

 return { updateShots, updateDefenses, updateHostileShots };
}

module.exports = createDefense;
