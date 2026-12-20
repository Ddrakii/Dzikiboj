'use strict';
const floorTitles=['Powierzchnia','Tunele I','Groty II','Kopalnia III'];
function tripHome(p){
 return (p.home&&s.build.find(t=>t.mode===24&&t.id===p.home&&t.hp>0))||camp
}
function tripGoal(p,trip){
 if(trip.kind==='bounty'){
   if(p.lordQuest!=='active')return;
   trip.name=s.cryptOpen?'Strażnik':'Władca Umarłych';
   return s.cryptOpen?s.watch[Forest.town.bounty.post]:Forest.arena
 }
 if(trip.kind==='home')return tripHome(p);
 if(trip.kind==='purse')return p.purses?.find(t=>t.id===trip.key&&t.until>s.time);
 if(trip.kind==='pin')return trip.key;
 if(trip.kind==='hunt')return !p.seals?.includes(trip.key)&&s.caches?.find(t=>t.id===trip.key)?.hint;
 return teamGoal(trip)
}
// Prefer a clear entrance over one that requires mining a rockfall.
function tripStep(p,goal){
 const from=Ruins.layer(p),to=Ruins.layer(goal);
 if(from===to)return {point:goal};
 if(from===3)return {point:Ruins.mine.entry,title:'Do grot'};
 if(from===2)return to===3?{point:Ruins.mine.gate,title:'Do kopalni'}:{point:Ruins.landing,title:'Do tuneli'};
 if(from===1&&to>1)return {point:Ruins.depthGate,title:'Do grot'};
 const surface=from===0?p:goal,lower=from===1?p:to===1?goal:Ruins.depthGate;
 const cost=pair=>{
   const zone=Ruins.zone(lower),target=Ruins.zone(pair.bottom);
   const blocks=zone===target?0:s.rubble.filter(t=>t.hp>0&&(t.index?zone===1||target===1:zone===-1||target===-1)).length;
   return blocks*Forest.span*2+dist(surface,pair.top)+dist(lower,pair.bottom)
 };
 const stairs=Ruins.stairs.reduce((a,b)=>cost(a)<=cost(b)?a:b);
 return from===0?{point:stairs.top,title:stairs.place}:{point:stairs.bottom,title:'Wyjście · '+stairs.place}
}
function updateTrip(p){
 if(waypoint?.benchId!=null&&!s.build.some(b=>b.id===waypoint.benchId&&b.mode===12&&b.hp>0)){
   waypoint=null;notify('Warsztat został zniszczony');return
 }
 const trip=waypoint?.trip;
 if(!trip||p.dead)return;
 const goal=tripGoal(p,trip);
 if(!goal){
   if(trip.kind==='ally')notify('Gracz opuścił drużynę');
   if(trip.kind==='signal')notify('Sygnał wygasł');
   waypoint=null;return
 }
 const floor=Ruins.layer(p),to=Ruins.layer(goal);
 // Lock the entrance for each leg, even when the player walks around an obstacle.
 if(trip.floor!==floor||trip.to!==to){
   trip.floor=floor;trip.to=to;
   const {point,title}=tripStep(p,goal);
   waypoint={x:point.x,y:point.y,trip,name:title||trip.name}
 }
 if(floor===to){
   waypoint.x=goal.x;waypoint.y=goal.y;waypoint.cave=goal.cave;
   if(trip.kind==='home')waypoint.name=goal===camp?'Obóz':'Dom'
 }
}
function startTrip(kind,key,name){
 const p=s.players[id],trip={kind,key,name};
 if(p.dead)return;
 if(kind==='home'){
   if(waypoint?.trip?.kind==='home'&&!menu){waypoint=null;notify('Nawigacja wyłączona');return}
   trip.name=tripHome(p)===camp?'Obóz':'Dom'
 }
 if(kind==='signal')trip.serial=s.players[key]?.signal?.serial;
 if(!tripGoal(p,trip))return;
 waypoint={trip};updateTrip(p);
 if(menu)resume();
 tone(770,.16,'sine',1180);
 notify(trip.name+(trip.floor!==trip.to?' · '+waypoint.name:' · '+meters(p,waypoint)))
}
function tripClock(t){
 const secs=Math.max(0,Math.ceil(t.until-s.time));
 return Math.floor(secs/60)+':'+String(secs%60).padStart(2,'0')
}
function tripPanel(){
 return '<div id="trips">'+(s.players[id].lordQuest==='active'?'<button id="bountyTrip"></button>':'')+'<button id="activeTrip" hidden aria-label="Anuluj nawigację"><span></span><i>×</i></button><button id="goHome"></button><div id="purseList"></div></div>'+teamPanel()
}
function tripButtons(p){
 if($('#bountyTrip'))$('#bountyTrip').textContent=s.cryptOpen?'Wróć do strażnika':'Trasa do Władcy Umarłych';
 const current=$('#activeTrip');
 current.hidden=!waypoint;
 if(waypoint){
   const trip=waypoint.trip,part=trip&&trip.floor!==trip.to;
   const goal=part?trip.name+' → '+waypoint.name:waypoint.name;
   if(current.firstChild.textContent!==goal)current.firstChild.textContent=goal
 }
 const home=$('#goHome'),bed=tripHome(p);
 const title='⌂  '+(bed===camp?'Do obozu':'Do domu')+'  ·  N';
 if(home.textContent!==title)home.textContent=title;
 home.disabled=!!p.dead;
 const list=$('#purseList'),bags=p.purses||[];
 if(list.dataset.items!==bags.map(t=>t.id).join()){
   list.dataset.items=bags.map(t=>t.id).join();list.replaceChildren();
   for(const t of bags){
     const b=document.createElement('button');
     b.onclick=()=>startTrip('purse',t.id,'Sakiewka');
     b.append(document.createTextNode('Sakiewka · '+t.n+' złota'),document.createElement('small'));list.append(b)
   }
 }
 bags.forEach((t,i)=>{
   const b=list.children[i],txt=floorTitles[Ruins.layer(t)]+' · '+tripClock(t);
   b.disabled=!!p.dead;
   if(b.lastChild.textContent!==txt)b.lastChild.textContent=txt
 });
 teamButtons(p);
 $('#clearPin').disabled=!waypoint
}
function drawPurse(){
 poly([-8,-17,0,-15,8,-17,4,-8,12,-1,13,7,9,13,-9,13,-13,7,-12,-1,-4,-8],'#b86831',ink,2.4);
 poly([-4,-6,3,-6,8,2,7,8,0,10,-8,7,-8,0],'#da8840');
 line([-6,-9,6,-9],'#ffd678',3.3);
 dot(0,2,5.6,'#ffe36f','#803813',1.8);
 poly([0,-1,2.3,2,0,5,-2.3,2],'#b66423')
}
function drawTripObjects(p,visible){
 for(const t of p.purses||[])if(visible(t)){
   at(t.x,t.y);oval(0,10,19,6,'#24151d80');
   dot(0,0,24+3*Math.sin(T*3),'#ffc54e33','#ffe774aa',1.7);
   at(0,-6+Math.sin(T*3)*3,1.3);drawPurse();end();
   label(t.n+' złota · '+tripClock(t),0,-44,14,'#ffe28a','center',4);end()
 }
}
function tripMarkers(p,k){
 for(const t of p.purses||[])if(Ruins.same(t,p)){
   at(t.x,t.y,k);dot(0,0,18,'#53301b','#ffdb64',2.4);drawPurse();end()
 }
}
