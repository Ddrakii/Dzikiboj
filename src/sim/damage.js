'use strict';
const skills = require('../skills.js');
const sagaRules = require('../saga.js');
const trail = require('../trail.js');
const combat = require('../combat.js');
const { dist } = require('./math.js');
const { prey } = require('./entities.js');

function createDamage({ R, sea }, { s, rnd, event, nextId }, { tactics, equipped, yieldStock, dropLoot, wear, dismount }) {
 function reward(p,xp){
   p.xp+=xp;
   if(p.xp>=p.level*60){
    p.xp-=p.level*60;p.level++;p.hp=100;
    event(p.x,p.y-60,'level','Poziom '+p.level+' · +1 pkt (P)','#ffdc55')
   }
 }
 function alarm(m){
   if(m.band===undefined)return;
   const post=s.outposts[m.band];
   if(!post)return;
   const already=post.alertUntil>s.time;
   if(already&&post.alertUntil>s.time+4)return;
   post.alertUntil=s.time+6;
   for(const guard of s.mobs)if(guard.band===m.band&&guard.hp>0)guard.anger=6;
   if(!already)event(post.x,post.y-100,'alarm','Alarm!','#ffb46f')
 }
 function hurt(m,d,p,hit={}){
  if(m.hp<=0)return;
  const incoming=hit.vx==null?Math.atan2(p.y-m.y,p.x-m.x):Math.atan2(-hit.vy,-hit.vx);
  const shield=combat.shielded(m,incoming,s.time);
  if(hit.crush&&shield){
    m.exposedUntil=s.time+1.65;
    event(m.x,m.y-29,'crack','Odsłonięty!','#ffcf69',p.id)
  }
  if(m.kit===14&&!hit.crush)d=Math.max(1,d-4);
  if(shield&&!hit.crush)d=Math.max(1,Math.round(d*.42));
  m.hp-=d;m.hit=.09;m.anger=6;
  alarm(m);
  if(m.species==='wolf')alertPack(m);
  if(p.post==null&&(m.guard||m.undead==='skeleton')&&dist(m,p)<520&&tactics.canSee(m,p))tactics.remember(m,p,true);
  event(m.x,m.y,'hit',(hit.mark||'')+'−'+d,shield&&!hit.crush?'#9cc1d8':hit.color||'#ffded1');
  Object.assign(s.events.at(-1),{cave:m.cave,foe:m.id,radius:m.r});
  if(m.hp<=0){
    // Patrol kills do not count as player quests or drop personal equipment.
    if(p.post!=null)return;
    p.kills++;
    if(dropLoot(m,p))return;
    if(m.undead){
      const gold=m.undead==='skeleton'?3:2;
      p.bag[3]+=gold;reward(p,18);
      event(m.x,m.y+25,'coin','+'+gold+' złota','#ffdb52',p.id);return
    }
    if(m.species||!m.guard&&!m.lord&&!m.queen&&!m.golem&&!m.raid&&!m.shade&&!m.servant)yieldStock(p,m,18,1);
    if(prey(m)){
      const amount=m.species==='deer'?2:1;
      p.bag[7]+=amount;reward(p,amount*7);
      event(m.x,m.y+25,'heal','Mięso +'+amount,'#ffb898',p.id);
      return
    }
    if(m.species==='wolf'&&p.job===1)p.hunts++;
    if(m.golem){
      s.golemDead=true;
      for(const player of Object.values(s.players))if(R.layer(player)===3){
        player.bag[19]++;reward(player,125);
        event(player.x,player.y-52,'level','Golem pokonany · otwórz kufer w sercu kopalni','#ffdf77',player.id)
      }
      return
    }
    if(m.queen){
      s.webs=[];s.queenDead=true;
      for(const player of Object.values(s.players))if(R.deep(player)){
        player.bag[19]++;player.bag[6]+=6;player.scrolls++;reward(player,85);
        event(player.x,player.y,'level','Królowa pokonana · +6 kryształów, esencja i zwój','#e6bbff',player.id)
      }
      return
    }
    if(m.guard){
      p.bag[3]+=3;p.bag[2]+=1;reward(p,30);
      if(m.band!==undefined&&!s.mobs.some(t=>t.band===m.band&&t.hp>0)){
        event(m.x,m.y-34,'level','Obóz zdobyty · otwórz kufer','#ffdc80')
      }else if(m.guard==='warden'){
        s.keys++;
        event(m.x,m.y-28,'key',s.keys===2?'Skarbiec otwarty!':'Klucz · 1 / 2','#ffde78');
        if(s.keys===2)s.openedAt=s.time
      }else event(m.x,m.y,'coin','+3 złota','#ffdb52');
      return
    }
    if(m.lord){
      s.cryptOpen=true;
      for(const player of Object.values(s.players)){
        if(player!==p&&(player.dead||dist(player,m)>550))continue;
        player.bag[19]++;player.bag[3]+=15;reward(player,100);
        event(player.x,player.y-52,'level','Władca pokonany! +15 złota i esencja','#ffdf77',player.id)
      }
      s.orbs=[];
      for(const z of s.mobs)if(z.servant)z.hp=0;
      return
    }
    reward(p,m.servant?5:22);
    if(!m.raid&&!m.servant){p.bag[3]+=2;p.bag[2]++;event(m.x,m.y+25,'coin','+2 złota','#ffdb52')}
  }
 }
 function damage(target,amount,source){
   if(target.dead||(!target.owner&&target.hit>0))return;
   if(!target.owner&&combat.react(target,source,s.time,(kind,text,color)=>{
     if(kind==='parry'&&source.bolt){
       // A physical projectile follows the original lane back, including obstacles.
       s.shots.push({x:source.x,y:source.y,vx:-source.vx,vy:-source.vy,mode:8,remaining:440,
         owner:target.id,id:nextId(),reflected:true,bonus:6});
       text='Odbicie!'
     }
     event(target.x,target.y-26,kind,text,color,target.id);
     if(['block','parry','breakGuard'].includes(kind)){
       const g=trail.stat(target,13);
       if(g.perk===3)target.hp=Math.min(100,target.hp+2);
       if(kind==='block'&&g.tier&&rnd()<g.tier*.05)target.guardLeft=Math.min(combat.guardMax,target.guardLeft+1);
       wear(target,13)
     }
   }))return;
   if(!target.owner)amount=Math.round(amount*(s.difficulty==='easy'?.68:s.difficulty==='hard'?1.38:1));
   for(const k of [31,14,28])if(equipped(target,k)){
     if(k!==28)amount=Math.max(1,amount-trail.armorValue(target,k));
     wear(target,k)
   }
   if(!target.owner&&skills.has(target,'guard'))amount=Math.max(0,Math.round(amount*.9));
   if(!target.owner)amount=sagaRules.protect(target,amount,s.time);
   if(amount>0&&target.sleep)delete target.sleep;
   target.hp=Math.max(0,target.hp-amount);target.hit=.3;
   event(target.x,target.y,'hit','−'+amount,'#ff9285');
   if(!target.owner&&target.hp<=0){
     target.dead=4;
     dismount(target);
     const n=Math.ceil(target.bag[3]/2);
     if(n>0){
       target.bag[3]-=n;
       const purses=target.purses??=[];
       // Water has no walkable pickup point. Recover a sailor's purse at the pier.
       const drop=target.sailing||target.aboard?sea.port:target;
       purses.unshift({x:drop.x,y:drop.y,cave:target.cave,id:nextId(),n,until:s.time+600});
       if(purses.length>3)purses.pop()
     }
   }
 }
 function alertPack(m){
   for(const wolf of s.mobs)if(wolf.species==='wolf'&&wolf.pack===m.pack&&dist(m,wolf)<370&&R.same(m,wolf))wolf.anger=6
 }

 return { reward, alarm, alertPack, hurt, damage };
}

module.exports = createDamage;
