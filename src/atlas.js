'use strict';
let waypoint=null,atlasFloor=null,mineMap=null;
function landmark(kind){
 const fill={marsh:'#2e6653',snow:'#36618a',desert:'#a75a28',home:'#644033',garden:'#315a35',merchant:'#6a3b25',bench:'#445062',shrine:'#67329b',boss:'#682443',camp:'#9e4b2d',scroll:'#985c24',crypt:'#875c2a',active:'#265a43',pin:'#13627e',fort:'#872e21',cavern:'#493e47',shaft:'#765333',exit:'#20655c',key:'#77311d',treasure:'#814827'}[kind];
 dot(0,0,17,fill,ink,2.4);dot(0,0,14,null,'#ffffff3b',1.6);
 if(kind==='marsh'){cattails(0,6,.6)}
 else if(kind==='snow'){
   for(let j=0;j<6;j++){c.rotate(TAU/6);line([0,0,0,-12],'white',2.2);line([-4,-9,0,-6,4,-9],'white',2)}
 }
 else if(kind==='desert'){
   dot(0,-2,8,'#ffec8c');poly([-13,6,-5,0,3,6,9,2,13,7,6,11,-6,11],'#ffb85a','#7f461f',1.3)
 }
 else if(kind==='home'){at(0,0,.4);homeArt({x:0,y:0,mode:24},true);end()}
 else if(kind==='garden'){at(0,0,.68,.34);wheatEar();end()}
 else if(kind==='merchant'){at(0,0,.68);coin();end()}
 else if(kind==='bench'){at(0,0,.42);workbench();end()}
 else if(kind==='fort'){
   poly([-10,9,-10,-10,-6,-10,-6,-5,-2,-5,-2,-10,2,-10,2,-5,6,-5,6,-10,10,-10,10,9,3,9,3,1,-3,1,-3,9],'#ffdc85')
 }else if(kind==='cavern'){
   poly([-12,9,-11,-3,-5,-11,5,-11,12,-3,13,9],'#ffd785');
   poly([-7,9,-6,-2,0,-6,6,-2,7,9],'#211b29')
 }else if(kind==='shaft'){
   line([-8,-2,0,8,8,-2,0,8,0,-9],'#ffe490',4)
 }else if(kind==='exit'){
   line([-8,2,0,-8,8,2,0,-8,0,9],'#acfdd6',4)
 }else if(kind==='key')keyArt(0,0,.63);
 else if(kind==='treasure')emberSigil(0,0,.8);
 else if(kind==='camp'){
   poly([-9,3,-7,-9,-3,-5,2,-14,8,-2,7,6,0,10,-7,8],'#ff8b38');
   poly([-4,6,0,-5,5,4,2,10,-3,9],'#fff082')
 }else if(kind==='shrine'||kind==='active'){
   poly([0,-13,9,0,0,13,-9,0],kind==='active'?'#6affb0':'#dfbaff',ink,1.5);
   poly([0,-8,4,0,0,8,-4,0],'#fff')
 }else if(kind==='scroll'){at(0,0,.72);parchment();end()}
 else if(kind==='pin'){line([-5,10,-5,-10],'#fff',3);poly([-4,-10,10,-6,-4,1],'#ffdf53')}
 else{at(0,1,.6);royalCrown();end()}
}
function destinations(p){
 const closest=arr=>{
   let result,best=Infinity;
   for(const t of arr)if(known(t)){
     const d=dist(p,t);
     if(d<best){result=t;best=d}
   }
   return result
 };
 if(Ruins.layer(p)===3)return [['exit','Powrót do grot',Ruins.mine.entry],['boss',s.golemDead?'Kufer golema':'Kamienny Golem',Ruins.mine.heart]];
 if(Ruins.deep(p))return [
   ['exit','Kopalnia · III',Ruins.mine.gate],
   ['exit','Powrót do tuneli',Ruins.landing],
   ['boss',s.queenDead?'Gniazdo':'Królowa Pająków',Ruins.nest],
   ['pin','Zachodnie jezioro',Ruins.lakes[0]],
   ['pin','Wschodnie jezioro',Ruins.lakes[1]],
   ['treasure','Najbliższy kokon',closest(Ruins.cocoons.filter((t,i)=>!p.silk.includes(i)))],
   ...(p.job===2&&!p.medal?[['key','Medalion',Ruins.medal]]:[])
 ];
 if(Ruins.below(p))return [
   ['exit','Wyjście · twierdza',Ruins.exit],
   ['key','Strażnik klucza',closest(s.mobs.filter(m=>m.guard==='warden'))],
   s.keys<2?['treasure','Wrota skarbca',Ruins.underground(4,0)]:['treasure','Skarbiec',Ruins.treasure[4]],
   ['treasure','Boczna skrzynia',closest(Ruins.treasure.filter((t,i)=>Ruins.below(t)&&!t.relic&&!p.loot.includes(i)))],
   ['exit','Wyjście · cmentarz',Ruins.catacombs],
   s.cryptOpen?['crypt',p.crown?'Grobowiec':'Korona Władcy',Forest.crypt]:['boss','Władca Umarłych',Forest.arena],
   ['exit','Groty pajęcze · II',Ruins.depthGate],
   ['exit','Najbliższy szyb',closest(Ruins.stairs.slice(2).map(t=>t.bottom))],
   ['exit','Drabina na powierzchnię',closest((s.plus?.routes||[]).map(t=>t.bottom))]
 ];
 const drop=closest(s.shrines.filter(t=>t.status==='drop').map(t=>t.drop));
 const trial=s.shrines.find(t=>t.status==='active');
 const shrine=closest(s.shrines.filter(t=>t.status==='ready'));
 const garden=Farm.summary(p,s);
 return [
  ['camp','Główne ognisko',camp],
  drop?['scroll','Zwój',drop]:trial?['active','Trwająca próba',trial]:['shrine','Najbliższa kapliczka',shrine],
  ['boss','Cmentarz',Ruins.cemetery],
  ['fort','Spalona Twierdza',Ruins.entrance],
  ['merchant','Kupiec',Forest.merchant],
  ['bench','Warsztat',closest(s.build.filter(b=>b.mode===12&&b.hp>0))],
  ['garden',garden.ripe?'Plony do zebrania · '+garden.ripe:garden.growing?'Ogród · '+garden.next+' s':'Ogród',garden.target],
  ['boss','Obóz bandytów',closest(s.outposts.filter(t=>!p.raids?.includes(t.id)))],
  ['pin',p.horse?'Twój koń':'Dziki koń',p.horse||closest(s.horses)],
  ['home','Moje łóżko',s.build.find(b=>b.mode===24&&b.id===p.home)],
  ['shaft','Zejście do tuneli',closest(s.passages||[])],
  ['cavern','Jaskinia · 0',closest(Ruins.relief.caves.map(t=>t.tier.mouth))],
  ['boss',s.plus?.dead?'Smocze gniazdo':'Smok · +3',s.plus?.nest],
  ['fort','Opuszczona osada',closest(s.plus?.villages||[])],
  ['garden','Zagroda',closest(s.plus?.pens||[])],
  ['shaft','Własny szyb',closest((s.plus?.routes||[]).filter(t=>t.kind==='shaft').map(t=>t.top))]
 ]
}
function extraPoints(){
 if(!s.plus)return [];
 const z=s.plus;
 return [...z.villages.map(t=>['fort','Opuszczona osada',t]),...z.pens.map(t=>['garden','Zagroda',t]),
   ...z.routes.filter(t=>t.kind==='shaft').map(t=>['shaft','Własny szyb',t.top]),
   ...(z.nest?[['boss','Smoczy szczyt',z.nest]]:[])]
}
function pinTarget(t,name='Twój cel'){
 if(!known(t))return;
 if(Ruins.inVault(t)&&s.keys<2){
   t=Ruins.underground(4,0);name='Wrota skarbca'
 }
 waypoint={x:t.x,y:t.y,cave:t.cave,name,guardId:t.guard?t.id:null,benchId:t.mode===12?t.id:null};
 resume();tone(860,.14,'sine',1120);notify('Zaznaczono · '+name)
}
let atlasZoom=1;
function mapView(p,z){
 const pos=surfacePoint(p),r=.5/z;
 return {x:clamp(pos.x/Forest.span+.5,r,1-r)-r,y:clamp(pos.y/Forest.span+.5,r,1-r)-r,z}
}
function startMapView(p,mini){
 const size=mini?320:1200;
 const {x,y,z}=mapView(p,mini?(Ruins.expanded?4:1.75):atlasZoom);
 c.save();c.scale(z,z);c.translate(-x*size,-y*size)
}
const regionTips={forest:'Lasy',marsh:'Bagna · 2 ryby z jednego połowu',snow:'Kraina śniegu · +2 drewna za cios',desert:'Pustynia · podwójne wydobycie złota'};
function regionRoutes(p){
 if(!Ruins.expanded||Ruins.below(p))return '';
 return '<button id="seaRoute">⚓ Przystań · południe<small>Łódka · 24 drewna</small></button><div class="regions" role="group" aria-label="Nawiguj do biomu">'+Forest.landscape.biomes.regions.map(({kind})=>
   '<button data-region="'+kind+'" title="'+regionTips[kind]+'"><canvas width="76" height="76"></canvas>'+
   ({marsh:'Bagna',snow:'Śnieg',desert:'Pustynia'})[kind]+'</button>').join('')+'</div>'
}
function wireRegions(){
 const {biomes}=Forest.landscape;
 for(const btn of document.querySelectorAll('[data-region]')){
   const kind=btn.dataset.region,t=biomes.regions.find(t=>t.kind===kind);
   const old=c;c=btn.querySelector('canvas').getContext('2d');at(38,38,2);landmark(kind);end();c=old;
   btn.onclick=()=>{
     waypoint={x:t.x,y:t.y,name:biomes.names[kind],region:kind};
     resume();tone(860,.14,'sine',1120);notify('Kierunek · '+biomes.names[kind])
   }
 }
}
function regionMarkers(){
 const {biomes}=Forest.landscape;
 at(600,600,1200/Forest.span);
 for(const t of biomes.regions){
   if(!known(t)&&waypoint?.region!==t.kind)continue;
   const k=13/atlasZoom;
   at(t.x,t.y,k);landmark(t.kind);
   const name=biomes.names[t.kind],margin=name.length*5.5;
   label(name,clamp(t.x/k,margin-6000/k,6000/k-margin)-t.x/k,t.y>5400?-24:33,16,'#fff6df','center',4);end()
 }
 end()
}
function atlasPanel(){
 return '<canvas id="atlas" width="1200" height="1200" aria-label="Wybierz miejsce na mapie"></canvas>'+
 '<section id="routes"><h2>Mapa świata</h2><p id="progress"></p><div class="mapZoom"><button id="farther">−</button><span id="zoomLevel"></span><button id="closer">+</button></div>'+tripPanel()+regionRoutes(s.players[id])+huntPanel(s.players[id])+'<p>Wpisz nazwę i kliknij odkryte miejsce.</p>'+pinPanel(s.players[id])+
 destinations(s.players[id]).map((_,i)=>'<button data-place="'+i+'"><canvas width="76" height="76"></canvas><span></span></button>').join('')+
 '<button id="clearPin">Anuluj nawigację</button><button id="resume" class="primary">Wróć do gry</button></section>'
}
function updateAtlas(){
 const p=s.players[id];explore(p);tripButtons(p);
 const places=destinations(p);
 const below=Ruins.below(p);
 $('#routes h2').textContent=below?'Podziemia':'Mapa świata';
 $('#progress').textContent=(below?'Klucze · '+s.keys+' / 2  ·  Zawaliska · '+s.rubble.filter(t=>t.hp>0).length:'Kapliczki · '+s.won+' / '+s.shrines.length)+(online?' · Gra trwa':'');
 if(Ruins.layer(p)===3){
   $('#routes h2').textContent='Kopalnia · III';
   $('#progress').textContent=s.golemDead?'Golem pokonany':'Szukaj golema na północnym wschodzie'
 }else if(Ruins.deep(p)){
   $('#routes h2').textContent='Groty · II';
   $('#progress').textContent='Kokony · '+p.silk.length+' / 3'
 }
 const old=c;
 for(const btn of document.querySelectorAll('[data-place]')){
   const [kind,name,t]=places[Number(btn.dataset.place)];
   const hidden=!known(t);
   if(btn.hidden!==hidden||btn.disabled!==hidden)btn.hidden=btn.disabled=hidden;
   if(hidden)continue;
   const detail=name+'<small>'+meters(p,t)+'</small>';
   if(btn.dataset.detail!==detail){
     btn.dataset.detail=detail;btn.querySelector('span').innerHTML=detail
   }
   if(btn.dataset.icon===kind)continue;
   btn.dataset.icon=kind;
   c=btn.querySelector('canvas').getContext('2d');c.clearRect(0,0,76,76);at(38,38,2);landmark(kind);end()
 }
 c=old;


 const map=$('#atlas');
 c=map.getContext('2d');c.lineJoin=c.lineCap='round';startMapView(p,false);
 if(below){dungeonMap(p,false);fog(p,false);c.restore();c=old;return}
 if(!atlasFloor)atlasFloor=offscreen(1200,1200,()=>{
   c.drawImage(ground,0,0,1200,1200);
   at(600,600,1200/Forest.span);
   hillMap();
   for(const t of nodes){
     if(t.type==='gold'||t.type==='fallen'||s.patch[t.id]?.cleared)continue;
     at(t.x,t.y,.63*t.k);
     if(t.type==='rock')rock(1,false);
     else if(t.biome!=='forest'&&t.type!=='berries'){
       poly(ring(7,53,39),t.biome==='snow'?'#477b92':'#245a43');
       poly(ring(7,40,28),t.biome==='snow'?'#e1faff':t.biome==='marsh'?'#86ac4a':'#93cd51')
     }
     else if(t.type==='berries'){
       dot(0,0,26,'#438747');dot(-9,-7,7,'#8b79ff');dot(7,7,7,'#8b79ff')
     }else{
       poly(ring(7,52,40),'#236d42');poly(ring(7,38,30),t.type==='pine'?'#34934c':'#5ba339');
       dot(0,-4,14,t.type==='pine'?'#69b84c':'#87c43c')
     }
     end()
   }
   end()
 });
 c.drawImage(atlasFloor,0,0);
 at(600,600,1200/Forest.span);
 trailMarkers(p,false);
 for(const [kind,,t] of extraPoints()){at(t.x,t.y,4.2);landmark(kind);end()}
 for(const t of goldNodes)if(s.patch[t.id]?.hp!==0){
   at(t.x,t.y,.63*t.k);rock(1,true);end()
 }
 for(const b of s.build){
   if(House.isPart(b.mode)){
     if(House.floor(b.mode))box(b.x-32,b.y-32,64,64,0,'#deb377');
     if(House.edge(b.mode)){
       const dx=House.vertical(b)?0:32,dy=32-dx;
       line([b.x-dx,b.y-dy,b.x+dx,b.y+dy],b.mode===23?'#31abb0':'#6d3823',14)
     }
   }else if(b.mode===Farm.bed){
     const mature=Farm.ready(b,s.time);
     box(b.x-30,b.y-30,60,60,12,mature?'#ffde5c':b.wet?'#3ea588':'#80be41',ink,7);
     if(mature)star(b.x,b.y,23,'#fffce2')
   }else if(b.mode===Farm.well)dot(b.x,b.y,b.r,'#61defa',ink,7);
   else dot(b.x,b.y,b.r,'#be7944',ink,6)
 }
 const home=s.build.find(b=>b.mode===24&&b.id===p.home);
 if(home){at(home.x,home.y,4.2);landmark('home');end()}
 for(const t of s.shrines){
   if(t.status==='empty'){
     at(t.x,t.y,3);dot(0,0,11,'#385339');line([-6,0,-2,5,7,-5],'#daf9b3',3);end();continue
   }
   at(t.x,t.y,4.7);landmark(t.status==='drop'?'scroll':t.status==='active'?'active':'shrine');end()
 }
 const [kind,name,target]=places[2];
 at(target.x,target.y,5.3);landmark(kind);label(name,0,26,10,'#fff2bf');end();
 at(camp.x-36,camp.y+24,3.8);landmark('camp');end();
 for(const b of s.build)if(b.mode===12&&b.hp>0&&known(b)){
   at(b.x,b.y,3.3);landmark('bench');end()
 }
 at(Forest.merchant.x,Forest.merchant.y,4.8);landmark('merchant');label('Kupiec',0,27,11,'#ffecaa');end();
 at(Ruins.fort.x,Ruins.fort.y,5);
 box(-73,-61,146,122,7,'#65383bdd','#3d2534',3);
 for(const x of [-70,70])for(const y of [-59,59])dot(x,y,9,'#a07360',ink,2);
 label('Spalona Twierdza',0,33,12,'#ffecaa');end();
 for(const t of s.passages||[])if(known(t)){at(t.x,t.y,4.6);landmark('shaft');end()}
 at(Ruins.entrance.x,Ruins.entrance.y,5);landmark('fort');end();
 for(const t of Ruins.relief.caves)if(known(t)){at(t.x,t.y,4.6);landmark('cavern');end()}
 if(p.cave)interiorMap(p);
 for(const a of Object.values(s.players)){
   if(!Ruins.same(a,p))continue;
   at(a.x,a.y,4.2,a.angle);
   poly([15,0,-10,-10,-6,0,-10,10],a===p?'#fff':'#46eafe',ink,2.6);end()
 }
 tripMarkers(p,4.7);
 if(waypoint){
   c.setLineDash([35,21]);line([p.x,p.y,waypoint.x,waypoint.y],'#194559',12);c.setLineDash([]);
   at(waypoint.x,waypoint.y,5);landmark('pin');end()
 }
 end();fog(p,false);regionMarkers();c.restore();c=old
}
function openAtlas(){
 const map=$('#atlas');wireRegions();
 if($('#bountyTrip'))$('#bountyTrip').onclick=()=>startTrip('bounty');
 wireHunts();wirePins(s.players[id]);
 const zoom=step=>{
   atlasZoom=clamp(atlasZoom*step,1,4);
   $('#zoomLevel').textContent=atlasZoom+'×';
   $('#farther').disabled=atlasZoom<=1;$('#closer').disabled=atlasZoom>=4;
   if(step!==1)updateAtlas()
 };
 $('#farther').onclick=()=>zoom(.5);$('#closer').onclick=()=>zoom(2);
 map.onwheel=e=>{e.preventDefault();zoom(e.deltaY<0?2:.5)};
 zoom(1);
 $('#clearPin').disabled=!waypoint;
 $('#goHome').onclick=()=>startTrip('home');
 $('#activeTrip').onclick=$('#clearPin').onclick=()=>{waypoint=null;resume()};
 for(const btn of document.querySelectorAll('[data-place]'))btn.onclick=()=>{
   const [,name,place]=destinations(s.players[id])[Number(btn.dataset.place)];
   if(known(place))pinTarget(place,name)
 };
 map.onclick=e=>{
   const rect=map.getBoundingClientRect(),view=mapView(s.players[id],atlasZoom);
   const worldX=(view.x+(e.clientX-rect.left)/rect.width/view.z-.5)*Forest.span;
   const worldY=(view.y+(e.clientY-rect.top)/rect.height/view.z-.5)*Forest.span;
   const p=s.players[id];
   if(Ruins.below(p)){
     const t=Ruins.down({x:worldX,y:worldY});
     t.y+=(Ruins.layer(p)-1)*Ruins.depth*Ruins.cell;
     if(mapClick(t))return;
     const {x,y}=t;
     if(Ruins.layer(p)===3){
       for(const rail of Ruins.mine.carts){
         for(const [stop,title] of [[rail.track[0],rail.from],[rail.track.at(-1),rail.to]])
           if(dist(t,stop)<68&&known(stop))return pinTarget(stop,'Przystanek · '+title)
       }
     }
     const warden=s.mobs.find(m=>m.guard==='warden'&&dist(m,t)<52);
     const chest=Ruins.treasure.find(q=>dist(q,t)<52);
     const shaft=Ruins.stairs.find(q=>q.shaft&&dist(t,q.bottom)<100&&known(q.bottom));
     if(shaft)pinTarget(shaft.bottom,shaft.place);
     else if(dist(t,Ruins.catacombs)<100)pinTarget(Ruins.catacombs,'Cmentarz');
     else if(dist(t,s.cryptOpen?Forest.crypt:Forest.arena)<104)pinTarget(s.cryptOpen?Forest.crypt:Forest.arena,'Krypta Władcy');
     else if(warden)pinTarget(warden,'Strażnik klucza');
     else if(chest)pinTarget(chest,chest.name);
     else if(dist(t,Ruins.exit)<90)pinTarget(Ruins.exit,'Wyjście');
     else{
       const col=Ruins.column(t),row=Math.round(y/Ruins.cell);
       let closest=null;
       for(let i=col-1;i<=col+1;i++)for(let j=row-1;j<=row+1;j++){
         if(!Ruins.floor(i,j))continue;
         const q=Ruins.underground(i,j);
         if(!closest||dist(t,q)<dist(t,closest))closest=q
       }
       if(closest&&dist(t,closest)<78)pinTarget(closest)
     }
     return
   }
   const target={x:clamp(worldX,32-Forest.size,Forest.size-32),
                 y:clamp(worldY,32-Forest.size,Forest.size-32)};
   if(mapClick(target))return;
   const points=[...destinations(s.players[id]),...extraPoints(),...Ruins.relief.caves.map(t=>['cavern','Jaskinia · 0',t.tier.mouth]),...Ruins.stairs.slice(2).map(q=>['shaft',q.place,q.top]),...s.shrines.map(t=>['shrine','Kapliczka',t]),
     ...s.build.filter(b=>b.mode===12&&b.hp>0).map(b=>['bench','Warsztat',b]),
     ...s.outposts.map(t=>['boss',p.raids?.includes(t.id)?'Przeszukany obóz':'Obóz bandytów',t]),
     ...(!p.horse?s.horses.map(t=>['pin','Dziki koń',t]):[])];
   const snap=points.filter(([,name,t])=>known(t)&&dist(target,t)<85).sort((a,b)=>dist(target,a[2])-dist(target,b[2]))[0];
   if(known(Ruins.entrance)&&Ruins.inFort(target))pinTarget(Ruins.entrance,'Spalona Twierdza');
   else if(snap)pinTarget(snap[2],snap[1]);else pinTarget(target)
 };
 updateAtlas()
}
function meters(a,b){return Math.ceil(dist(a,b)/10)+' m'}
function directions(p){
 if(!waypoint)return [];
 const w=waypoint;
 if(w.guardId){
   const m=s.mobs.find(a=>a.id===w.guardId);
   if(!m){waypoint=null;return []}
   w.x=m.x;w.y=m.y
 }
 const rock=Ruins.nextBlock(p,w,s);
 if(w.rock?.index!==rock?.index||!w.from||w.keys!==s.keys||w.dug!==s.dug.length||
    dist(w.from,p)>36||dist(w.end,w)>24||dist(w.from,p)>4&&(dist(p,w.path[0]||w)<14||T-w.updated>.25)){
   w.rock=rock;
   const fromOutside=rock&&Ruins.zone(p)===(rock.index===0?-1:1);
   const dest=rock?{x:rock.x+(fromOutside?1:-1)*(rock.index?72:-72),y:rock.y}:w;
   w.path=Ruins.route(p,dest,s.keys);
   if(rock)w.path.push({x:rock.x,y:rock.y});w.from={x:p.x,y:p.y};w.updated=T;w.keys=s.keys;w.end={x:w.x,y:w.y};w.dug=s.dug.length
 }
 return w.path
}
function dungeonMap(p,mini){
 const z=1200/Forest.span,k=mini?8:4.7;
 at(0,0,mini?320/1200:1);
 c.lineCap=c.lineJoin='round';
 c.drawImage(mapBG,0,0,1200,1200);
 box(0,0,1200,1200,0,'#14121edf');
 const center=Ruins.down({x:0,y:0});
 const deep=Ruins.deep(p),third=Ruins.layer(p)===3;
 center.y+=(Ruins.layer(p)-1)*Ruins.depth*Ruins.cell;
 if(!mineMap)mineMap=offscreen(1200,1200,()=>{
   at(600,600,z);c.translate(-center.x,-center.y);
   if(third){
     for(const pad of [15,0]){
       const color=pad?'#da965f':'#674f51';
       for(const path of Ruins.mine.paths)line(path,color,192+pad);
       for(const t of Ruins.mine.rooms)dot(t.x,t.y,t.r*72+pad,color)
     }
     for(const t of Ruins.mine.lava)dot(t.x,t.y,t.r,'#ff7629');
     for(const rail of Ruins.mine.carts){
       line(rail.track.flatMap(t=>[t.x,t.y]),'#f2b666',16);
       for(const t of [rail.track[0],rail.track.at(-1)])dot(t.x,t.y,35,'#ffd990',ink,7)
     }
     end();return
   }
   if(deep){
     for(const pad of [14,0]){
       const color=pad?'#aa99bf':'#514363';
       for(const path of Ruins.lowerPaths)line(path,color,198+pad*2);
       for(const t of Ruins.lowerRooms)dot(t.x,t.y,t.r*72+pad,color)
     }
     for(const t of Ruins.lakes)oval(t.x,t.y,138,112,'#2094a8','#8bf9fa',6);
     end();return
   }
   for(const r of [43,36.6])for(let x=Ruins.left;x<=Ruins.right;x++)for(let y=Ruins.top;y<=Ruins.bottom;y++){
     if(!Ruins.floor(x,y))continue;
     const t=Ruins.underground(x,y);
     if(!Ruins.zone(t))continue;
     c.fillStyle=r===43?'#aa9681':Ruins.inCrypt(t)?'#385951':Ruins.inVault(t)?'#835440':'#5e525d';
     c.fillRect(t.x-r,t.y-r,r*2,r*2)
   }
   for(const outer of [true,false]){
     const color=outer?'#ad9278':'#63534c',pad=outer?15:0;
     for(const vein of Ruins.veins)line(vein.path,color,vein.width+pad);
     for(const t of Ruins.treasure)if(Ruins.below(t)&&!Ruins.zone(t))dot(t.x,t.y,87+pad/2,color);
     line([Ruins.origin-30*72,0,Ruins.origin-28*72,0],color,72+pad);
     line([Ruins.origin-13*72,0,Ruins.origin-11*72,0],color,72+pad)
   }
   end()
 });
 c.drawImage(mineMap,0,0);
 at(600,600,z);c.translate(-center.x,-center.y);
 for(const [x,y] of s.dug){
   const t=Ruins.underground(x,y);
   if(Ruins.same(t,p))box(t.x-37,t.y-37,74,74,6,'#a57648')
 }
 if(s.keys<2)box(Ruins.door.x-18,-43,36,86,3,'#ff7444',ink,4);
 const path=directions(p);
 if(path.length){
   c.setLineDash([17*k,11*k]);line([p.x,p.y,...path.flatMap(t=>[t.x,t.y])],'#ffc759',5*k);c.setLineDash([])
 }
 const mark=(t,kind)=>{at(t.x,t.y,k);landmark(kind);end()};
 if(third){
   for(const t of s.wagons)box(t.x-46,t.y-34,92,68,12,'#bbf2f6',ink,9);
   mark(Ruins.mine.entry,'exit');mark(Ruins.mine.heart,s.golemDead?'treasure':'boss');
   if(!mini)for(const t of Ruins.mine.ores)if(s.mined[t.id]?.hp!==0)dot(t.x,t.y,27,orePalette[t.slot][2],ink,6)
 }else if(deep){
   mark(Ruins.mine.gate,'exit');
   mark(Ruins.landing,'exit');mark(Ruins.nest,'boss');
   if(p.job===2&&!p.medal)mark(Ruins.medal,'key');
   for(const [i,t] of Ruins.cocoons.entries())if(!p.silk.includes(i))dot(t.x,t.y,34,'#eee0ff',ink,5);
   if(!mini)label('Gniazdo',Ruins.nest.x,Ruins.nest.y+135,52,'#f5c2ff','center',10)
 }else{
 mark(Ruins.depthGate,'exit');
 if(s.cryptOpen&&!p.crown)mark(Forest.crypt,'crypt');
 for(const m of s.mobs)if(Ruins.below(m)){
   if(m.lord)mark(m,'boss');
   else if(m.guard==='warden')mark(m,'key');
   else dot(m.x,m.y,7*k,'#ff6752',ink,2*k)
 }
 for(const [i,t] of Ruins.treasure.entries()){
   if(!Ruins.below(t)||p.loot.includes(i))continue;
   if(t.relic)mark(t,'treasure');
   else{at(t.x,t.y,k*.79);box(-15,-11,30,22,4,'#ffbc47',char,3);line([-14,-2,14,-2],char,2);dot(0,0,4,char);end()}
 }
 for(const t of s.rubble)if(t.hp>0){
   at(t.x,0,k*.46);rock();line([-15,-15,15,15],'#ff895c',7);line([15,-15,-15,15],'#ff895c',7);end()
 }
 for(const pair of Ruins.stairs)mark(pair.bottom,'exit');
 for(const a of s.plus?.routes||[])mark(a.bottom,'exit');
 if(!mini){
   label('Cmentarz',Ruins.catacombs.x,Ruins.catacombs.y+148,60,'#a2ffd0','center',12);
   label('Twierdza',Ruins.exit.x,Ruins.exit.y-135,60,'#ffdb98','center',12);
   label('Tunele',Ruins.origin-20*72,0,60,'#ede0cc','center',12)
 }
 }
 tripMarkers(p,k);
 if(waypoint)mark(waypoint,'pin');
 for(const a of Object.values(s.players))if(Ruins.same(a,p)&&!a.dead){
   at(a.x,a.y,k*.95,a.angle);poly([17,0,-11,-11,-6,0,-11,11],a===p?'#fff':'#46eafe',ink,2.5);end()
 }
 end();end()
}
function interiorMap(p){
 const cave=Ruins.relief.caves[p.cave-1];
 cliffOutline(cave.tier);paint('#211c2b','#493e47',20);
 poly(cave.points.flatMap(t=>[t.x,t.y]),'#987965');
 for(const a of cave.ores)if(s.mined[a.id]?.hp!==0)dot(a.x,a.y,28,orePalette[a.slot][3]);
 dot(cave.x,cave.y,38,'#ffe693')
}
function drawWaypoint(p){
 if(!waypoint)return;
 if(s.plus?.nest&&dist(waypoint,s.plus.nest)<4&&dist(p,waypoint)<330&&Ruins.relief.level(p)===3){
   waypoint=null;return
 }
 const below=Ruins.below(p),path=below?directions(p):[];
 if(!waypoint)return;
 if(huntDirections(p))return;
 const trip=waypoint.trip,stairs=trip&&trip.floor!==trip.to;
 if(stairs&&dist(p,waypoint)<=72&&Ruins.clear(p,waypoint,s))return;
 if(!stairs&&dist(p,waypoint)<(below?82:Ruins.inFort(waypoint)?72:95)&&(Ruins.clear(p,waypoint,s)||waypoint.name==='Jaskinia · 0'&&!p.cave&&!Ruins.relief.level(p))){
   if(trip?.kind==='ally')return;
   waypoint=null;notify('Cel osiągnięty');tone(720,.28,'sine',1480);return
 }
 const portal=(!Ruins.same(p,waypoint)&&!below)?Ruins.relief.caves[(p.cave||waypoint.cave)-1]:null;
 let climb;
 if(!below&&!portal&&s.plus?.nest&&dist(waypoint,s.plus.nest)<4){
   const peak=Ruins.relief.tiers.filter(t=>t.summit===1),base=peak[0];
   if(base){
     const height=Math.abs(p.x-base.x)<base.w+3&&Math.abs(p.y-base.y)<base.d+3?Ruins.relief.level(p):0;
     const stair=peak[height]?.stairs[0];
     if(stair){
       const offset=dist(p,stair)<69?-55:42;
       climb={x:stair.x+offset*stair.nx,y:stair.y+offset*stair.ny,level:height+1}
     }
   }
 }
 const next=portal?{x:portal.x,y:portal.y+(p.cave?79:25)}:climb||path[0]||waypoint,d=dist(p,next);
 if(below&&waypoint.rock&&dist(p,waypoint.rock)<127)return;
 const angle=Math.atan2(next.y-p.y,next.x-p.x);
 const far=d*Z>Math.min(W,H)*.34;
 const r=far?Math.min(170,W*.29,H*.25):d*Z;
 if(below&&path.length){
   at(W/2,H/2,Z);c.translate(-p.x,-p.y);
   const pts=[p.x,p.y,...path.flatMap(t=>[t.x,t.y])];
   c.setLineDash([3,18]);c.lineDashOffset=-T*24;
   line(pts,'#1c1122aa',7);line(pts,'#ffe184dc',3.6);end()
 }
 at(W/2+r*Math.cos(angle),H/2+r*Math.sin(angle));
 if(far||path.length>1){
   at(0,0,1,angle);
   if(d*Z>51)poly([17,0,-9,-11,-4,0,-9,11],'#ffe169',ink,3);end()
 }else{
   at(0,-22);landmark('pin');end()
 }
 if(d*Z>51){
   const len=path.reduce((sum,t,i)=>sum+dist(i?path[i-1]:p,t),0);
   const distance=climb?'Schody +'+climb.level+' · '+meters(p,next):portal?(p.cave?'Wyjście':'Jaskinia')+' · '+meters(p,next):len?Math.ceil(len/10)+' m':meters(p,waypoint);
   const name=stairs?waypoint.name:trip?.kind==='pin'?'Cel':waypoint.name;
   label(trip&&far&&W>540?name+' · '+distance:distance,0,far||path.length>1?23:9,14,'#fff3b7','center',4)
 }
 end()
}
