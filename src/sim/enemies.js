'use strict';
const sagaRules = require('../saga.js');
const combat = require('../combat.js');
const house = require('../house.js');
const { dist } = require('./math.js');
const { prey } = require('./entities.js');

function createEnemies(map, session, { movement, journey, extra, saga, alarm, alertPack, hurt, damage }) {
 const { R, town, inVillage, landscape } = map;
 const { wet } = landscape;
 const { s, event, spawn } = session;
 const { obstacle, localBuild, move, tactics } = movement;

 function lordTurn(m,live,dt){
   const target=live.filter(p=>!p.dead&&dist(p,m)<(m.engaged||m.anger>0?540:375)&&R.clear(m,p,s))
     .sort((a,b)=>dist(a,m)-dist(b,m))[0];
   m.engaged=!!target;
   if(!target){
     m.charge=0;m.cd=1.6;m.summon=3;
     for(const z of s.mobs)if(z.servant)z.hp=0;
     return
   }
   m.summon-=dt;
   if(m.summon<=0){
     m.summon=8;
     const count=s.mobs.filter(z=>z.servant&&z.hp>0).length;
     for(let j=0;j<Math.min(2,4-count);j++){
       const a=s.time+j*Math.PI;
       spawn(m.x+Math.cos(a)*144,m.y+Math.sin(a)*144);
       const z=s.mobs.at(-1);
       Object.assign(z,{servant:true,max:42,hp:42});
       move(z,0,0);event(z.x,z.y,'summon','','#4aff9b')
     }
   }
   if(m.charge>0){
     m.charge=Math.max(0,m.charge-dt);
     if(!m.charge){
       for(const offset of m.fan){
         const a=m.angle+offset;
         s.orbs.push({x:m.x,y:m.y,vx:Math.cos(a),vy:Math.sin(a),range:620})
       }
       event(m.x,m.y,'cast','','#4aff9b');m.cd=m.hp<m.max/2?1.1:1.48
     }
   }else if(m.cd<=0){
     const aim=tactics.predict(m,target,.28,60);
     m.angle=Math.atan2(aim.y-m.y,aim.x-m.x);
     m.fan=m.hp<=m.max/2?[-.32,0,.32]:[0];m.charge=.85;
     event(m.x,m.y,'warning')
   }
 }
 // Freeze aim at the start of the warning. A charge uses the regular
 // movement solver in short steps and stops at the first contact.
 function enemyAttack(m,live,dt){
   const attack=m.attack,k=combat.patterns[attack.kind];
   function finish(){
     m.attack=null;m.cd=k.recover;
     m.recoveryUntil=s.time+.29
   }
   if(attack.wait>0){
     const spent=Math.min(dt,attack.wait);
     attack.wait-=spent;dt-=spent;
     if(attack.wait>1e-8)return;
     attack.wait=0;
     if(!k.travel){
       for(const p of live){
         const d=dist(m,p);
         if(d>k.reach+p.r||p.dead||!R.same(m,p))continue;
         const facing=Math.cos(Math.atan2(p.y-m.y,p.x-m.x)-m.angle);
         if(facing<Math.cos(k.arc)||!tactics.canSee(m,p))continue;
         damage(p,k.damage,m)
       }
       event(m.x,m.y,'claw');s.events.at(-1).angle=m.angle;
       finish();return
     }
   }
   let travel=Math.min(attack.left,k.speed*dt);
   const dx=Math.cos(m.angle),dy=Math.sin(m.angle);
   while(travel>1e-8){
     const step=Math.min(7,travel),x=m.x,y=m.y;
     move(m,dx*step,dy*step);travel-=step;attack.left-=step;
     const wall=s.build.find(b=>b.hp>0&&obstacle(b)&&
       (house.edge(b.mode)?house.gap(m,b):dist(m,b)-b.r)<=m.r+1&&
       (b.x-m.x)*dx+(b.y-m.y)*dy>0);
     if(wall){
       if(wall.mode===3)hurt(m,27,s.players[wall.owner]||live[0]);
       damage(wall,18,m);finish();return
     }
     if((m.x-x)*dx+(m.y-y)*dy<step*.68){finish();return}
     const p=live.find(p=>!p.dead&&R.same(m,p)&&dist(m,p)<=m.r+p.r+1&&
       !house.blocked(m,p,s.build)&&R.clear(m,p,s));
     if(p){damage(p,k.damage,m);finish();return}
   }
   if(attack.left<=1e-8)finish()
 }
 function guardTurn(m,live,dt){
   const ranged=m.guard==='bow'||m.undead==='skeleton',heavy=m.guard==='warden'||m.guard==='chief';
   const home={x:m.homeX,y:m.homeY},strike=combat.guardStrike(m),range=ranged?365:strike.reach;
   const potential=live.filter(p=>!p.dead&&R.same(m,p));
   if(m.windup>0){
     m.windup=Math.max(0,m.windup-dt);
     if(m.windup>0)return;
     if(ranged){
       for(const offset of m.volley?[-.23,0,.23]:[0]){
          const a=m.angle+offset;
          s.bolts.push({x:m.x,y:m.y,vx:Math.cos(a),vy:Math.sin(a),range:440})
        }
        m.volley=false;
       event(m.x,m.y,'bolt')
     }else{
       for(const t of [...potential,...s.build]){
         if(house.floor(t.mode)||house.blocked(m,t,s.build)||dist(m,t)>range+t.r||!R.clear(m,t,s))continue;
         if(t.bag&&tactics.covered(m,t))continue;
         if(!heavy&&Math.cos(Math.atan2(t.y-m.y,t.x-m.x)-m.angle)<Math.cos(strike.arc))continue;
         damage(t,heavy?25:m.kit===27?19:14,m)
       }
       event(m.x,m.y,heavy?'slam':'slash','',null,null);
       Object.assign(s.events.at(-1),{angle:m.angle,...strike})
     }
     if(m.guard==='chief'&&m.hp<=m.max/2&&!m.followUp&&!(m.stunnedUntil>s.time)){
        m.followUp=true;m.windup=.64;
        event(m.x,m.y,'windup');return
      }
      m.followUp=false;
      m.cd=heavy?1.4:ranged?1.48:.94;
     return
   }
   if(m.hit>0)return;
   const sight=m.anger>0?495:ranged?350:heavy?300:235;
   let target=tactics.select(m,potential,sight);
   if(target){alarm(m);m.searching=false}
   if(!target){
     const last=tactics.search(m);
     m.searching=!!last;
     if(last){
       if(last===m)return;
       if(ranged&&tactics.strafe(m,last,dt,false))return;
       tactics.approach(m,last,dt*110);return
     }
     if(dist(m,home)>90){tactics.approach(m,home,dt*70);return}
     target={x:m.homeX+Math.cos(m.id+s.time*.66)*31,y:m.homeY+Math.sin(m.id+s.time*.58)*26};
     if(!R.clear(m,target,s))target=home;
     if(dist(m,target)<3)return;
     m.angle=Math.atan2(target.y-m.y,target.x-m.x);
     move(m,Math.cos(m.angle)*dt*48,Math.sin(m.angle)*dt*48);
     return
   }
   const nearest=dist(m,target);
   m.angle=Math.atan2(target.y-m.y,target.x-m.x);
   if(nearest<range){
     if(m.cd<=0){
       if(ranged){
         const lead=tactics.predict(m,target,.18+nearest/1400,Math.min(85,nearest*.45));
         m.angle=Math.atan2(lead.y-m.y,lead.x-m.x)
       }
       if(m.band!==undefined&&ranged){
          m.shotNo=(m.shotNo||0)+1;
          m.volley=m.shotNo%3===0
        }
        m.windup=heavy?.85:m.volley?.96:ranged?.68:.49;
       event(m.x,m.y,'windup')
     }else if(ranged&&m.cd>.28&&nearest>88){
       tactics.strafe(m,target,dt,true)
     }
   }else{
     const step=dt*(heavy?100:134);
     if(!R.clear(m,target,s,m.r-1)||tactics.covered(m,target,m.r-1))tactics.approach(m,target,step);
     else tactics.walk(m,m.angle,step)
   }
 }
 function flee(m,threat,dt){
   if(m.hit>0)return;
   const hare=m.species==='hare',step=dt*(hare?278:246);
   const away=Math.atan2(m.y-threat.y,m.x-threat.x);
   // Try a flank when a tree or the edge of the map blocks escape.
   const turn=m.id%2?1:-1;
   for(const offset of [0,.82,-.82,1.63,-1.63]){
     const a=away+turn*offset,dx=Math.cos(a)*step,dy=Math.sin(a)*step;
     const x=m.x,y=m.y;
     move(m,dx,dy);
     if((m.x-x)*dx+(m.y-y)*dy>step*step*.45){m.angle=a;return}
     m.x=x;m.y=y
   }
 }
 function petTurn(p,dt){
   const dog=p.pet;
   dog.cd-=dt;
   if(!R.same(dog,p)||dist(p,dog)>365){dog.x=p.x;dog.y=p.y;dog.cave=p.cave}
   const enemy=s.mobs.filter(m=>m.hp>0&&!prey(m)&&dist(m,p)<195&&R.clear(dog,m,s))
     .sort((a,b)=>dist(a,p)-dist(b,p))[0];
   const t=enemy||p;
   dog.angle=Math.atan2(t.y-dog.y,t.x-dog.x);
   if(dist(dog,t)>(enemy?enemy.r+32:67))move(dog,Math.cos(dog.angle)*dt*264,Math.sin(dog.angle)*dt*264);
   else if(enemy&&dog.cd<=0){hurt(enemy,10,p);dog.cd=.9}
 }
 function queenTurn(m,live,dt){
   const target=live.filter(p=>dist(p,m)<565&&R.clear(m,p,s)).sort((a,b)=>dist(a,m)-dist(b,m))[0];
   if(!target){m.cast=null;return}
   m.angle=Math.atan2(target.y-m.y,target.x-m.x);
   if(m.cast){
     if(s.time>=m.cast.at){
       s.webs.push({...m.cast,until:s.time+6});
       m.cast=null;m.cd=m.hp<m.max/2?1.4:2.4
     }
   }else if(m.cd<=0){
     const aim=tactics.predict(m,target,.36,78);
     m.cast={x:aim.x,y:aim.y,at:s.time+.78}
   }
   else if(dist(target,m)<85){
     if(!m.bite||s.time>=m.bite){damage(target,19,m);m.bite=s.time+1.2}
   }else if(dist(m,R.nest)<300||dist(target,R.nest)<300){
     move(m,Math.cos(m.angle)*dt*95,Math.sin(m.angle)*dt*95)
   }
 }

 function updateEnemies(live, dt) {
  const wolves=s.mobs.filter(m=>m.species==='wolf'&&m.hp>0);
  for(const m of s.mobs){
    if(m.hp<=0)continue;
    m.cd-=dt;m.hit-=dt;m.anger-=dt;
    if(m.recoil){
      const kick=m.recoil,d=Math.min(kick.remaining,dt*240);
      move(m,Math.cos(kick.angle)*d,Math.sin(kick.angle)*d);
      kick.remaining-=d;if(kick.remaining<.001)m.recoil=null
    }
    if(m.venom>s.time&&s.time>=m.tock&&s.players[m.poisoner]){
      m.tock=s.time+1;hurt(m,6,s.players[m.poisoner]);if(m.hp<=0)continue
    }else if(m.venom<=s.time){delete m.venom;delete m.tock}
    if(m.stunnedUntil>s.time)continue;
    if(m.champion!=null){saga.monster(m,live,dt,tactics);continue}
    if(town.avoid(m,dt,move))continue;
    if(m.blood){saga.invader(m,live,dt,tactics);continue}
    if(m.attack){enemyAttack(m,live,dt);continue}
    if(m.recoveryUntil>s.time)continue;
    if(m.bat||m.dragon){extra.monster(m,live,dt,tactics);continue}
    if(m.golem){journey.golem(m,live,dt);continue}
    if(m.queen){queenTurn(m,live,dt);continue}
    if(m.lord){lordTurn(m,live,dt);continue}
    if(m.undead&&!live.some(p=>R.inYard(p,475)))continue;
    if(m.guard||m.undead==='skeleton'){guardTurn(m,live,dt);continue}
    if(!live.length)continue;
    const wolf=m.species==='wolf';
    let target=null,range=m.raid||m.servant?Infinity:m.anger>0?440:m.undead?305:wolf?285:m.species==='croc'?320:m.species==='scorpion'?262:m.shade?355:223;
    for(const p of live){
      if(p.dead||m.undead&&!R.inYard(p,90)||Math.abs(p.x-m.x)>=range||Math.abs(p.y-m.y)>=range||!R.same(m,p))continue;
      if(!m.raid&&inVillage(p))continue;
      const d=dist(p,m);
      if(d<range&&(!R.relief.crosses(m,p)||m.raid)){target=p;range=d}
    }
    if(prey(m)){
      for(const other of wolves){
        if(other.hp<=0||Math.abs(m.x-other.x)>=range||Math.abs(m.y-other.y)>=range)continue;
        const d=dist(m,other);
        if(d<range){target=other;range=d}
      }
      if(target){flee(m,target,dt);continue}
    }
    if(wolf&&target&&m.anger<=0)alertPack(m);
    if(m.raid){
      const owner=s.players[s.shrines[s.active]?.owner];
      if(owner&&!owner.dead&&!sagaRules.active(owner,4,s.time)&&R.same(m,owner)){target=owner;range=dist(m,owner)}
    }
    if(m.heard?.until>s.time&&dist(m,m.heard)>48&&(!target||range>300&&dist(m,m.heard)+95<range)){
      target=m.heard;range=dist(m,target)
    }
    const step=dt*(target?(m.raid?161:wolf?205:m.species==='croc'?(wet(m.x,m.y)?245:124):m.species==='scorpion'?181:m.shade?182:143):27);
    if(!target){
      const x=m.homeX+Math.cos(s.time*.49+m.id)*64,y=m.homeY+Math.sin(s.time*.37+m.id)*43;
      m.angle=Math.atan2(y-m.y,x-m.x);
      if(m.hit<=0&&Math.hypot(x-m.x,y-m.y)>3)tactics.walk(m,m.angle,step);
      continue
    }
    const kind=combat.kind(m),pattern=combat.patterns[kind];
    const blocked=house.blocked(m,target,s.build);
    const clearance=pattern.travel||range>pattern.reach?m.r+1:3;
    const lane=!blocked&&R.clear(m,target,s,clearance)&&!tactics.covered(m,target,clearance);
    const side=wolf&&target.bag?tactics.pack(m,target):0;
    m.angle=Math.atan2(target.y-m.y,target.x-m.x);
    if(target.bag&&lane&&range<=pattern.reach&&m.cd<=0&&tactics.reserve(m,target)){
      if(wolf||m.species==='croc'){
        const point=tactics.predict(m,target,wolf?.12:.17,Math.min(32,range*.24));
        m.angle=Math.atan2(point.y-m.y,point.x-m.x)
      }
      m.attack={kind,wait:pattern.wind,left:pattern.travel};
      event(m.x,m.y,'windup');continue
    }
    if(m.hit>0)continue;
    if(!lane){
      // Try a gap before attacking an enclosure. Barricades still withstand the first impact.
      const gate=kind==='boar'&&m.cd<=0&&localBuild(m).find(b=>b.mode===6&&b.hp>0&&dist(m,b)<m.r+b.r+12&&dist(target,b)<range);
      if(!gate&&tactics.approach(m,target,step,blocked))continue;
      if(m.cd<=0)for(const b of localBuild(m)){
        if(gate&&b!==gate||!b.owner||b.hp<=0||!obstacle(b)||dist(b,target)>range+24)continue;
        const gap=house.edge(b.mode)?house.gap(m,b):dist(m,b)-b.r;
        if(gap>m.r+12||house.blocked(m,b,s.build)||!R.clear(m,b,s))continue;
        m.angle=Math.atan2(b.y-m.y,b.x-m.x);m.cd=wolf?1.15:1;
        if(b.mode===3)hurt(m,27,s.players[b.owner]||live[0]);
        damage(b,15,m);break
      }
      continue
    }
    if(range<=m.r+(target.r||14)+12&&!side)continue;
    if(side){
      // Stay on the chosen flank between pounces. Never bend a committed leap.
      const offset=range<84?1.48:range<170?1.04:.75;
      const aim=m.angle+side*offset;
      if(tactics.walk(m,aim,step*(range<100?.64:1))){m.angle=aim;continue}
    }
    if(!tactics.walk(m,m.angle,step))tactics.approach(m,target,step)

  }
 }

 function separateEnemies() {
  // Resolve overlapping pairs in neighbouring cells, keeping bosses anchored.
  const groups=new Map();
  for(const a of s.mobs){
    if(a.hp<=0)continue;
    const k=Math.floor(a.x/100)*512+Math.floor(a.y/100);
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
      const group=groups.get(k+i*512+j);
      if(!group)continue;
      for(const b of group){
        const reach=a.r+b.r;
        if(!R.same(a,b)||Math.abs(a.x-b.x)>=reach||Math.abs(a.y-b.y)>=reach)continue;
        const d=dist(a,b),gap=reach-d;
        if(gap<=0)continue;
        const x=d?(a.x-b.x)/d:1,y=d?(a.y-b.y)/d:0;
        const f=a.lord||a.queen||a.dragon?0:b.lord||b.queen||b.dragon?1:.5;
        if(f)move(a,x*gap*f,y*gap*f);
        if(f<1)move(b,-x*gap*(1-f),-y*gap*(1-f))
      }
    }
    if(!groups.has(k))groups.set(k,[]);
    groups.get(k).push(a)
  }
 }

 function respawnWildlife(live) {
  for(const m of s.mobs)if(m.species&&m.hp<=0){
    s.returning.push({species:m.species,x:m.homeX,y:m.homeY,r:m.r,max:m.max,pack:m.pack,at:s.time+105})
  }
  s.returning=s.returning.filter(t=>{
    if(t.at>s.time)return true;
    if(inVillage(t,65))return false;
    if(live.some(p=>dist(p,t)<480)||s.build.some(b=>dist(b,t)<125)){
      t.at=s.time+15;return true
    }
    spawn(t.x,t.y);
    Object.assign(s.mobs.at(-1),{species:t.species,pack:t.pack,r:t.r,hp:t.max,max:t.max});
    return false
  });
 }

 return { petTurn, updateEnemies, separateEnemies, respawnWildlife };
}

module.exports = createEnemies;
