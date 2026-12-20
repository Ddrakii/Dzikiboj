"use strict";
const $=q=>document.querySelector(q);
const online=location.protocol.startsWith('http')&&new URLSearchParams(location.search).has('room');
const u={x:0,y:0,a:.27,mode:0,fire:false,tap:false,raid:false};
const wantedSeed=new URLSearchParams(location.search).get('seed');
const soloSeed=wantedSeed!==null&&/^\d{1,10}$/.test(wantedSeed)?Number(wantedSeed)>>>0:Math.floor(Math.random()*4294967296);
let game=online||wantedSeed===null?Forest.create(42):Forest.createNew(soloSeed),s=game.s,nodes=game.nodes,id='solo',username='Gracz',menu='',keys=new Set(),mouse=false,joy=null,audio=null,sound=true;
try{username=localStorage.getItem('dzikoboj_name')||username}catch{}
Ruins=game.layout;Forest=makeForest(Ruins);
game.join(id,username);s.players[id].look=Looks.clean(defaultLook);
let graphics='balanced',showFps=false,fpsTime=0,fpsFrames=0;
try{
 const setting=localStorage.getItem('dzikoboj_graphics');
 if(['fast','high'].includes(setting))graphics=setting;
 showFps=localStorage.getItem('dzikoboj_fps')==='1'
}catch{}
const fpsBadge=$('#fps');
fpsBadge.hidden=!showFps;
function countFrame(now){
 if(!showFps||menu){fpsFrames=fpsTime=0;return}
 if(!fpsTime||now-fpsTime>3000){fpsTime=now;fpsFrames=0;return}
 fpsFrames++;
 if(now-fpsTime<1000)return;
 fpsBadge.textContent=Math.round(1000*fpsFrames/(now-fpsTime))+' FPS'+
   (online&&connection?.ping!=null?' · '+connection.ping+' ms · '+connection.transport:'');
 fpsFrames=0;fpsTime=now
}
function graphicsPanel(){
 return '<label>Grafika<select id="graphics"><option value="balanced">Zrównoważona</option><option value="fast">Wydajność</option><option value="high">Wysoka jakość</option></select></label>'+
   '<button id="fpsSwitch" aria-pressed="'+showFps+'">'+(showFps?'Ukryj':'Pokaż')+' licznik FPS'+(online?' i ping':'')+'</button>'
}
function wireGraphics(){
 const selectQuality=$('#graphics');selectQuality.value=graphics;
 selectQuality.onchange=()=>{
   graphics=selectQuality.value;
   try{localStorage.setItem('dzikoboj_graphics',graphics)}catch{}
   resize();pausedDrawn=false
 };
 $('#fpsSwitch').onclick=()=>{
   showFps=!showFps;fpsBadge.hidden=!showFps;fpsTime=0;
   $('#fpsSwitch').textContent=(showFps?'Ukryj':'Pokaż')+' licznik FPS'+(online?' i ping':'');
   $('#fpsSwitch').setAttribute('aria-pressed',String(showFps));
   try{localStorage.setItem('dzikoboj_fps',showFps?'1':'0')}catch{}
 }
}
function resize(){
 W=innerWidth;H=innerHeight;
 // Keep the DOM, aim and field of view independent of the pixel budget.
 const budget={fast:920000,balanced:2250000,high:4150000}[graphics];
 D=Math.min(graphics==='fast'?.85:2,devicePixelRatio||1,Math.sqrt(budget/Math.max(1,W*H)));
 Z=clamp(Math.min(W/1240,H/735),.72,1.6);
 clearSurface();shades.clear();castleCellar=null;
 canvas.width=W*D;canvas.height=H*D;c.setTransform(D,0,0,D,0,0);c.lineJoin=c.lineCap='round'
}
resize();window.addEventListener('resize',resize);
function updateSound(){
 $('#sound').innerHTML='<svg viewBox="0 0 24 24"><path d="M2 9h4l6-6v18l-6-6H2z"/><path d="'+(sound?'M15 8q4 4 0 8M18 5q7 7 0 14':'M16 9l6 6m0-6-6 6')+'" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';
 $('#sound').setAttribute('aria-pressed',String(sound))
}
function unlock(){
 if(!sound||!window.AudioContext)return;
 if(!audio)audio=new AudioContext();
 if(audio.state==='suspended')audio.resume()
}
function tone(hz,len=.09,type='sine',endHz=hz*.65){
 if(!audio||!sound)return;
 const t=audio.currentTime,o=audio.createOscillator(),v=audio.createGain();
 o.type=type;o.frequency.value=hz;o.frequency.exponentialRampToValueAtTime(endHz,t+len);
 v.gain.setValueAtTime(.08,t);v.gain.exponentialRampToValueAtTime(.0001,t+len);
 o.connect(v);v.connect(audio.destination);o.start();o.stop(t+len)
}
updateSound();
$('#sound').onclick=()=>{sound=!sound;updateSound();unlock();tone(800)};
const names=['Drewno','Kamień','Jagody','Złoto','Węgiel','Żelazo','Kryształ','Mięso','Ryba','Pieczeń','Pieczona ryba',...Farm.labels];
const minerals=$('#minerals');
const stock=resources.map((fn,i)=>{
 let el=document.createElement('div');el.className='chip panel';el.title=names[i];
 el.append(offscreen(80,80,()=>{at(40,42,1.94);fn();end()}),document.createElement('span'));
 (i<4?$('#stock'):minerals).append(el);
 return el.lastChild
});
const book=document.createElement('button');
book.id='book';book.className='chip';book.title='Księga technologii (B)';
book.innerHTML='<span>0</span><i>B</i>';book.prepend(offscreen(80,80,()=>{at(40,40,1.94);parchment();end()}));
book.onclick=()=>dialog('book');$('#stock').append(book);
const hotkeys=['1','2','3','4','5','6','7','8','9','0','−','=','C','PPM'];
// Reuse off-dock icons in the workshop and building panels.
const slots=items.slice(0,icons.length).map((item,i)=>{
 const b=document.createElement('button');b.className='slot';b.setAttribute('aria-label',item.name);
 const cost=Forest.technology(i)?'':(item.cost||[]).map((a,j)=>a?names[j]+' × '+a:'').filter(Boolean).join(' · ');
 b.innerHTML='<i>'+hotkeys[i]+'</i><div class="tip panel"><b>'+item.name+'</b>'+item.desc+'<small>'+cost+'</small></div>';
 b.append(offscreen(144,144,()=>{at(76,[74,83,79,80,92,103,77,78,76,76,77,77,74,71][i],[2.13,2.77,1.54,1.6,1.42,1.04,1.51,1.95,1.82,1.82,1.53,1.7,1.68,1.94][i]);icons[i]();end()}));
 b.hidden=Forest.technology(i);
 if(i===1||i===10||i===11)b.append(document.createElement('strong'));
 if(i===13){
   b.id='block';b.title='Przytrzymaj, aby blokować (PPM)';
   b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);u.block=true};
   b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>u.block=false;
   $('#hud').append(b);return b
 }
 b.hidden=true;return b
});
const dock=createDock();
let placing=false;
function select(mode){
 placing=false;
 if(!Forest.available(s.players[id],mode)){
   notify(s.players[id].unlocks.includes(mode)?'Wytwórz w warsztacie (E)':'Odkryj w księdze (B)');return
 }
 if((s.players[id].cave||Ruins.below(s.players[id]))&&(Forest.buildingMode(mode)||mode===7)){
   notify('Budowanie i naprawy tylko na powierzchni');return
 }
 if(s.players[id].digging)command('axe');
 u.mode=mode;u.tap=false;u.fire=false;
 drawDock(s.players[id]);tone(440+45*(mode%14));
 if(mode===12){
   const [wood,stone]=items[12].cost;
   notify('Warsztat · '+wood+' drewna i '+stone+' kamienia');return
 }
 if(mode>=100){notify(names[mode-100]+' × '+s.players[id].bag[mode-100]);return}
 if(matchMedia('(pointer:coarse)').matches){
  const cost=Forest.technology(mode)?'':(items[mode].cost||[]).map((a,j)=>a?names[j]+' × '+a:'').filter(Boolean).join(' · ');
  notify(mode===1?names[Farm.snack(s.players[id])]+' · '+mealStats(Farm.snack(s.players[id])):items[mode].name+' '+cost)
 }
}
let timer;
function notify(msg){
 clearTimeout(timer);$('#notice').hidden=false;$('#notice').textContent=msg;
 timer=setTimeout(()=>$('#notice').hidden=true,1800)
}
select(0);
let lastQuest='',lastSound=0,techState='',learning=null,lastBelow=false;
const interactButton=$('#interact');
function useNearby(){
 if(menu)return;
 const p=s.players[id];
 const extra=extraAction(p);
 if(p.sleep){command('wake');return}
 if(extra?.[0]==='shipyard'){dialog('shipyard');return}
 if(extra?.[0]?.startsWith('nav:')){command(extra[0]);return}
 if(extra?.[0]?.startsWith('sea:')){command(extra[0]);return}
 if(extra?.[0]==='saga'){
   const [,,k,i]=extra;
   if(['npc','brew','storage'].includes(k))sagaOpen(k,i);
   else command('saga:'+k);
   return
 }
 if(extra?.[0]==='husbandry')openExpansion('farm');
 else if(extra?.[0]?.startsWith('ext:'))command(extra[0]);
 else if(extra?.[0]==='seal')openSeal();
 else if(/^(take|recover):/.test(extra?.[0]))command(extra[0]);
 else if(extra?.[0]==='sentry')dialog('sentry');
 else if(Forest.trading(p))dialog('trade');
 else if(extra&&!Ruins.interactable(p)){if(['pack','garden','kitchen','workshop'].includes(extra[0]))dialog(extra[0]);else command(extra[0])}
 else if(Forest.atBench(p,s)&&!Ruins.interactable(p))dialog('workshop');
 else u.use=true
}
$('#voyageHud').onclick=()=>dialog('shipyard');
interactButton.onclick=()=>{useNearby();interactButton.blur()};
function syncTech(p){
 $('#sagaHud').hidden=!s.saga;
 if(menu==='saga'&&sagaTab==='npc'&&Saga.occupant(p,Forest.town,s.saga)!==sagaNPC)resume();
 if(menu==='saga'&&online&&sagaSignature(p)!==sagaStamp){
   const scroll=$('#menu').scrollTop;dialog('saga');$('#menu').scrollTop=scroll
 }
 if(menu==='sentry'&&!Forest.town.nearGuard(p,s)){resume();notify('Podejdź do strażnika')}
 if(menu==='trade'&&!Forest.trading(p,s)){resume();notify('Podejdź do kupca')}
 if(menu==='workshop'&&!Forest.atBench(p,s)){resume();notify('Podejdź do warsztatu')}
 drawDock(p);
 const tag=[Forest.equipped(p,13),p.saddle,p.panniers,p.unequipped,p.belt,p.bag,p.scrolls,p.unlocks,p.digging,p.pick,p.torch,p.rod,...Forest.projects.map(i=>p.inventory[i]||0)].join('|');
 if(techState===tag)return;
 techState=tag;
 $('#book span').textContent=p.scrolls;book.classList.toggle('ready',p.scrolls>0&&p.unlocks.length<Forest.projects.length);
 slots[13].hidden=!Forest.equipped(p,13);
 if(!Forest.available(p,u.mode)){mouse=false;keys.delete('Space');select(0)}
 if(learning!==null&&p.unlocks.includes(learning)){
   learning=null;notify('Projekt odkryty · wytwórz w warsztacie')
 }
 if(['book','workshop','trade'].includes(menu))dialog(menu)
}
let lastRegion='',lastHeight=0;
function hud(p,extra=extraAction(p)){
 syncTech(p);updateTracker(p);updateHouseBar(p);
 const below=Ruins.below(p),contact=Ruins.interactable(p);
 const {biomes}=Forest.landscape,region=below?'':biomes.at(p.x,p.y);
 const height=Forest.sea?.away(p)?'sea':Forest.sea?.coastal(p)?'shore':p.deck?'deck':p.cave?'cave':below?0:Ruins.relief.level(p);
 if(region!==lastRegion||height!==lastHeight){
   if(region!==lastRegion&&lastRegion&&region&&s.expanded&&!menu)notify(regionTips[region]);
   lastRegion=region;lastHeight=height;
   $('#mapHint').textContent=height==='sea'?'Morze · Tab':height==='shore'?'Wybrzeże · Tab':(p.cellar?'Piwnica':p.deck?'Piętro +1':p.cave?'Jaskinia · 0':(region&&s.expanded?biomes.names[region]:'Mapa')+(height?' · +'+height:''))+' · Tab'
 }
 $('#voyageHud').hidden=!Forest.sea?.coastal(p);
 const sky=height==='sea'?(Forest.sea.weather(s.time).storm>.3?'Sztorm':'Morze'):height==='shore'?'Plaża':below||p.cave?'':Expansion.weather(s,region);
 const area=sky|| (below?(Ruins.layer(p)===3?'Kopalnia III':Ruins.deep(p)?'Groty II':'Loch I'):(s.night?'Noc':s.time%300>=164&&s.time%300<190?'Zmierzch':'Dzień'));
 if($('#pack span').textContent!==area)$('#pack span').textContent=area;
 if(online&&['pack','trade','sentry','workshop','garden','kitchen','house','skills'].includes(menu)){
   const nearby=Forest.nearChest(p,s);
   let plots;
   if(menu==='garden'){
     const garden=Farm.summary(p,s);
     plots=Farm.nearby(p,s).map(b=>b.mode===Farm.well?[b.id,b.pump,Farm.around(b,s).length]:
       [b.id,b.crop,b.wet,b.fed,Math.max(0,Math.ceil(b.ripeAt-s.time))]);
     plots.push([garden.ripe,garden.growing,garden.next,garden.target?.id])
   }
   const tag=JSON.stringify([p.boat,p.hull,p.sailing,p.skills,p.level,p.gearStats,p.riding,p.packVisible,p.saddle,p.panniers,p.horse?.id,p.horse&&!p.riding&&dist(p,p.horse)<110,p.belt,p.inventory,p.unequipped,p.bag,p.stacks,p.quick,p.water,plots,p.satiety,p.hp>=100,Forest.warmAt(p,s),p.job,p.done,p.hunts,p.lordQuest,s.cryptOpen,p.pick,p.rod,p.torch,nearby?.id,nearby?.group,nearby?.store,nearby?.stacks]);
   if(tag!==lastPanel){lastPanel=tag;const top=$('#menu').scrollTop;dialog(menu);$('#menu').scrollTop=top}
 }
 if(below!==lastBelow){
   if(!waypoint?.trip)waypoint=null;
   lastBelow=below;
   clearTimeout(timer);$('#notice').hidden=true;
   drawDock(p);
   if(below&&(Forest.buildingMode(u.mode)||u.mode===7))select(0);
   minimap()
 }
 const boarding=(p.sailing||p.aboard)&&Forest.sea?.nav.boarding.status(s,p);
 interactButton.classList.toggle('counterReady',!!(boarding?.counter&&boarding.ready));
 interactButton.classList.toggle('seaRoom',!!p.roomSea);
 interactButton.hidden=!!(p.dead||menu||u.mode===7&&!Forest.sea?.coastal(p)||!(contact?Ruins.clear(p,contact.point,s):extra||Forest.atBench(p,s)||Forest.trading(p)));
 if(!interactButton.hidden){
   const str=extra?.[0]==='saga'||extra?.[0]==='sentry'||/^(take|recover):/.test(extra?.[0])?extra[1]:contact ?(contact.stairs?'':'Otwórz · ')+contact.label:Forest.trading(p)?'Handluj z kupcem':extra?.[1]||'Warsztat';
   if(interactButton.lastChild.textContent!==str)interactButton.lastChild.textContent=str
 }
 const hunger=$('#hunger');
 if(hunger.getAttribute('aria-valuenow')!==String(p.satiety)){
   hunger.setAttribute('aria-valuenow',p.satiety);
   hunger.dataset.state=p.satiety>90?'full':p.satiety<=20?'low':'ok';
   hunger.querySelector('i').style.width=p.satiety+'%';
   hunger.querySelector('b').textContent=p.satiety+'%'
 }
 $('#block').classList.toggle('on',!!p.block);
 $('#block').classList.toggle('broken',p.brokenUntil>s.time);
 const shieldKey=$('#block i'),guardTime=p.brokenUntil-s.time;
 const guardText=guardTime>0?guardTime.toFixed(1)+' s':p.guardLeft<3?p.guardLeft+' / 3':'PPM';
 if(shieldKey.textContent!==guardText)shieldKey.textContent=guardText;
 const dash=$('#dash');
 dash.hidden=!!(p.roomSea||p.aboard);
 const actionName=p.sailing?'Zryw':'Unik';
 if(dash.getAttribute('aria-label')!==actionName){
   dash.setAttribute('aria-label',actionName);
   dash.title=p.sailing?'Zryw łódką · Shift':'Unik w kierunku ruchu lub celowania';
 }
 dash.classList.toggle('cooling',p.rest>0);dash.classList.toggle('crowned',p.crown);
 const cooldown=p.rest>0?(Math.ceil(p.rest*10)/10).toFixed(1)+' s':p.sailing?'Zryw':'Unik';
 if($('#dashText').textContent!==cooldown)$('#dashText').textContent=cooldown;
 $('#dash i').style.width=(100*clamp(1-p.rest/Forest.dashDelay(p),0,1))+'%';
 if(!p.dead&&!menu)drawWaypoint(p);
 minerals.hidden=!(below||p.cave||p.bag[4]||p.bag[5]||p.bag[6]);
 stock.forEach((el,i)=>{const count=String(p.bag[i]||0);if(el.textContent!==count)el.textContent=count});
 const remaining=gameAPI.Skills.points(p),lv='Poz. '+p.level+(remaining?'  +'+remaining:'');
 if($('#lvl').textContent!==lv){$('#lvl').textContent=lv;$('#lvl').classList.toggle('hasPoint',remaining>0)}
 $('#xp div').style.width=(p.xp/(60*p.level)*100)+'%';
 let title,goal;
 const row=(str,v,max)=>'<p>'+str+'<span>'+(v>=max?'✓':v+' / '+max)+'</span></p>';
 const near=s.shrines.find(t=>dist(t,p)<140);
 const boss=s.mobs.find(m=>m.lord);
 const outpost=!below&&!s.left&&s.outposts.find(t=>dist(t,p)<340);
 if(p.deck){
   title='Piętro +1';goal='Rozbuduj podłogę, postaw ściany lub balkon pod L. E przy schodach sprowadzi cię na dół.'
 }else if(s.plus?.nest&&dist(p,s.plus.nest)<420&&!p.cave){
   title='Smocze gniazdo · +3';goal=s.plus.dead?(p.egg?'Przy warsztacie z kowadłem wybierz L → Smok.':'Odbierz łuski, jajo i złoto w gnieździe.'):'Zejdź z pola rażenia. Podczas zionięcia zajdź smoka od tyłu.'
 }else if(p.cave){
   title='Jaskinia · 0';
   goal='Wydobywaj rudy siekierą lub kilofem. Wyjście jest na południu, między pochodniami.'
 }else if(placing){
   title=items[buildOrder[placing]].name;
   goal=editHouse()?'Wskaż miejsce na siatce. Wybierz inny element na pasku. × kończy budowę.':matchMedia('(pointer:coarse)').matches?'Dotknij miejsca zaznaczonego na zielono. Wybierz siekierę, żeby anulować.':
     'Kliknij na zielonym polu. '+(placing==='bed'?'Trzymaj Shift, by stawiać kolejne. ':'')+'Esc anuluje.'
 }else if(!below&&u.mode===7&&!p.dead){
   const b=Forest.repairTarget(p,s),tool=items[7],price=tool.cost[0];
   const button=matchMedia('(pointer:coarse)').matches?'Akcja':'LPM';
   title=b?items[b.mode].name:'Młotek';
   if(!b)goal='Podejdź do uszkodzonej konstrukcji i wyceluj. Przytrzymaj '+button+', żeby naprawiać.';
   else{
     const max=items[b.mode].hp,amount=Math.min(gameAPI.Skills.repair(p,tool),max-b.hp);
     goal='<p>Stan<span>'+Math.ceil(b.hp)+' / '+max+'</span></p>'+
       (!amount?'Bez uszkodzeń':p.bag[0]<price?'Brakuje drewna · '+p.bag[0]+' / '+price:button+' · +'+amount+' HP za '+price+' drewna')
   }
 }else if(p.cart!=null){
   const track=Ruins.mine.carts[p.cart],w=s.wagons[p.cart];
   title='Wagonik · '+(w.dir>0?track.to:track.from);
   goal='Do celu '+Math.ceil((w.dir>0?track.length-w.d:w.d)/10)+' m · E, aby wysiąść'
 }else if(p.digging&&below){
   title='Kilof · K';goal='Uderz w podświetloną ścianę. K przywraca siekierę.'
 }else if(Ruins.layer(p)===3&&!s.golemDead&&dist(p,Ruins.mine.heart)<550){
   const guardian=s.mobs.find(m=>m.golem);
   title='Kamienny Golem';
   goal=guardian?.warning?(guardian.warning.crush?'Odsuń się od golema!':'Głazy spadają! Wyjdź z czerwonych stref.'):'Obserwuj zamach i uderz po ataku. Uważaj na lawę.'
 }else if(Ruins.layer(p)===3){
   title=s.golemDead?'Opuszczona kopalnia':'Kamienny Golem';
   goal=s.golemDead?(p.motherlode?'Mitryl i rubiny służą do przekuwania sprzętu.':'Otwórz kufer na środku areny (E).'):'Wsiądź do wagonika (E). Z rozjazdu jedź na wschód, potem na północ. Omijaj lawę i spadające głazy.'
 }else if(Ruins.deep(p)){
   title=s.queenDead?'Groty · II':'Królowa Pająków';goal=p.webbed?'Wyjdź z lepkiej sieci!':s.queenDead?'Na południowym zachodzie jest szyb do kopalni · III.':'Gniazdo leży na północnym wschodzie. Na południowym zachodzie szukaj zejścia do kopalni.'
 }else if(below&&s.rubble.some(r=>r.hp&&dist(r,p)<153)){
   title='Zawalisko';goal='Wybierz siekierę (1), wyceluj w skały i przytrzymaj atak.'
 }else if(Ruins.inCrypt(p)){
   title=boss?'Krypta Władcy':p.crown?'Krypta':'Korona Władcy';
   goal=boss?(boss.charge?'Zejdź z linii strzału lub zasłoń się tarczą.':'Władca czeka na '+(Ruins.ay<Ruins.cy?'północy':'południu')+'. Wyznacz trasę na mapie (Tab).'):
     p.crown?'Wróć schodami lub rusz na wschód do twierdzy.':'Podejdź do grobowca w północno-zachodniej części krypty.'
 }else if(below&&Ruins.zone(p)===0){
   const ore=Ruins.ores.find(t=>s.mined[t.id]?.hp!==0&&dist(t,p)<115&&Ruins.clear(p,t,s));
   title=ore?names[ore.slot]:'Stare tunele';
   goal=ore?'Wyceluj w złoże i przytrzymaj atak. Kilof (K) przyspiesza wydobycie.':'Kilof (K) kopie tunele. Szukaj zejścia do grot w pobliżu rozwidlenia między zawaliskami.'
 }else if(below){
   title=p.relic?'Serce Żaru':s.keys<2?'Loch twierdzy':'Skarbiec otwarty';
   goal=p.relic?'Broń zadaje o 6 obrażeń więcej. Wybierz wyjście na mapie (Tab).':
     s.keys<2?row('Klucze',s.keys,2)+'Pokonaj strażników ze złotym kluczem. Sprawdź mapę (Tab).':'Idź na wschód i otwórz złotą skrzynię (E).'
 }else if(outpost){
   const count=s.mobs.filter(t=>t.band===outpost.id).length;
   title=count?'Obóz bandytów':'Obóz zdobyty';
   goal=count?'Pozostali bandyci · '+count+' / 3. Uważaj na salwy. Ranny herszt uderza dwa razy.':p.raids?.includes(outpost.id)?'Kufer przeszukany.':'W środku czeka kufer z wyposażeniem, złotem i zwojem (E).'
 }else if(!below&&!s.left&&!near&&!p.horse&&s.horses.some(h=>dist(h,p)<208)){
   title='Dziki koń';goal='Podejdź z marchewką i naciśnij E. Siodło i sakwy zrobisz w warsztacie.'
 }else if(Ruins.inFort(p,95)&&!s.left&&!near){
   title='Spalona Twierdza';
   goal=p.relic?'Serce Żaru · +6 do obrażeń broni.':'Zejdź po schodach po wschodniej stronie dziedzińca (E).'
 }else if(dist(p,Ruins.cemetery)<340&&!s.left){
   title='Cmentarz';goal='Zejdź po schodach w środku cmentarza (E).'
 }else if(Forest.inVillage(p,50)&&!s.left){
   title=Forest.town.room(p)?'Chata':'Wioska';goal=Forest.town.room(p)?'Wyjdź przez przerwę między słupkami.':'Osady strzegą łucznicy i włócznicy. U kupca na środku zwój kosztuje '+Forest.scrollPrice+' złota.'
 }
 else if(p.job!==null&&!s.left){title=Forest.tasks[p.job].name;goal=Forest.tasks[p.job].goal+' · '+Forest.taskProgress(p,p.job)+' / '+Forest.tasks[p.job].amount}
 else if(s.left){title='Próba kapliczki';goal='Pozostałe zombie <span>'+s.left+'</span>'}
 else if(near?.status==='ready'){title='Kapliczka';goal='Pokonaj zombie i zdobądź zwój.<button id="raid">Aktywuj · F</button>'}
 else if(huntTarget(p)){
   title='Skarby wędrowca';
   goal=row('Zebrane pieczęcie',p.seals?.length||0,4)+(extra?.[0]==='seal'?'Naciśnij E i zapamiętaj kolejność run.':
     waypoint.trip.trail?'Podążaj za złotymi śladami do kamiennej pieczęci.':'Idź do żółtego okręgu na mapie. Tam zaczyna się trop.')
 }
 else if(s.cryptOpen&&!p.crown){title='Korona Władcy';goal='Odbierz koronę w krypcie pod cmentarzem.'}
 else if(s.shrines.some(t=>t.status==='drop')){title='Zdobądź zwój';goal='Podejdź do złotego znaku przy kapliczce.'}
 else if(p.scrolls&&p.unlocks.length<Forest.projects.length){title='Nowe odkrycie';goal='Kliknij zwój u góry lub otwórz księgę (B).'}
 else if(p.wood<15||p.stone<8){title='Pierwsze zapasy';goal=row('Zbierz drewno',p.wood,15)+row('Zbierz kamień',p.stone,8)}
 else if(!p.built&&!s.build.some(b=>b.mode===12&&b.hp>0)){
   title='Postaw warsztat';goal='Wybierz C lub V → Budynki. Postaw warsztat na wolnym miejscu i otwórz go klawiszem E.'
 }
 else{title='Kapliczki · '+s.won+' / '+s.shrines.length;goal=s.won===s.shrines.length?'Wszystkie próby ukończone!':'Szukaj fioletowych run podczas wyprawy. F rozpoczyna próbę.'}
 if(p.lordQuest==='active'&&!p.cave&&!p.deck&&!s.left&&!placing){
   const task=Forest.town.bounty;
   if(['Wioska','Pierwsze zapasy','Nowe odkrycie','Postaw warsztat','Cmentarz'].includes(title)||title.startsWith('Kapliczki · ')){
     title=task.name;
     goal=s.cryptOpen?'Wróć do strażnika przy północnej bramie wioski po nagrodę (E).':
       'Pokonaj Władcę Umarłych. Schody do krypty są na środku cmentarza. Trasę znajdziesz na mapie (Tab).'
   }else if(!below)goal+='<p>'+(s.cryptOpen?'Odbierz nagrodę strażnika':'Władca Umarłych · 0 / 1')+'</p>'
 }
 if(Forest.sea?.coastal(p)){
   const island=Forest.sea.nearest(p)?.t;
   title=p.sailing?'Morze Południowe':island?.name||'Wybrzeże';
   if(p.sailing){
     const pulling=Forest.sea.whirlpools.some(w=>dist(p,w)<w.r);
     const threat=s.sharks?.some(q=>q.hp!==0&&(q.stage==='aim'||q.stage==='rush')&&dist(p,q)<450);
     title=pulling?'Wir morski!':threat?'Rekin atakuje!':'Morze Południowe';
     const hint=pulling?'Wiosłuj od środka · Shift':threat?'Zryw w bok · Shift':p.hull<40?'Napraw na lądzie · I':'Shift · zryw, E · lądowanie';
     const sea=Forest.sea,wind=sea.weather(s.time),boss=s.fleet?.boss;
     const danger=s.fleet?.corsairs.some(q=>q.hp&&dist(q,p)<650);
     if(!pulling&&!threat)title=boss?.hp&&dist(p,boss)<1000?'Kraken · '+boss.hp+' / 1200':danger?'Piraci!':sea.ship(p).name;
     const arrow='→↘↓↙←↖↑↗'[Math.round(wind.wind*4/Math.PI)%8];
     goal='<b style="color:'+(p.hull<35?'#ff9675':'#88edff')+'">Kadłub · '+p.hull+' / '+sea.maxHull(p)+'</b><br>'+(pulling||threat?hint:'LPM · '+(p.vessel>=4?'armata':'harpun')+'　'+(wind.storm>.3?'Sztorm':'Wiatr')+' '+arrow)
   }
   else if(island)goal=p.islandLoot?.includes(island.id)?'Skarby · '+p.islandLoot.length+' / 10. Wróć na plażę i naciśnij E, żeby wypłynąć.':'Znajdź kufer w głębi wyspy i otwórz go klawiszem E.';
   else goal=p.riding?'Zsiądź z konia (X), aby wypłynąć.':p.boat?'E · wypłyń przy brzegu. F · wyposażenie i ulepszenia.':'Podejdź do brzegu. E · stocznia. Tratwa kosztuje 10 drewna.';
   if(p.aboard){title='Kanonier';goal='LPM · strzał z armaty<br>E · wysiądź przy brzegu'}
   if(boarding?.hook){
     title='Piraci zarzucili hak!';
     goal=p.aboard?'Strzelaj w statek piratów':'Shift · zerwij linę lub odpłyń'
   }else if(boarding?.raid){
     title='Piraci na pokładzie';
     goal='<b style="color:#ffdc81">E · cięcie lub kontra</b><br>Kadłub · '+boarding.ship.hull+' / '+Forest.sea.maxHull(boarding.ship)+
       (boarding.raid.stolen?'<br>Skradzione złoto · '+boarding.raid.stolen:'')
   }
   if(p.roomSea){
     const dive=p.roomSea.kind==='reef';
     title=dive?'Rafa · tlen '+Math.ceil(p.roomSea.air)+' s':'Grota na wyspie';
     goal=dive?'WASD · poruszanie<br>E · zbierz lub wróć':'LPM · odpędź nietoperze<br>E · wydobądź lub wyjdź'
   }
 }else if(p.cellar){title='Piwnica';goal=sagaGoal(p)}else goal+=sagaGoal(p);
 if(lastQuest!==title+goal){
  $('#task').textContent=title;$('#goal').innerHTML=goal;lastQuest=title+goal;
  if($('#raid'))$('#raid').onclick=()=>u.raid=true
 }
 for(const e of s.events){
  if(e.id<=lastSound)continue;
  lastSound=e.id;
   if(e.type==='signal'){
     notify(e.label+' · Tab');tone(750,.24,'sine',1150);continue
   }
   if(dist(e,p)>550&&!(below&&e.type==='key')||e.type!=='arrow'&&e.to&&e.to!==id)continue;
  switch(e.type){
    case 'dawn':tone(520,.4,'sine',910);notify('Poranek · wypoczynek zakończony');break;
    case 'rail':tone(590,.18,'triangle',280);break;
    case 'rescue':waypoint=null;notify('Łódka rozbita · powrót na przystań');tone(160,.68,'sawtooth',45);break;
    case 'discovery':if(boarding)notify(e.label);tone(525,.22,'triangle',930);break;
    case 'hook':tone(225,.29,'triangle',120);break;
    case 'board':tone(135,.6,'sawtooth',70);break;
    case 'sabre':tone(470,.18,'triangle',134);break;
    case 'repelled':tone(510,.35,'sine',1120);break;
    case 'cannon':tone(105,.26,'sawtooth',28);break;
    case 'fin':tone(215,.35,'triangle',610);break;
    case 'whirl':case 'bite':tone(175,.28,'sawtooth',57);break;
    case 'whistle':tone(880,.29,'sine',1750);break;
    case 'stairs':tone(390,.52,'triangle',below?84:820);break;
    case 'key':tone(640,.6,'sine',1280);notify(e.label);break;
    case 'chest':tone(510,.48,'triangle',1440);break;
    case 'relic':
      for(const hz of [392,494,587,784])tone(hz,.94,'sine',hz);
      notify('Serce Żaru · +6 do obrażeń broni');break;
    case 'alarm':tone(210,.55,'triangle',175);tone(315,.52,'triangle',262);break;
    case 'windup':tone(145,.38,'triangle',340);break;
    case 'bolt':tone(500,.14,'triangle',110);break;
    case 'slash':case 'slam':tone(141,.27,'sawtooth',33);break;
    case 'parry':tone(880,.17,'sine',1350);tone(1320,.21,'sine',1700);break;
    case 'cut':
      if(e.rhythm)tone(680,.13,'triangle',1220);
      else tone(e.mode===27?345:255,.1,'triangle',62);
      break;
    case 'crack':tone(140,.16,'sawtooth',48);break;
    case 'riposte':tone(360,.14,'triangle',85);break;
    case 'evade':tone(435,.12,'sine',905);break;
    case 'breakGuard':tone(165,.32,'triangle',42);break;
    case 'block':tone(880,.2,'triangle',370);break;
    case 'water':tone(510,.24,'sine',1150);break;
    case 'harvest':tone(660,.25,'triangle',1230);break;
    case 'sow':tone(295,.18,'triangle',150);break;
    case 'craft':tone(710,.16,'triangle',270);break;
    case 'rock':tone(850,.12,'triangle');break;
    case 'wood':case 'build':case 'repair':tone(190,.16,'triangle',44);break;
    case 'shoot':tone(540,.17,'triangle',64);break;
    case 'warning':tone(114,.76,'triangle',600);break;
    case 'cast':tone(240,.4,'sawtooth',42);break;
    case 'dodge':tone(330,.22,'triangle',60);break;
    case 'crown':tone(490,.65,'triangle',1800);notify('Korona Władcy · unik co 1,8 s');break;
    case 'flame':tone(125,.27,'sawtooth',30);break;
    case 'level':tone(480,.45,'triangle',1440);break;
    case 'coin':case 'heal':case 'berries':tone(780,.23,'sine',1120);break;
    case 'hit':tone(132,.19,'sawtooth',36);break;
    case 'miss':tone(160,.11,'triangle');break;
  }
 }
 if(p.dead){
   const lost=p.purses?.[0],fresh=lost&&lost.until>s.time+595;
   box(W/2-150,H/2-25,300,fresh?86:50,16,'#20242aee');
   label('Odrodzenie za '+Math.ceil(p.dead)+' s',W/2,H/2,22);
   if(fresh)label('Sakiewka · '+lost.n+' złota · Mapa Tab',W/2,H/2+32,15,'#ffdf8a')
 }
}
const mapCtx=$('#map').getContext('2d');
let goldNodes;
function makeMapBG(){
 goldNodes=nodes.filter(t=>t.type==='gold');
 clearSurface();
 if(ground)ground.width=0;
 ground=makeGround();
 return offscreen(320,320,()=>{
 c.drawImage(ground,0,0,320,320);
 at(160,160,320/Forest.span);
 hillMap();
 for(const t of nodes)if(t.type!=='gold'&&t.type!=='fallen'&&!s.patch[t.id]?.cleared)dot(t.x,t.y,31,t.biome==='snow'&&['oak','pine'].includes(t.type)?'#6290a3':({oak:'#437e33',pine:'#216c49',rock:'#7c8884',berries:'#4e933e'})[t.type]);
 end()
 })
}
let mapBG=makeMapBG();
function minimap(){
 explore(s.players[id]);
 if(menu==='atlas')updateAtlas();
 if(menu==='ocean'&&online){
   if(!Forest.sea?.away(s.players[id]))resume();
   else voyageUI.drawChart(s.players[id],$('#seaChart').getContext('2d'),false);
 }
 const garden=Farm.summary(s.players[id],s),badge=$('#gardenHud');
 if(badge.dataset.count!==String(garden.ripe)){
   badge.dataset.count=String(garden.ripe);badge.classList.toggle('ripe',garden.ripe>0);
   badge.querySelector('span').textContent=garden.ripe||'G';
   badge.title=garden.ripe?'Ogród (G) · do zebrania '+garden.ripe:'Ogród (G)';
   badge.setAttribute('aria-label',badge.title)
 }
 if(Forest.sea?.away(s.players[id]))return voyageUI.drawChart(s.players[id],mapCtx,true);
 const old=c;c=mapCtx;startMapView(s.players[id],true);
 if(Ruins.below(s.players[id])){dungeonMap(s.players[id],true);fog(s.players[id],true);c.restore();c=old;return}
 c.drawImage(mapBG,0,0);
 at(160,160,320/Forest.span);
 trailMarkers(s.players[id],true);
 for(const t of goldNodes)if(s.patch[t.id]?.hp!==0)dot(t.x,t.y,31,'#ffd34f');
 at(Ruins.fort.x,Ruins.fort.y,11);landmark('fort');end();
 if(waypoint){
   const p=s.players[id];
   c.setLineDash([58,36]);line([p.x,p.y,waypoint.x,waypoint.y],'#2d4658',28);c.setLineDash([])
 }
 for(const m of s.mobs){
   if(m.raid||m.servant)dot(m.x,m.y,47,'#ff4538',ink,12);

 }
 for(const b of s.build)dot(b.x,b.y,42,Farm.isFarm(b)?b.mode===Farm.well?'#63dcff':Farm.ready(b,s.time)?'#fff27b':'#8cdd64':'#ba6c32',ink,14);
 for(const t of s.shrines)if(t.status!=='empty'){
   at(t.x,t.y);poly([0,-84,70,0,0,84,-70,0],t.status==='drop'?'#ffde53':t.status==='active'?'#35ff84':'#c185ff',t.status==='active'?'#0c382c':'#3e2257',21);end()
 }
 dot(camp.x,camp.y,57,'#ffaf3e',ink,18);
 for(const t of s.passages||[]){at(t.x,t.y,8);landmark('shaft');end()}
 at(Ruins.cemetery.x,Ruins.cemetery.y,10);landmark('boss');end();
 at(Forest.merchant.x,Forest.merchant.y,10);landmark('merchant');end();
 if(s.players[id].cave)interiorMap(s.players[id]);
 tripMarkers(s.players[id],9);
 if(waypoint){at(waypoint.x,waypoint.y,9);landmark('pin');end()}
 for(const p of Object.values(s.players)){
   if(!Ruins.same(p,s.players[id]))continue;
   at(p.x,p.y,1,p.angle);poly([152,0,-94,-89,-59,0,-94,89],p.id===id?'#fff':'#3be5ef',ink,32);end()
 }
 end();fog(s.players[id],true);c.restore();c=old
}
function resetInput(){
 keys.clear();u.block=u.fire=u.tap=u.raid=u.eat=u.dodge=u.use=mouse=false;joy=null;u.x=u.y=0;$('#knob').style.transform=''
}
function dialog(which){
 if(which==='atlas'&&Forest.sea?.away(s.players[id]))which='ocean';
 $('#menu').classList.toggle('talents',which==='skills');
 $('#menu').classList.toggle('ocean',which==='ocean'||which==='shipyard');
 const listScroll=which==='book'&&menu==='book'?$('.blueprints')?.scrollTop:0;
 $('#menu').classList.toggle('expandedUI',which==='expand');
 $('#menu').classList.toggle('sagaView',which==='saga');
 $('#menu').classList.toggle('techBook',which==='book');
 if(which!=='pack')targetSlot=null;
 const kitOpen=which===menu&&$('.kitList')?.open;
 const gearOpen=menu==='pack'&&which==='pack'&&$('#portrait')?.closest('details')?.open;
 if(which==='garden'&&menu!=='garden')gardenSelection=facingPlot(s.players[id])?.id;
 if(which!==menu){clearCarried();$('#menu').scrollTop=0;selectedPlan=which==='workshop'?trackedPlan?.key:null;planAmount=which==='workshop'?trackingLeft(s.players[id])||1:1}
 $('#menu').classList.toggle('plans',which==='workshop'||which==='book');
 $('#menu').classList.toggle('backpack',['book','workshop','pack','garden','kitchen','house','expand','help','style','saga','ocean','shipyard','skills'].includes(which));
 if(which)placing=false;
 resetInput();menu=which;$('#shade').hidden=!menu;
 $('#menu').classList.toggle('atlas',menu==='atlas');
 $('#menu').classList.toggle('worlds',menu==='welcome');
 $('#menu').classList.toggle('tailor',menu==='style');
 $('#menu').classList.toggle('stoneLock',menu==='seal');
 $('#menu').classList.toggle('oakShop',menu==='shop');
 document.body.classList.toggle('lobby',menu==='welcome'||menu==='style'&&tailor.origin==='welcome');
 if(!menu)return;
 let html='<h1>Dzik<span>obój</span></h1>';
 if(menu==='skills')html=voyageUI.skillPanel(s.players[id]);
 if(menu==='shipyard')html=voyageUI.shipyard(s.players[id]);
 if(menu==='ocean')html=voyageUI.seaPanel(s.players[id]);
 if(menu==='expand')html=extensionPanel(s.players[id]);
 if(menu==='saga')html=sagaPanel(s.players[id]);
 if(menu==='style')html=wardrobePanel();
 if(menu==='shop')html=acornShop.panel();
 if(menu==='help')html=guidePanel();
 if(menu==='seal')html=sealPanel();
 if(menu==='pause')html+='<h2>'+(online?'Wspólna gra · '+Object.keys(s.players).length+' gr.':'Pauza')+'</h2><p>Pokonani wrogowie · '+s.players[id].kills+' &nbsp; Kapliczki · '+s.won+'</p><label>Twój pseudonim<input id="name" maxlength="16" autocomplete="off"></label>'+(online?invitePanel():'<p>Tryb solo · zapis w tej przeglądarce.</p>')+'<button data-style>Wygląd postaci · U</button><button id="guide">Jak grać?</button>'+graphicsPanel();
 if(menu==='pack')html=packPanel(s.players[id]);
 if(menu==='garden')html=gardenPanel(s.players[id]);
 if(menu==='house')html=housePanel(s.players[id]);
 if(menu==='kitchen')html=kitchenPanel(s.players[id]);
 if(menu==='welcome')html=worldPanel();
 if(menu==='pause'&&!online)html+='<button id="saveWorld" class="primary">Zapisz świat</button>'+saveButtons()+'<button id="exportCurrent">Eksportuj do pliku</button><button id="goLobby">Menu główne · światy</button>';
 if(menu==='loading')html+='<h2>Łączenie z pokojem…</h2><p id="joinStatus" role="status">Czekamy na świat. Możesz już wysłać zaproszenie.</p>'+invitePanel(true);
 if(menu==='error')html+='<h2>Brak połączenia</h2><p>Sprawdź, czy serwer działa i czy w pokoju jest miejsce.</p><button id="retry">Połącz ponownie</button>';
 if((menu==='loading'||menu==='error')&&!document.documentElement.hasAttribute('data-poll'))html+='<button id="leaveRoom">Wróć do menu głównego</button>';
 if(menu==='pause')html+='<p>Numer świata · '+s.seed+'</p><button id="logs">Dziennik błędów</button>';
 if(menu==='book'||menu==='workshop')html=recipes(s.players[id],menu==='workshop');
 if(menu==='trade'){
   const p=s.players[id],price=Forest.scrollPrice;
   html='<h2>Kupiec</h2><p>Złoto · '+p.bag[3]+' &nbsp; | &nbsp; Zwoje · '+p.scrolls+'</p>'+
     '<button class="recipe" id="buy" '+(p.bag[3]<price?'disabled':'')+'><span>Zwój technologii<small>Odkryj jeden projekt w księdze (B).</small><em>'+
     (p.bag[3]<price?'Potrzebujesz '+price+' złota':'Kup za '+price+' złota')+'</em></span></button>'
 }
 if(menu==='sentry')html=sentryPanel(s.players[id]);
 if(menu==='trade')html+=marketSeeds(s.players[id])+jobPanel(s.players[id]);
 if(menu==='atlas')html=atlasPanel();
 if(menu==='sentry')html+='<button id="resume">Zakończ rozmowę</button>';
 if(['pause','help','pack','trade'].includes(menu))html+='<button class="primary" id="resume">Wróć do gry</button>';
 $('#menu').innerHTML=html;
 if(menu==='sentry'){
   $('#sentryFace').append(offscreen(160,160,()=>{at(80,80,2);villager(0,0,Math.PI/2,'#c85437');end()}));
   $('#lordIcon')?.append(offscreen(80,80,()=>{at(40,40,2);landmark('boss');end()}));
   if($('[data-bounty]'))$('[data-bounty]').onclick=()=>startTrip('bounty')
 }
 if(kitOpen&&$('.kitList'))$('.kitList').open=true;
 if(menu==='style')wireWardrobe();
 if(menu==='shop'){acornShop.wire();return}
 if(menu==='pause'){wireGraphics();if(online)wireInvite()}
 if(menu==='loading')wireInvite();
 if($('#leaveRoom'))$('#leaveRoom').onclick=()=>location.replace('/');
 if($('[data-style]'))$('[data-style]').onclick=openWardrobe;
 if(gearOpen){
   const section=$('#portrait')?.closest('details');
   if(section)section.open=true
 }
 wireExpedition(s.players[id]);wireHouse();wireWorlds();wireExpansion();wireSaga(s.players[id]);
 if(menu==='atlas')openAtlas();
 voyageUI.wire(s.players[id]);
 if(menu==='help')guideIcons();
 if(menu==='seal')wireSeal();
 if(menu==='pause'&&s.players[id].relic)$('#menu h2').insertAdjacentHTML('afterend','<p>Serce Żaru · +6 do obrażeń broni</p>');
 if(menu==='pause'&&s.players[id].seals?.length===4)$('#menu h2').insertAdjacentHTML('afterend','<b>Kompas wędrowca · +35% do promienia odkrywania mapy</b>');
 if(menu==='pause'&&s.players[id].crown)$('#menu h2').insertAdjacentHTML('afterend','<b>Korona Władcy · unik co 1,8 s</b>');
 if($('#buy')){
   $('#buy').prepend(offscreen(120,120,()=>{at(60,60,2.4);parchment();end()}));
   $('#buy').onclick=()=>{
     if(online){u.buy=true;$('#buy').disabled=true}
     else if(game.buy(s.players[id])){tone(790,.22);syncTech(s.players[id])}
   }
 }
 wirePlans(s.players[id]);
 if(listScroll&&$('.blueprints'))$('.blueprints').scrollTop=listScroll;
 if($('#logs'))$('#logs').onclick=()=>diagnosticLog.show();
 if($('#name'))$('#name').value=username;
 if($('#guide'))$('#guide').onclick=()=>{saveName();dialog('help')};
 if($('#resume'))$('#resume').onclick=resume;
 if($('#retry'))$('#retry').onclick=()=>location.reload()
}
function saveName(){
 if(!$('#name'))return;
 username=$('#name').value.trim().slice(0,16)||'Gracz';
 try{localStorage.setItem('dzikoboj_name',username)}catch{}
 s.players[id].name=username
}
function resume(){if(menu==='pause')saveName();dialog('')}
$('#lvl').onclick=()=>dialog('skills');
$('#pack').onclick=()=>dialog('pack');
$('#sagaHud').onclick=()=>sagaOpen();
$('#gardenHud').prepend(stockIcon(11));
$('#houseHud').onclick=()=>dialog('house');
 $('#gardenHud').onclick=()=>dialog('garden');
$('#shop').innerHTML=acornShop.shopIcon;
$('#shop').onclick=()=>dialog('shop');
$('#help').onclick=()=>dialog('help');$('#pause').onclick=()=>dialog('pause');
$('#map').onclick=$('#mapHint').onclick=()=>dialog('atlas');
$('#dash').onpointerdown=e=>{e.preventDefault();u.dodge=true};
$('#dash').onclick=e=>{if(e.detail===0)u.dodge=true;$('#dash').blur()};
window.addEventListener('blur',()=>{resetInput();if(!menu&&!online)dialog('pause')});
document.addEventListener('pointerdown',unlock);
document.addEventListener('keydown',e=>{
 if($('#diagnostics').open)return;
 if(e.repeat)return;
 if(e.target.matches?.('input,select')&&e.code!=='Escape')return;
 const k=e.code;
 if(['skills','ocean','shipyard'].includes(menu)){
   if(['Escape','KeyE','KeyF','KeyP','Tab'].includes(k)){e.preventDefault();resume()}
   return
 }
 if(k==='KeyP'&&!e.ctrlKey&&!e.metaKey&&(!menu||menu==='pack')){dialog('skills');return}
 if(menu==='seal'){
   if(k==='Escape')resume();
   else if(/^(Digit|Numpad)[1-4]$/.test(k))pressRune(k.at(-1));
   else if(k==='KeyE'||k==='Space'||k==='Enter'){e.preventDefault();$('#playRunes').click()}
   return
 }
 if(menu==='saga'){if(['KeyO','Escape','KeyE'].includes(k))resume();return}
 if(k==='KeyO'&&!e.ctrlKey&&!e.metaKey&&s.saga&&(!menu||menu==='pack'||menu==='expand')){sagaOpen();return}
 if(menu==='expand'){if(k==='KeyL'||k==='Escape'||k==='KeyE')resume();return}
 if(k==='KeyL'&&s.expanded&&(!menu||menu==='house'||menu==='pack'||menu==='workshop')){openExpansion();return}
 if(menu==='shop'){if(k==='Escape')$('#leaveShop').click();return}
 if(menu==='style'){if(k==='Escape')closeWardrobe(false);return}
 if(k==='KeyU'&&!e.ctrlKey&&!e.metaKey&&['','pause','welcome','pack'].includes(menu)){openWardrobe();return}
 if(k==='Tab'&&!e.altKey&&!e.ctrlKey&&!e.shiftKey&&(!menu||menu==='atlas')){
   e.preventDefault();if(menu)resume();else dialog('atlas');return
 }
 if(menu==='atlas'||menu==='welcome'){if(k==='Escape'&&menu==='atlas')resume();return}
 if(k==='KeyV'&&(!menu||menu==='house'||menu==='pack')){
   if(menu==='house')resume();else dialog('house');
   return
 }
 if(menu==='house'&&k==='KeyR'){if(!Ruins.below(s.players[id])){resume();select(7)}return}
 if(['garden','kitchen','house'].includes(menu)){
   if(k==='KeyI')dialog('pack');
   else if(menu==='kitchen'&&k==='KeyG')dialog('garden');
   else if(['KeyE','KeyG','Escape'].includes(k))resume();
   return
 }
 if(menu==='pack'&&/^Digit[1-9]$/.test(k)){bindSlot(+k.at(-1)-1,true);return}
 if(menu==='pack'&&k==='KeyQ'&&carried&&carried.src<Inventory.size&&Farm.foods[carried.type]){
   const type=carried.type;clearCarried();command('quick:'+type);return
 }
 if(menu==='help'&&k==='KeyH'){resume();return}
 if(menu==='pack'&&k==='KeyG'){dialog('garden');return}
 if(menu==='pack'&&k==='Escape'&&(carried||chosenTool!==null)){clearCarried();dialog('pack');return}
 if(menu&&k==='Enter'&&e.target.closest?.('button'))return;
 if((menu==='book'||menu==='workshop')&&k==='KeyI'){dialog('pack');return}
 if(menu==='workshop'&&k==='KeyB'){dialog('book');return}
 if(menu==='book'&&k==='KeyE'&&Forest.atBench(s.players[id],s)){dialog('workshop');return}
 if(menu==='pack'&&(k==='KeyI'||k==='KeyE')){resume();return}
 if(menu){if(['pause','help','pack','book','workshop','trade','sentry'].includes(menu)&&(['Escape','Enter'].includes(k)||menu==='book'&&k==='KeyB'||(menu==='workshop'||menu==='trade'||menu==='sentry')&&k==='KeyE'))resume();return}
 if(placing&&k==='Escape'){placing=false;return}
 if(placing&&(k==='ShiftLeft'||k==='ShiftRight')){keys.add(k);return}
 if(placing&&k==='Space'){e.preventDefault();placeStructure(e.shiftKey);return}
 unlock();keys.add(k);
 if(k==='Escape')dialog('pause');
 if(k==='KeyH')dialog('help');
 if(k==='KeyM')$('#sound').click();
 if(k==='KeyF'){
   if(Forest.sea?.coastal(s.players[id]))dialog('shipyard');
   else u.raid=true
 }
 if(k==='KeyX'&&!e.repeat)command('ride');
 if(k==='KeyZ'&&!e.repeat&&!e.ctrlKey&&!e.metaKey){
   if(Ruins.below(s.players[id]))notify('Koń czeka na powierzchni');
   else if(!s.players[id].horse)notify('Oswój konia marchewką · E');
   else command('whistle')
 }
 if(online&&(k==='KeyT'||k==='KeyY')&&!e.ctrlKey&&!e.metaKey&&!e.altKey)sendSignal(k==='KeyT'?'rally':'danger');
 if(k==='KeyN'&&!e.ctrlKey&&!e.metaKey&&!e.altKey)startTrip('home');
 if(k==='KeyE')useNearby();
 if(k==='KeyI')dialog('pack');
 if(k==='KeyG')dialog('garden');
 if(k==='KeyK'){
   const p=s.players[id];
   if(Forest.pickPower(p)===1)notify(p.pick||p.inventory[32]?'Napraw kilof w warsztacie':'Zrób kilof w warsztacie');
   else if(p.digging)select(0);else{select(0);command('dig')}
 }
 if(k==='KeyC')select(12);
 if(k==='KeyJ')select(0);
 if(k==='KeyB')dialog('book');
 if(k==='KeyR'&&placing==='bunk'){rotateBunk();return}
 if(k==='KeyR')select(7);
 if(k==='ShiftLeft'||k==='ShiftRight')u.dodge=true;
 if(k==='KeyQ'){u.eat=true}
 if(/^Digit[1-9]$/.test(k))beltSelect(+k.at(-1)-1);
 if(k==='Space'){e.preventDefault();u.tap=true}
});
document.addEventListener('keyup',e=>keys.delete(e.code));
function aim(e){
 if(editHouse())housePointer={x:(e.clientX-W/2)/Z,y:(e.clientY-H/2)/Z};
 u.a=Math.atan2(e.clientY-H/2,e.clientX-W/2)}
function placeStructure(repeat=false){
 const p=s.players[id];
 if(editHouse()){homePlace(p);return}
 if(!placing||!Forest.preview({...p,angle:u.a,mode:buildOrder[placing]},s,nodes).ok){notify('Tu brakuje miejsca');return}
 if(!online)p.angle=u.a;
 if(online&&u.intent)return;
 const order=placing;
 const keep=repeat&&order==='bed'&&items[Farm.bed].cost.every((n,i)=>p.bag[i]>=2*n);
 if(!keep)placing=false;
 command(order)
}
canvas.onpointermove=e=>{if(!menu)aim(e)};
let wheelDelta=0,wheelTime=0;
window.addEventListener('wheel',e=>{
 if(menu||editHouse()||e.ctrlKey||e.altKey||!e.deltaY||mouse||keys.has('Space'))return;
 const now=performance.now();
 if(now-wheelTime>180||wheelDelta*e.deltaY<0)wheelDelta=0;
 wheelTime=now;wheelDelta+=e.deltaY*(e.deltaMode?35:1);
 if(Math.abs(wheelDelta)<32)return;
 const step=Math.sign(wheelDelta);wheelDelta=0;
 const p=s.players[id],list=hotItems(p);
 const options=list.filter((k,i)=>k!==null&&!dock[i].classList.contains('inactive'));
 if(!options.length)return;
 const index=options.indexOf(p.digging?35:u.mode);
 beltSelect(list.indexOf(options[index<0?(step>0?0:options.length-1):(index+step+options.length)%options.length]))
},{passive:true});
canvas.oncontextmenu=e=>e.preventDefault();
canvas.onpointerdown=e=>{
 if(menu)return;
 if(placing){
   e.preventDefault();
   if(e.button===0){aim(e);placeStructure(e.shiftKey)}
   else placing=false;
   return
 }
 if(e.button===2){
   if(Forest.equipped(s.players[id],13)){aim(e);u.block=true;canvas.setPointerCapture(e.pointerId)}
   else select(0);
   return
 }
 aim(e);canvas.setPointerCapture(e.pointerId);mouse=u.tap=true
};
canvas.onpointerup=canvas.onpointercancel=()=>{mouse=u.block=false};
canvas.onmousedown=e=>{if(e.button===2&&!menu&&!editHouse()&&Forest.equipped(s.players[id],13)){aim(e);u.block=true}};
window.addEventListener('mouseup',e=>{if(e.button===2)u.block=false;if(!e.button)mouse=false});
$('#attack').onpointerdown=e=>{
 if(placing){placeStructure();return}
 e.target.setPointerCapture(e.pointerId);mouse=u.tap=true
};
$('#attack').onpointerup=$('#attack').onpointercancel=()=>mouse=false;
const pad=$('#joystick');
function steer(e){
 if(!pad.hasPointerCapture(e.pointerId))return;
 housePointer=null;
 let r=pad.getBoundingClientRect(),x=e.clientX-r.left-44,y=e.clientY-r.top-44,h=Math.max(26,Math.hypot(x,y));
 joy={x:x/h,y:y/h};u.a=Math.atan2(y,x);
 $('#knob').style.transform='translate('+joy.x*26+'px,'+joy.y*26+'px)'
}
pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);steer(e)};pad.onpointermove=steer;
pad.onpointerup=pad.onpointercancel=()=>{joy=null;$('#knob').style.transform=''};
function controls(){
 let key=(a,b)=>Number(keys.has(a)||keys.has(b));
 u.x=joy?joy.x:key('KeyD','ArrowRight')-key('KeyA','ArrowLeft');
 u.y=joy?joy.y:key('KeyS','ArrowDown')-key('KeyW','ArrowUp');
 u.fire=!placing&&(mouse||keys.has('Space'))
}
let latest = null, connection = null, predict = null;
if (online) {
  dialog('loading');
  const started=performance.now();
  const waiting=setInterval(()=>{
    const status=$('#joinStatus');
    const seconds=Math.floor((performance.now()-started)/1000);
    if(status&&seconds>=4)status.textContent='Serwer przygotowuje świat · '+seconds+' s. Przy pierwszym wejściu może to chwilę potrwać.';
  },1000);
  connection = gameAPI.connect({
    room: new URLSearchParams(location.search).get('room'),
    polling: document.documentElement.hasAttribute('data-poll'),
    input: u,
    identity: () => ({ username, look: defaultLook }),
    onJoin(playerId, state) {
      clearInterval(waiting);
      id = playerId;
      latest = s = state;
      Ruins = makeRuins(s.seed, !!s.expanded, !!s.legacyGrid);
      Forest = makeForest(Ruins);
      Ruins.setOutposts(s.outposts);
      Ruins.setPassages(s.passages);
      Ruins.relief.configure(s.hills);
      nodes = Forest.terrain(s.seed);
      predict = gameAPI.predictor(Forest, Ruins, nodes);
      mineMap = atlasFloor = castleCellar = fortFloor = hamlet = null;
      initChart();
      mapBG = makeMapBG();
      dialog('');
    },
    onState(state) { latest = state; },
    onError() { clearInterval(waiting);dialog('error'); }
  });
}
let last=performance.now(),acc=0,frames=0;
let pausedDrawn=false;
window.addEventListener('resize',()=>pausedDrawn=false);
canvas.addEventListener('contextrestored',()=>{resize();clearSurface();shades.clear();pausedDrawn=false});
function frame(now){
 if(online&&!latest){last=now;requestAnimationFrame(frame);return}
 if(menu==='seal')sealFrame(now);
 // Carry fractional time across refreshes (75, 120 and 144 Hz).
 if((!menu&&!pausedDrawn&&now-last+(online?0:acc*1000)<(online?12:16.5))||(!online&&menu&&pausedDrawn)){
   if(menu&&pausedDrawn&&!online)last=now;
   requestAnimationFrame(frame);return
 }
 pausedDrawn=!!menu;
 const dt=Math.min(.09,(now-last)/1000);last=now;
 controls();
 if(!menu||online)T+=dt;
 if(!online&&!menu){
   acc+=dt;
   while(acc>=1/60-.00017){game.tick(1/60,{solo:u});acc-=1/60}
 }else if(online&&latest){
   s = gameAPI.interpolate(s, latest, id, u.a, dt, Ruins);
   predict(s, latest, id, u, dt, connection.ping);
 }
 const p=s.players[id];
 if(p){
   if(placing&&(p.dead||p.cave||Ruins.below(p)||!editHouse()&&items[buildOrder[placing]].cost.some((n,i)=>n>p.bag[i])))placing=false;
   syncTerrain(p);updateTrip(p);
   if(!online&&!menu&&wantedSeed===null&&s.time-lastSave>=20)storeGame('auto');
   const extra=extraAction(p)??null;
   render(s,nodes,p,placing?buildOrder[placing]:u.mode,extra);hud(p,extra);
   countFrame(now);
   if(frames++%(graphics==='fast'?7:4)===0)minimap()
 }
 requestAnimationFrame(frame)
}
if(!online){
 const me=s.players[id];
 render(s,nodes,me,u.mode);hud(me);minimap();initSave()
}
requestAnimationFrame(frame);
