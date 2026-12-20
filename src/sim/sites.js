'use strict';
const house = require('../house.js');
const farm = require('../farm.js');
const { dist } = require('./math.js');

function createSites({ R, landscape, camp }) {
 const { water, onBridge } = landscape;
 const night=t=>t%300>=190&&t%300<280;
 const bedtime=t=>t%300>=164;
 const warmAt=(p,s)=>!p.deck&&!p.cave&&(dist(p,camp)<132||s.build.some(b=>b.mode===4&&dist(p,b)<132));
 // Match the highlighted object to the one E will use, even in a dense base.
 function station(p,s,angle=p.angle,filter='all'){
  if(p.dead||p.cave||p.deck||R.below(p))return;
  let chosen,best=Infinity;
  function consider(b){
    const mode=b===camp?4:b.mode;
    if(filter==='workshop'&&mode!==12||filter==='chest'&&mode!==16||filter==='garden'&&!farm.isFarm(b))return;
    if(mode!==4&&mode!==12&&mode!==16&&mode!==24&&!farm.isFarm(b))return;
    const reach=mode===4?132:mode===12?112:mode===16?110:farm.reach;
    const point=house.nearest(b,p);
    if(b.hp<=0||Math.abs(point.x-p.x)>=reach||Math.abs(point.y-p.y)>=reach)return;
    const d=dist(point,p);
    if(d>=reach||!R.clear(p,point,s)||house.blocked(p,point,s.build))return;
    const dot=Math.cos(Math.atan2(point.y-p.y,point.x-p.x)-(angle||0));
    const score=d<22?95:d+105*(1-dot);
    if(score<best){best=score;chosen=b}
  }
  if(filter==='all')consider(camp);
  for(const b of s.build)consider(b);
  return chosen
 }
 const nearChest=(p,s)=>station(p,s,p.angle,'chest')||(p.sailing&&p.vessel>=3&&p.hold)||(!p.dead&&!R.below(p)&&p.horse&&p.panniers&&(p.riding||dist(p,p.horse)<110&&R.clear(p,p.horse,s)&&!house.blocked(p,p.horse,s.build))?p.horse:null);
 const nearWolf=(p,s)=>s.mobs.find(m=>m.species==='wolf'&&m.hp>0&&dist(m,p)<125&&R.clear(p,m,s));
 function fishingSpot(p){
  if(!R.below(p)){
    if(onBridge(p.x,p.y))return;
    const spot=water(p.x,p.y,72);
    if(!spot)return;
    const k=Math.min(1,135/Math.max(1,dist(spot,p)));
    return {x:p.x+(spot.x-p.x)*k,y:p.y+(spot.y-p.y)*k}
  }
  return R.lakes.find(t=>dist(t,p)<185)
 }
 function pickWall(p){
  if(!R.below(p)||R.zone(p))return;
  let best=.55,wall;
  for(const b of R.near(p)){
    const d=dist(b,p),dot=Math.cos(Math.atan2(b.y-p.y,b.x-p.x)-p.angle);
    if(d<112&&dot>best&&R.soft(b.col,b.row)&&R.clear(p,{x:b.x-38*(b.x-p.x)/d,y:b.y-38*(b.y-p.y)/d},2)){
      best=dot;wall=b
    }
  }
  return wall
 }
 function nearCache(p,s){
  if(p.dead||R.below(p))return;
  return s.caches?.find(t=>Math.abs(p.x-t.x)<102&&!p.seals?.includes(t.id)&&dist(t,p)<102&&R.clear(p,t,s)&&!house.blocked(p,t,s.build))
 }
 function nearPurse(p,s){
  return p.purses?.find(t=>t.until>s.time&&dist(p,t)<=94&&R.clear(p,t,s)&&!house.blocked(p,t,s.build))
 }

 return { station, night, bedtime, warmAt, nearChest, nearWolf, fishingSpot, nearCache, nearPurse, pickWall };
}

module.exports = createSites;
