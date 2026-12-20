'use strict';
function combatArc(r,a,b,color,width){
 c.beginPath();c.arc(0,0,r,a,b);paint(null,color,width)
}
function dangerZone(m){
 const attack=m.attack,k=Combat.patterns[attack.kind],ratio=1-attack.wait/k.wind;
 at(m.x,m.y,1,m.angle);
 if(!attack.wait){
   for(const side of [-1,1]){
     line([-70,side*18,-19,side*23],'#fff4cd9e',3);
     line([-43,side*27,-10,side*24],'#ff8b5580',2)
   }
 }else{
   const edge=attack.wait<=.16?'#ffeb9e':'#ffaf72';
   if(k.travel){
     const r=m.r+1;
     const lane=(length,fill,outline,width)=>{
       c.beginPath();c.moveTo(0,-r);c.lineTo(length,-r);
       c.arc(length,0,r,-Math.PI/2,Math.PI/2);
       c.lineTo(0,r);c.closePath();paint(fill,outline,width)
     };
     lane(k.travel,'#e1252945','#7f2722',4);
     lane(k.travel,null,edge,2);
     lane(k.travel*ratio,'#ff432977',null,0);
     for(let i=53;i<k.travel+10;i+=31){
       line([i-7,-9,i+2,0,i-7,9],'#983625',6);
       line([i-7,-9,i+2,0,i-7,9],i<=k.travel*ratio+16?'#fff5b9':'#ffbf888f',3)
     }
   }else{
     const sector=(r,fill,outline,width)=>{
       c.beginPath();c.moveTo(0,0);c.arc(0,0,r,-k.arc,k.arc);c.closePath();paint(fill,outline,width)
     };
     sector(k.reach,'#e1252945','#84272c',4);
     sector(k.reach,null,edge,2);
     sector(30+(k.reach-30)*ratio,'#ff432979','#ffdf9a',2)
   }
   combatArc(34,-Math.PI/2,Math.PI*1.5,'#632e29',6);
   combatArc(34,-Math.PI/2,ratio*TAU-Math.PI/2,edge,3.8)
 }
 end()
}
function strikeFlash(e,t){
 if(t>=.22)return;
 const k=Combat.patterns.zombie;
 at(e.x,e.y,1,e.angle);
 c.globalAlpha=1-t/.22;
 for(const r of [62,73,84]){
   const a=(t/.22)*1.5-k.arc;
   combatArc(r,a,Math.min(a+1.1,k.arc),'#ffedab',4)
 }
 end()
}
function counterMark(m,time,p){
 const f=clamp(time/Combat.counterTime,0,1);
 at(m.x,m.y);
 combatArc(m.r+9,-Math.PI/2,TAU*f-Math.PI/2,'#163945',7);
 combatArc(m.r+9,-Math.PI/2,TAU*f-Math.PI/2,'#84ffff',3.6);
 const y=-m.r-18;
 at(m.x>=p.x?14:-14,0);
 box(-41,y-22,82,21,6,'#163945','#81f9ff',2);
 label('Kontra ×2',0,y-12,12,'#acffff','center',0);
 poly([-6,y,6,y,0,y+6],'#81f9ff');end();end()
}
function damageLabels(hits,p,now,halfWidth){
 const seen=new Set(),placed=[];
 c.save();c.font='900 16px "Segoe UI",sans-serif';
 for(let i=hits.length-1;i>=0;i--){
   const e=hits[i],t=now-e.t;
   if(seen.has(e.foe))continue;
   seen.add(e.foe);
   const half=c.measureText(e.label).width/2+5,side=e.x>=p.x?1:-1;
   let x=e.x+side*(half+(e.radius||22)+10),y=e.y-10-25*t;
   const limit=halfWidth-half-7;
   if(Math.abs(x-p.x)>limit){x=clamp(e.x,p.x-limit,p.x+limit);y-=44}
   for(let j=0;j<6&&placed.some(b=>Math.abs(b.x-x)<half+b.half&&Math.abs(b.y-y)<21);j++)y-=22;
   placed.push({x,y,half});c.globalAlpha=clamp((.63-t)*5,0,1);
   label(e.label,x,y,16,e.color,'center',4)
 }
 c.restore()
}
function swingTrail(e,t){
 const f=t/.21;
 if(f<0||f>=1)return;
 at(e.x,e.y,1,e.angle);
 const {arc,tip}=Combat.style(e.mode),r=e.reach;
 const color=e.counter?'#94ffff':e.rhythm?'#ffda67':e.mode===34?'#77ffda':e.tip?'#c9ff83':'#fff2c4';
 c.globalAlpha*=1-f*f;
 if(tip){
   const x=r-33+Math.min(1,f*3)*33;
   poly([x-66,-3,x-11,-5,x+6,0,x-11,5,x-66,3],color+'77');
   line([x-51,0,x+6,0],color,3);
   line([x-10,-9,x+5,0,x-10,9],color,3)
 }else{
   const head=arc-2*arc*Math.min(1,f*1.6),tail=Math.min(arc,head+1.35);
   for(const [dr,w,alpha] of [[-13,19,.17],[-4,9,.36],[0,2.8,.96]]){
     c.globalAlpha=(1-f*f)*alpha;combatArc(r+dr,head,tail,color,w)
   }
   at(0,0,1,head);poly([r-30,-2,r+4,0,r-10,4],color);end()
 }
 end()
}
function strikeMeter(p,s){
 const b=p.beat,time=b?.due-s.time;
 const y=(p.block||p.guardLeft<3)?72:61;
 if(!b||time< -Combat.beatGrace){
   if(p.commitUntil>s.time)gauge(p.x,p.y+y,46,clamp(1-p.cd/(p.lastSwing||.46),0,1),'#ffce77');
   return
 }
 const speed=72/(p.lastSwing+Combat.beatGrace);
 const left=36-speed*(Combat.beatLead+Combat.beatGrace);
 const x=clamp(36-(time+Combat.beatGrace)*speed,-36,36);
 const ready=time<=Combat.beatLead&&!b.pressed;
 at(p.x,p.y+y);
 box(-39,-5,78,10,5,'#18232b','#151c29',1.8);
 box(-36,-3,36+left,6,2,'#70513e');
 box(left,-3,36-left,6,2,b.timed?'#ffda6d':ready?'#aeffb7':b.pressed?'#73675d':'#3aa281');
 if(x>-35)box(-36,-2,Math.min(x,left)+36,4,2,'#ffb875');
 poly([x,-7,x+4,0,x,7,x-4,0],'#fff','#242328',1.6);
 end()
}
function combatFeedback(s,p,mode){
 const ready=p.counter&&p.counter.until>s.time&&s.mobs.find(m=>m.id===p.counter.id&&m.hp>0);
 const attacking=p.commitUntil>s.time;
 const near=!p.deck&&(mode===0||items[mode]?.melee)&&!p.block&&!p.digging&&s.mobs.some(m=>m.hp>0&&m.species!=='deer'&&m.species!=='hare'&&Ruins.same(m,p)&&dist(m,p)<m.r+167);
 if(near){
   const {arc:a,tip}=Combat.style(mode),reach=items[mode]?.reach||91;
   at(p.x,p.y,1,p.angle);
   const color=ready?'#8affff':p.beat?.timed?'#ffdd72':attacking?'#ffb888':'#fffad3';
   if(tip){
      c.beginPath();c.arc(0,0,reach,-a,a);c.arc(0,0,tip,a,-a,true);c.closePath();paint('#b6fa632e');
      combatArc(tip,-a,a,'#ccff92a8',1.8)
    }
    combatArc(reach,-a,a,'#24232869',5);
   combatArc(reach,-a,a,color,2);
   for(const side of [-1,1]){
     at(0,0,1,side*a);line([reach-9,0,reach+3,0],color,2.4);end()
   }
   end()
 }
 if(p.block){
   at(p.x,p.y,1,p.angle);
   const glow=p.parryUntil>s.time||p.clang>0;
   combatArc(48,-Math.PI/3,Math.PI/3,'#234055ae',7);
   combatArc(48,-Math.PI/3,Math.PI/3,glow?'#b5ffff':'#64c8f5',glow?5:3);
   end()
 }
 if(p.guardLeft!=null&&(p.block||p.guardLeft<Combat.guardMax)){
   at(p.x,p.y+57);
   if(p.brokenUntil>s.time)gauge(0,0,58,1-(p.brokenUntil-s.time)/Combat.lockout,'#ff8e63');
   else for(let j=0;j<Combat.guardMax;j++){
     box(j*21-30,0,18,6,2,j<p.guardLeft?'#7cecff':'#586472','#1e2732',2);
     if(!p.block&&j===p.guardLeft&&p.recoverGuard>0)box(j*21-30,0,18*p.recoverGuard/.9,6,2,'#b4f7ff')
   }
   end()
 }
 strikeMeter(p,s);
 if(ready&&dist(ready,p)<400)counterMark(ready,p.counter.until-s.time,p)
}
