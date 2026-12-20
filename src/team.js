'use strict';
const signalStyles={
 rally:{title:'Zbiórka',color:'#67f5ed',fill:'#175467'},
 danger:{title:'Zagrożenie',color:'#ff9a76',fill:'#892833'}
};
function teamPanel(){
 if(!online)return '';
 return '<div id="teamPanel"><div class="sendSignal"><button data-signal="rally">Zbiórka · T</button><button data-signal="danger">Alarm · Y</button></div><div id="memberList"></div></div>'
}
function sendSignal(kind){
 if(!online||s.players[id].dead)return;
 const active=s.players[id].signal;
 if(active&&active.until-s.time>42){notify('Poczekaj chwilę przed kolejnym sygnałem');return}
 if(menu==='atlas')resume();
 command('signal:'+kind)
}
function teamGoal(trip){
 const member=s.players[trip.key];
 if(!member)return;
 if(trip.kind==='ally')return member;
 if(trip.kind==='signal'&&member.signal?.until>s.time&&member.signal.serial===trip.serial)return member.signal
}
function teamButtons(p){
 if(!online)return;
 const list=$('#memberList');
 const players=Object.values(s.players),tag=players.map(t=>t.id).join('|');
 if(list.dataset.members!==tag){
   list.dataset.members=tag;list.replaceChildren();
   for(const action of document.querySelectorAll('[data-signal]'))action.onclick=()=>sendSignal(action.dataset.signal);
   for(const a of players){
     const row=document.createElement('div'),go=document.createElement('button'),ping=document.createElement('button');
     go.append(document.createElement('b'),document.createElement('small'));
     go.hidden=a.id===id;go.onclick=()=>startTrip('ally',a.id,a.name);
     ping.onclick=()=>{
       const signal=s.players[a.id]?.signal;
       if(signal)startTrip('signal',a.id,signalStyles[signal.kind].title)
     };
     row.append(go,ping);list.append(row)
   }
 }
 const set=(el,text)=>{if(el.textContent!==text)el.textContent=text};
 players.forEach((a,i)=>{
   const [go,ping]=list.children[i].children;
   const near=Ruins.same(a,p)?' · '+meters(p,a):'';
   set(go.firstChild,a.name+' · '+(a.dead?'Odrodzenie':Math.ceil(a.hp)+' HP'));
   set(go.lastChild,floorTitles[Ruins.layer(a)]+near);
   go.disabled=!!p.dead;
   const t=a.signal;
   ping.hidden=!t||t.until<=s.time;
   if(!ping.hidden){
     ping.dataset.kind=t.kind;ping.disabled=!!p.dead;
     set(ping,signalStyles[t.kind].title+' · '+floorTitles[Ruins.layer(t)]+' · '+tripClock(t))
   }
 })
}
function drawSignal(t){
 const {fill,color}=signalStyles[t.kind];
 dot(0,0,13,fill,ink,3);dot(0,0,11,null,color,2);
 if(t.kind==='danger'){line([0,-6,0,1.5],color,3.8);dot(0,6,1.75,color)}
 else{poly([-3,-6,7,-4,-3,1],color);line([-3,-6,-3,6],color,2)}
}
function drawBeacons(p,visible){
 if(!online)return;
 for(const a of Object.values(s.players)){
   const t=a.signal;
   if(!t||t.until<=s.time||!visible(t))continue;
   const {color}=signalStyles[t.kind],pulse=(T*.85)%1;
   at(t.x,t.y);
   c.globalAlpha=1-pulse;oval(0,0,28+pulse*36,19+pulse*26,null,color,3);c.globalAlpha=1;
   oval(0,0,29,19,color+'22',color,2);
   line([0,-16,0,-66],color,2.4);
   at(0,-74+2*Math.sin(T*3),1.25);drawSignal(t);end();
   label(a.name,0,-101,14,color,'center',4);end()
 }
}
function teamMarkers(p,mini,size){
 if(!online)return;
 const mark=(t,draw)=>{
   if(!Ruins.same(t,p))return;
   const q=surfacePoint(t);
   at(size*(.5+q.x/Forest.span),size*(.5+q.y/Forest.span),mini?.42:1.55/Math.sqrt(atlasZoom));
   draw();end()
 };
 for(const a of Object.values(s.players)){
   if(a!==p&&!a.dead)mark(a,()=>{
     at(0,0,.8,a.angle);poly([15,0,-10,-10,-6,0,-10,10],'#52e9f9',ink,2.6);end();
     if(!mini)label(a.name,0,19,12,'#97fffa','center',3.5)
   });
   if(a.signal?.until>s.time)mark(a.signal,()=>drawSignal(a.signal))
 }
}
