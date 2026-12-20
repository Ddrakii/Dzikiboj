'use strict';
const sagaRules = require('../saga.js');
const expansion = require('../expansion.js');
const house = require('../house.js');
const farm = require('../farm.js');
const { dist } = require('./math.js');

function createConstruction({ R, landscape, size, camp, inVillage, sea }, { items, wall }) {
 const { water, onBridge } = landscape;
 function repairTarget(p,s){
  if(p.dead||R.below(p))return null;
  let best=Infinity,chosen=null;
  for(const b of s.build){
    const point=house.nearest(b,p);
    const d=dist(p,point),dot=Math.cos(Math.atan2(point.y-p.y,point.x-p.x)-p.angle);
    if(house.floor(b.mode)&&b.hp>=items[b.mode].hp)continue;
    if(b.hp<=0||d>123||(d>30&&dot<.6)||!R.clear(p,b,s)||house.blocked(p,b,s.build))continue;
    // Don't let an intact piece intercept a strike meant for a damaged one.
    const score=(b.hp>=items[b.mode].hp?300:0)+d+(d>30?175*(1-dot):0);
    if(score<best){best=score;chosen=b}
  }
  return chosen
 }
 function homeSite(p,mode,x,y,s,nodes,dir=0,existing=null){
  const o={...house.target(mode,x,y),r:items[mode].r,ok:false};
  const no=reason=>({...o,reason});
  if(p.deck||p.cave||R.below(p)||p.dead||!Number.isFinite(x+y)||dist(o,p)>house.reach)return no('Podejdź bliżej');
  if(mode===24)o.dir=dir;
  for(const tile of mode===24?[o,house.foot(o)]:[o]){
  if(dist(tile,p)>house.reach)return no('Podejdź bliżej');
  if(expansion.occupied(s,tile,38,house.edge(mode)||house.floor(mode))||R.relief.reserved(tile,45)||R.relief.crosses(p,tile))return no('Zostaw wolne zbocze i schody');
  if((sea?.away(p)?!sea.plot(p,tile,40,s):Math.max(Math.abs(tile.x),Math.abs(tile.y))>size-48)||inVillage(tile,45)||R.restricted(tile)||water(tile.x,tile.y,48)||onBridge(tile.x,tile.y,36))return no('Wybierz wolny teren');
  const close=t=>dist(tile,t)<t.r+(house.edge(mode)?36:house.floor(mode)?37:o.r);
  if(!house.floor(mode)&&sagaRules.occupied(s,tile,32)||close(camp)||s.shrines.some(t=>dist(t,tile)<116)||nodes.some(t=>s.patch[t.id]?.hp!==0&&close(t)))return no('Tu brakuje miejsca');
  if(s.caches?.some(t=>dist(t,tile)<o.r+110))return no('Zostaw dostęp do schowka');
  }
  if(s.build.some(b=>b!==existing&&house.conflicts(o,b)))return no('Miejsce zajęte');
  if(!house.floor(mode)&&mode!==24&&[...Object.values(s.players),...s.mobs].some(t=>!t.cave&&!t.dead&&house.conflicts(o,{x:t.x,y:t.y,r:t.r})))return no('Ktoś stoi na drodze');
  o.ok=true;return o
 }
 function preview(p,s,nodes){
  const r=items[p.mode].r,tx=p.x+Math.cos(p.angle)*80,ty=p.y+Math.sin(p.angle)*80;
  let x=tx,y=ty,snapped=false;
  if(wall(p.mode)){
    let best=29;
    for(const b of s.build){
      if(!wall(b.mode)||dist(b,p)>180)continue;
      let a=Math.atan2(ty-b.y,tx-b.x);
      const last=s.build.find(n=>wall(n.mode)&&n!==b&&dist(n,b)<77);
      const base=last?Math.atan2(b.y-last.y,b.x-last.x):0;
      const aligned=base+Math.round((a-base)*4/Math.PI)*Math.PI/4;
      if(Math.abs(aligned-a)<.16)a=aligned;
      const cx=b.x+Math.cos(a)*66,cy=b.y+Math.sin(a)*66,d=Math.hypot(tx-cx,ty-cy);
      if(d>=best||Math.hypot(cx-p.x,cy-p.y)<r+p.r+1)continue;
      best=d;x=cx;y=cy;snapped=true
    }
  }
  function free(x,y){
    const coll=t=>Math.hypot(t.x-x,t.y-y)<r+t.r+1;
    return !p.deck&&!p.cave&&!sagaRules.occupied(s,{x,y},r)&&!expansion.occupied(s,{x,y},r)&&!R.relief.crosses(p,{x,y})&&!R.restricted({x,y,r})&&!inVillage({x,y},r)&&(sea?.away(p)?sea.plot(p,{x,y},r,s):Math.max(Math.abs(x),Math.abs(y))<size-r)&&!water(x,y,r+20)&&!onBridge(x,y,r+6)&&!coll(camp)
     &&!s.shrines.some(t=>Math.hypot(t.x-x,t.y-y)<r+90)
     &&!s.caches?.some(t=>Math.hypot(t.x-x,t.y-y)<r+110)
     &&!nodes.some(t=>s.patch[t.id]?.hp!==0&&coll(t))&&!s.build.some(t=>!house.floor(t.mode)&&(house.edge(t.mode)?house.gap({x,y},t)<r:coll(t)||t.mode===24&&!t.compact&&coll(house.foot(t))))&&!Object.values(s.players).some(t=>!t.cave&&coll(t))&&!s.mobs.some(coll)
  }
  if(p.mode===farm.bed){
    let best=26;
    for(const b of s.build){
      if(b.mode!==farm.bed||Math.abs(b.x-tx)>96||Math.abs(b.y-ty)>96)continue;
      for(const [dx,dy] of [[70,0],[-70,0],[0,70],[0,-70]]){
        const cx=b.x+dx,cy=b.y+dy,d=Math.hypot(cx-tx,cy-ty);
        if(d>=best||!free(cx,cy))continue;
        best=d;x=cx;y=cy;snapped=true
      }
    }
  }
  const ok=free(x,y);
  return {x,y,r,ok,snapped,axis:p.angle+Math.PI/2}
 }

 return { repairTarget, homeSite, preview };
}

module.exports = createConstruction;
