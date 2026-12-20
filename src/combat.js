'use strict';
// A single set of measurements drives the hit tests and warning graphics.
// Rush distance measures movement of the attacker, not its weapon reach.
const Combat=(()=>{
 const patterns={
   croc:{wind:.62,travel:228,speed:735,reach:240,damage:29,recover:1.55},
   scorpion:{wind:.38,travel:0,reach:85,arc:.76,damage:20,recover:.89},
   boar:{wind:.52,travel:188,speed:590,reach:208,damage:23,recover:1.04},
   wolf:{wind:.36,travel:132,speed:535,reach:161,damage:16,recover:.79},
   shade:{wind:.46,travel:162,speed:490,reach:184,damage:19,recover:.9},
   zombie:{wind:.43,travel:0,reach:93,arc:.94,damage:18,recover:.78}
 };
 const guardMax=3,parry=.18,lockout=1.2,counterTime=1.05,axeArc=.64;
 const beatLead=.15,beatGrace=.09;
 const styles={
   0:{arc:axeArc,count:1},
   27:{arc:.34,count:1,tip:92},
   30:{arc:1.04,count:2},
   34:{arc:1.14,count:3},37:{arc:.86,count:1},38:{arc:1.1,count:2},40:{arc:.38,count:1,tip:98}
 };
 const style=mode=>styles[mode]||styles[0];
 function guardStrike(m){
   if(m.guard==='warden'||m.guard==='chief')return {reach:111,arc:Math.PI};
   return m.kit===27?{reach:126,arc:.57}:{reach:87,arc:1.2}
 }
 function shielded(m,angle,now){
   return m.kit===13&&!(m.windup>0)&&!(m.exposedUntil>now)&&Math.cos(angle-m.angle)>.42
 }
 // Only a fresh press can earn a timed hit. Holding still repeats normal attacks.
 function press(p,u,now){
   const b=p.beat;
   if(!b)return false;
   if(b.mode!==p.mode||p.block||p.digging||p.tram||p.deck||p.cart!=null||p.sleep||p.dead||u.eat||now>b.due+beatGrace){
     p.beat=null;return false
   }
   if(u.tap&&!b.pressed){
     b.pressed=true;
     b.timed=now>=b.due-beatLead-1e-8
   }
   if(p.cd>0&&u.tap)u.tap=false;
   return !!b.timed
 }
 function kind(m){
   if(m.shade)return 'shade';
   if(m.species==='croc'||m.species==='scorpion')return m.species;
   if(m.raid||m.servant||m.undead==='zombie')return 'zombie';
   return m.species==='wolf'?'wolf':'boar'
 }
 function reset(p){
   p.guardLeft=guardMax;p.brokenUntil=0;p.parryUntil=0;p.parryReady=0;
   p.recoverGuard=0;p.counter=null;p.commitUntil=0;p.beat=null
 }
 function defend(p,held,now,dt){
   if(p.guardLeft==null)reset(p);
   if(p.counter&&p.counter.until<=now)p.counter=null;
   if(p.brokenUntil>now){p.block=false;return}
   if(!p.guardLeft){p.guardLeft=guardMax;p.brokenUntil=0}
   if(held&&!p.block&&now>=p.parryReady){
     p.parryUntil=now+parry;p.parryReady=now+.58
   }
   if(!held){
     p.parryUntil=0;
     if(p.guardLeft<guardMax){
       p.recoverGuard+=dt;
       if(p.recoverGuard>=.9-1e-8){p.guardLeft++;p.recoverGuard=0}
     }
   }
   p.block=held
 }
 function counter(p,enemy,now){
   return !!p.counter&&p.counter.id===enemy.id&&p.counter.until>now
 }
 function react(p,source,now,emit){
   const melee=source?.raid!==undefined;
   function opportunity(){
     if(!melee)return;
     p.counter={id:source.id,until:now+counterTime};
     // A counter cancels melee recovery, never a ranged reload.
     if(styles[p.mode]&&p.commitUntil>now&&p.cd<=p.commitUntil-now+.001){p.cd=0;p.commitUntil=0;p.beat=null}
   }
   if(p.dash>0){
     if(melee&&!counter(p,source,now)){
       opportunity();emit('evade','Unik!','#74f5ff')
     }
     return true
   }
   if(!p.block||!source)return false;
   const angle=source.vx===undefined?Math.atan2(source.y-p.y,source.x-p.x):Math.atan2(-source.vy,-source.vx);
   if(Math.cos(angle-p.angle)<.5)return false;
   p.clang=.2;
   if(p.parryUntil>now){
     p.parryUntil=0;
     if(melee){
       source.stunnedUntil=now+.62;
       if(!source.queen&&!source.golem&&!source.dragon&&source.guard!=='warden'&&source.guard!=='chief'){
         const remaining=Math.min(36,86-Math.hypot(p.x-source.x,p.y-source.y));
         if(remaining>0)source.recoil={remaining,angle}
       }
       opportunity()
     }
     emit('parry','Parada!','#8ffbff')
   }else{
     p.recoverGuard=0;
     if(--p.guardLeft<=0){
       p.block=false;p.brokenUntil=now+lockout;p.parryReady=p.brokenUntil+.01;
       emit('breakGuard','Przełamanie!','#ffac76')
     }else emit('block','Blok!','#a6f6ff')
   }
   return true
 }
 return {style,guardStrike,shielded,press,beatLead,beatGrace,patterns,kind,parry,counterTime,guardMax,lockout,axeArc,reset,defend,react,counter}
})();
module.exports=Combat;
