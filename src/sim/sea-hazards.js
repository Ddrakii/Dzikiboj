'use strict';
const { rng, dist, clamp } = require('./math.js');

// A separate stream keeps shoreline shapes and treasure identical in old worlds.
function populateSea(seed,sea) {
  const random=rng(seed^0xdead585);
  const whirlpools=[],patrols=[];
  function place(list,count,spacing,whirls) {
    for(let i=0;i<800 && list.length<count;i++) {
      const r=whirls?180+Math.round(random()*65):80;
      const x=(random()*2-1)*(sea.limit-r-90),y=6310+r+random()*(sea.south-6390-2*r);
      const point={x,y};
      if(Math.abs(x)<540+r && y<7800)continue;
      if(list.some(q=>dist(q,point)<spacing))continue;
      if(!whirls&&whirlpools.some(w=>dist(w,point)<w.r+160))continue;
      // Use the entire footprint. A narrow cape can extend past its centre ray.
      const blocked=sea.islands.some(t=>{
        if(dist(point,t)>t.bound+r+165)return false;
        if(dist(point,t)<sea.radius(t,Math.atan2(y-t.y,x-t.x)))return true;
        return t.coast.some((d,j)=>{
          const a=j*2*Math.PI/t.coast.length;
          return Math.hypot(x-t.x-d*Math.cos(a),y-t.y-d*Math.sin(a))<r+165;
        });
      });
      if(blocked)continue;
      list.push(whirls?{x,y,r,spin:random()<.5?-1:1}:{x,y,angle:random()*Math.PI*2});
    }
  }
  place(whirlpools,16,945,true);
  place(patrols,14,1090,false);
  return {whirlpools,patrols};
}

// One travelling front for rendering and physics. Long swells break into
// smaller crests, then fade out in the lee of each island and in the shallows.
function makeSwell(sea,phase){
  const spacing=1090, speed=275, width=82;
  const origin=time=>6300+phase*110-time*speed;
  const rowAt=(y,time)=>Math.round((y-origin(time))/spacing);
  function crest(x,row,time){
    const a=phase+row*2.39+x*.0031,b=x*.0074-row*1.73;
    const y=origin(time)+row*spacing+115*Math.sin(a)+29*Math.cos(b);
    const slope=.3565*Math.cos(a)-.2146*Math.sin(b);
    const strength=clamp(.78+.46*Math.cos(b*.72+phase)+.23*Math.sin(a*5),0,1);
    return {y,slope,strength};
  }
  function exposure(x,y){
    const gap=Math.min(y-sea.shore(x),sea.nearest({x,y})?.edge??Infinity);
    return clamp((gap-122)/100,0,1);
  }
  function drift(p,time){
    const {y,slope,strength}=crest(p.x,rowAt(p.y,time),time);
    const d=(p.y-y)/width;
    if(Math.abs(d)>=1||!strength)return;
    const v=strength*exposure(p.x,p.y)*142*(1-d*d)**2/Math.hypot(1,slope);
    if(v)return {x:v*slope,y:-v};
  }
  return {rowAt,crest,exposure,drift};
}

const createBattles=require('./naval-combat.js');
const stages=['patrol','chase','aim','rush','recover'];
const sharkRange=540, rushSpeed=820, rushTime=.48;
function openWater(sea,p){
  return Math.abs(p.x)<sea.limit-52 && p.y<sea.south-52 && p.y>sea.shore(p.x)+120 &&
    !(Math.abs(p.x)<320&&p.y<6710) && !(sea.nearest(p)?.edge<80);
}
function initSharks(sea){
  return sea.patrols.map(({x,y,angle})=>({x,y,angle,stage:'patrol',left:0}));
}
function validSharks(sea,list){
  return Array.isArray(list)&&list.length===sea.patrols.length&&list.every(q=>
    q&&[q.x,q.y,q.angle,q.left].every(Number.isFinite)&&stages.includes(q.stage)&&
    q.left>=0&&q.left<=4&&openWater(sea,q));
}

function oceanTick(sea,session,damage,landscape,reward){
  const {s,event}=session;
  // Damage to a boat persists when the player lands or changes islands.
  function strike(p,hull,hp,kind){
    if(!p.sailing||p.dead)return;
    p.hull=Math.max(0,(p.hull??100)-hull);
    damage(p,hp);
    for(const mate of Object.values(s.players))if(mate.aboard===p.id)damage(mate,Math.ceil(hp*.55));
    if(p.hull>0){
      event(p.x,p.y-42,kind,'Kadłub −'+hull,'#ffb275',p.id);
      return;
    }
    event(p.x,p.y,'wreck','','#df9959');
    delete p.vessel;delete p.plating;delete p.moor;delete p.catchAt;
    if(p.logbook)delete p.logbook.plating;
    delete p.boat;delete p.hull;delete p.sailing;delete p.course;delete p.surge;
    delete p.whirlAt;
    p.x=sea.port.x;p.y=sea.port.y;p.walk=0;
    event(p.x,p.y,'rescue','Łódka rozbita!','#ffb07a',p.id);
  }

  function current(p,dt){
    const vortex=s.fleet?.vortex;
    const w=vortex&&s.time>=vortex.at&&s.time<vortex.end&&dist(vortex,p)<vortex.r?vortex:sea.whirlpools.find(w=>Math.abs(p.x-w.x)<w.r && dist(p,w)<w.r);
    if(!w)return;
    const d=dist(w,p),depth=1-d/w.r;
    const dx=(p.x-w.x)/Math.max(1,d),dy=(p.y-w.y)/Math.max(1,d);
    const pull=(45+205*depth)*Math.min(1,d/25),swirl=w.spin*(60+150*depth)*Math.min(1,d/50);
    const heading=p.course;
    sea.move(p,(-pull*dx-swirl*dy)*dt,(-pull*dy+swirl*dx)*dt);
    p.course=heading;
    if(depth>.22 && !(p.whirlAt>s.time+1e-8)){
      p.whirlAt=s.time+.65;
      strike(p,depth>.62?23:10,depth>.62?10:5,'whirl');
    }
  }

  function swim(q,step){
    const next={x:q.x+step*Math.cos(q.angle),y:q.y+step*Math.sin(q.angle)};
    if(!openWater(sea,next))return false;
    q.x=next.x;q.y=next.y;return true;
  }
  function recover(q){
    q.stage='recover';q.left=1.65;
  }
  function sharkTurn(q,home,boats,dt){
    const remaining=q.left;
    q.left=Math.max(0,remaining-dt);
    if(q.stage==='aim'){
      if(!q.left){q.stage='rush';q.left=rushTime}
      return;
    }
    if(q.stage==='rush'){
      const step=Math.min(dt,remaining)*rushSpeed;
      if(!swim(q,step)){q.angle+=Math.PI;recover(q);return}
      const nose={x:q.x+42*Math.cos(q.angle),y:q.y+42*Math.sin(q.angle)};
      const victim=boats.find(p=>p.sailing&&!p.dead&&dist(p,nose)<61);
      if(victim){
        strike(victim,14,20,'bite');
        recover(q);
      }else if(!q.left)recover(q);
      return;
    }
    if(q.stage==='recover'&&q.left>0){
      q.angle+=dt*1.6;
      if(!swim(q,dt*102))q.angle+=Math.PI;
      return;
    }
    let target,range=sharkRange;
    for(const p of boats){
      if(!p.sailing||p.dead||dist(p,home)>1000||!openWater(sea,p))continue;
      const d=dist(q,p);
      if(d<range){target=p;range=d}
    }
    if(target&&range<300){
      q.angle=Math.atan2(target.y-q.y,target.x-q.x);
      q.stage='aim';q.left=.64;
      event(q.x,q.y,'fin','','',target.id);
      return;
    }
    q.stage=target?'chase':'patrol';
    const a=home.angle+s.time*.46;
    const goal=target||{x:home.x+Math.cos(a)*184,y:home.y+Math.sin(a)*184};
    const turn=Math.atan2(goal.y-q.y,goal.x-q.x)-q.angle;
    const turnRate=(target?6:2.5)*dt;
    q.angle+=clamp(Math.atan2(Math.sin(turn),Math.cos(turn)),-turnRate,turnRate);
    if(!swim(q,dt*(target?300:92)))q.angle+=Math.PI*.82;
  }

  const navy=createBattles(sea,session,reward,damage,strike);
  session.navy=navy;
  return function tickOcean(players,dt){
    const boats=players.filter(p=>p.sailing&&!p.dead&&!p.roomSea);
    navy.update(players,boats,dt);
    if(!boats.length){delete s.sharks;navy.deck.settle(players);return}
    s.sharks??=initSharks(sea);
    const {storm,wind}=sea.weather(s.time);
    for(const p of boats){
      if(!p.sailing||p.dead)continue;
      const push=sea.swell.drift(p,s.time);
      const flow=landscape.outflow(p.x,p.y);
      const gust=p.logbook?.gems[4]?0:storm*sea.swell.exposure(p.x,p.y);
      if(push||flow||gust){
        const heading=p.course;
        const scale=1+gust*.78;
        sea.move(p,((push?.x||0)*scale+(flow?.x||0)+gust*66*Math.cos(wind))*dt,
                   ((push?.y||0)*scale+(flow?.y||0)+gust*66*Math.sin(wind))*dt);
        p.course=heading;
      }
      current(p,dt);
    }
    for(let i=0;i<s.sharks.length;i++){
      const q=s.sharks[i];q.hp??=92;
      if(q.hp<=0){
        q.returnAt??=s.time+145;
        if(q.returnAt<=s.time)s.sharks[i]={...sea.patrols[i],stage:'patrol',left:0,hp:92};
      }else sharkTurn(q,sea.patrols[i],boats,dt)
    }
    navy.deck.settle(players);
  };
}

module.exports={ makeSwell, populateSea, oceanTick, validSharks, rushSpeed, rushTime };
