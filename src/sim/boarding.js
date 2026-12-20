'use strict';
const {dist}=require('./math.js');

// A rope belongs to one corsair and one captain. Once the pirates jump,
// their fight belongs to the victim's deck even if the corsair sinks.
const hookTime=1.75, counterWindow=.46, recovery=.58;
const reach=ship=>ship.vessel>=3?202:173;
const captain=(s,p)=>p.aboard?s.players[p.aboard]:p;
function status(s,p){
  const ship=captain(s,p);
  if(!ship?.sailing||p.dead||ship.dead)return;
  const raid=ship.deckRaid;
  if(raid){
    const target=raid.foes.reduce((a,b)=>a.at<=b.at?a:b);
    const left=Math.max(0,target.at-s.time);
    return {ship,raid,target,left,counter:left<=counterWindow,ready:!(p.repelAt>s.time)}
  }
  const hook=s.fleet?.corsairs.find(t=>t.hp>0&&t.hook===ship.id);
  if(hook)return {ship,hook,left:Math.max(0,hookTime-hook.board)}
}
function release(q,now){
  q.board=0;delete q.hook;
  q.retry=now+5
}
function createBoarding({s,event},strike,reward){
  function message(ship,type,label,color){
    event(ship.x,ship.y-64,type,label,color)
  }
  function approach(q,index,ship,dt){
    if(q.hook!=null&&q.hook!==ship.id)release(q,s.time);
    if(ship.surge>0){
      if(q.hook!=null)message(ship,'rope','Zerwano linę!','#aaffdc');
      release(q,s.time);return
    }
    if(q.retry>s.time||ship.deckRaid||ship.safeDeck>s.time)return;
    if(q.hook==null){
      q.hook=ship.id;q.board=0;
      message(ship,'hook','Hak! Użyj zrywu','#ffdc91')
    }
    q.board+=dt;
    if(q.board+1e-8<hookTime)return;
    release(q,s.time);q.retry=s.time+13;
    strike(ship,12,6,'bite');
    if(!ship.sailing||ship.dead)return;
    delete ship.catchAt;
    const side=Math.sin(Math.atan2(q.y-ship.y,q.x-ship.x)-ship.course)<0?-1:1;
    const foes=[{side,hp:2,at:s.time+1.6}];
    if(ship.vessel>=3)foes.push({side:-side,hp:2,at:s.time+2.72});
    ship.deckRaid={source:index,start:s.time,foes,stolen:0};
    message(ship,'board','Piraci na pokładzie!','#ffbc82')
  }
  function repel(p){
    const action=status(s,p);
    if(!action?.raid||!action.ready)return false;
    const {ship,raid,target,counter}=action;
    p.repelAt=s.time+recovery;
    target.hp-=counter?2:1;
    target.flash=s.time+.2;
    if(target.hp>0){
      message(ship,'sabre','Cięcie','#ffe294');
      return true
    }
    raid.foes.splice(raid.foes.indexOf(target),1);
    p.kills++;reward(p,12);
    if(raid.foes.length)message(ship,'sabre',counter?'Kontra!':'Pirat za burtą!','#aaffdc');
    else{
      ship.bag[3]+=raid.stolen;
      delete ship.deckRaid;ship.safeDeck=s.time+8;
      const back=raid.stolen?' · odzyskano '+raid.stolen+' złota':'';
      message(ship,'repelled',(counter?'Kontra! ':'')+'Pokład wolny'+back,'#b3ffb2')
    }
    return true
  }
  function settle(players){
    const ships=s.fleet?.corsairs||[];
    for(const q of ships)if(q.hook!=null){
      const p=s.players[q.hook];
      if(!q.hp||!p?.sailing||p.dead||p.roomSea||p.deckRaid||dist(p,q)>=reach(p)+52)release(q,s.time)
    }
    for(const p of players){
      const raid=p.deckRaid;
      if(!raid)continue;
      if(!p.sailing||p.dead){delete p.deckRaid;continue}
      if(s.time>=raid.start+10){
        const q=ships[raid.source];
        if(q?.hp)q.plunder=(q.plunder||0)+raid.stolen;
        else p.bag[3]+=raid.stolen;
        delete p.deckRaid;p.safeDeck=s.time+6;
        message(p,'rope',q?.hp&&raid.stolen?'Piraci uciekli ze złotem':'Piraci za burtą','#ffe294');
        continue
      }
      for(const foe of raid.foes){
        if(foe.at>s.time)continue;
        foe.at=s.time+2.5;
        const amount=Math.min(3,p.bag[3]);
        p.bag[3]-=amount;raid.stolen+=amount;
        strike(p,7,9,'bite');
        if(!p.sailing||p.dead){delete p.deckRaid;break}
        if(amount)message(p,'rope','Skradziono '+amount+' złota','#ffad72')
      }
    }
  }
  return {approach,repel,settle}
}
function valid(s){
  const ships=s.fleet?.corsairs||[];
  const gold=n=>Number.isSafeInteger(n)&&n>=0;
  if(ships.some(q=>q.plunder!=null&&!gold(q.plunder)||q.hook!=null&&
    (!s.players[q.hook]?.sailing||!Number.isFinite(q.board)||q.board<0||q.board>hookTime)))return false;
  return Object.values(s.players).every(p=>{
    const a=p.deckRaid;
    return !a||p.sailing&&!p.aboard&&!p.roomSea&&Number.isInteger(a.source)&&!!ships[a.source]&&
      Number.isFinite(a.start)&&a.start<=s.time&&gold(a.stolen)&&a.stolen<=24&&
      Array.isArray(a.foes)&&a.foes.length>0&&a.foes.length<=2&&a.foes.every(t=>
        t&&[1,2].includes(t.hp)&&[-1,1].includes(t.side)&&Number.isFinite(t.at))
  })
}
module.exports={createBoarding,status,release,valid,reach,hookTime,counterWindow};
