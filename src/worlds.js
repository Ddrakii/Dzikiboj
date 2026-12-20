'use strict';
let worldId='',worldName='Stary świat',lobbyTab='solo',lobbyStatus='';
const modes={easy:'Łagodny',normal:'Zwykły',hard:'Surowy'};
const saveKey=(slot,key=worldId)=>savePrefix+(key?key+'_':'')+slot;
const safeText=t=>String(t).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const newId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,9);
function savedGame(slot,key=worldId){
 try{
   const data=JSON.parse(localStorage.getItem(saveKey(slot,key)));
   if(data?.version===1&&data.state?.players?.solo&&Number.isInteger(data.state.seed))return data
 }catch{}
}
function currentSave(){return {...game.snapshot(),worldName,chart:chartSave(),trackedPlan,when:Date.now()}}
function storeGame(slot){
 if(online||!allowAuto)return false;
 lastSave=s.time;
 try{
   localStorage.setItem(saveKey(slot),JSON.stringify(currentSave()));
   if(slot==='manual')notify('Zapisano świat');
   return true
 }catch{notify('Brak miejsca na zapis. Wyeksportuj świat z pauzy.');return false}
}
function startWorld(sim,key,name,data={}){
 game=sim;s=sim.s;nodes=game.nodes;Ruins=game.layout;Forest=makeForest(Ruins,s.roadVersion===1,!!s.clearing);
 lastRegion='';worldId=key;worldName=name;initChart(data.chart);
 username=s.players.solo.name;loadTracker(s.players.solo,data.trackedPlan);
 mapBG=makeMapBG();mineMap=atlasFloor=castleCellar=fortFloor=hamlet=waypoint=null;
 dock.state=null;lastSound=data.serial||0;lastSave=s.time;techState=terrainVersion=lastQuest='';allowAuto=true;
 clearCarried();learning=null;u.learn=u.craft=u.intent=null;u.buy=false;
 s.players.solo.mode=0;select(0);dialog('');syncTerrain(s.players.solo);minimap();
 notify(worldName+' · '+s.seed)
}
function loadWorld(slot,key=worldId){
 const data=savedGame(slot,key);
 if(!data)return;
 try{startWorld(Forest.fromSave(data),key,data.worldName||'Stary świat',data)}
 catch{lobbyError('Nie udało się odczytać zapisu')}
}
function saveButtons(key=worldId){
 let html='';
 for(const slot of ['auto','manual']){
   const data=savedGame(slot,key);
   if(data)html+='<button data-id="'+key+'" data-load="'+slot+'">'+(slot==='auto'?'Kontynuuj':'Wczytaj zapis ręczny')+' · poz. '+Number(data.state.players.solo.level)+'<small>'+new Date(data.when).toLocaleString('pl-PL')+'</small></button>'
 }
 return html
}
function initSave(){
 if(online)return;
 if(wantedSeed!==null){worldId=newId();worldName='Świat '+s.seed;allowAuto=true;return}
 dialog('welcome');
 window.addEventListener('pagehide',()=>{if(allowAuto)storeGame('auto')})
}
function allWorlds(){
 const ids=new Set(['']);
 try{
   for(let i=0;i<localStorage.length;i++){
     const key=localStorage.key(i);
     if(!key.startsWith(savePrefix))continue;
     const m=/^([a-z0-9]+)_(auto|manual)$/.exec(key.slice(savePrefix.length));
     if(m)ids.add(m[1])
   }
 }catch{}
 return [...ids].map(key=>{
   const a=savedGame('auto',key),b=savedGame('manual',key);
   return {key,data:!a||b?.when>a.when?b:a}
 }).filter(t=>t.data).sort((a,b)=>b.data.when-a.data.when)
}
function roomAddress(host,code){
 if(!/^[a-zA-Z0-9_-]{1,24}$/.test(code))return null;
 const bare=/^[a-zA-Z0-9.-]+(:\d{1,5})?$/.test(host);
 if(!bare&&!/^https?:\/\/[a-zA-Z0-9.-]+(:\d{1,5})?\/?$/i.test(host))return null;
 try{
   const url=new URL(bare?'http://'+host+(host.includes(':')?'':':8787'):host);
   url.searchParams.set('room',code);
   return url.href
 }catch{return null}
}
function invitePanel(loading=false){
 return (loading?'':'<p>Gra trwa. Po wyjściu ostatniej osoby świat znika.</p>')+
   '<label>Kod pokoju<input readonly id="inviteCode"></label><button id="copyCode">Kopiuj kod</button>'+
   '<input readonly id="inviteUrl" aria-label="Link do pokoju"><button class="primary" id="copyInvite">Kopiuj link do pokoju</button>'
}
function wireInvite(){
 const code=new URLSearchParams(location.search).get('room');
 function bind(field,btn,value,label){
   field.value=value;
   field.onclick=()=>field.select();
   btn.onclick=async()=>{
     try{await navigator.clipboard.writeText(value);btn.textContent='Skopiowano '+label}
     catch{field.focus();field.select();btn.textContent='Skopiuj zaznaczony '+label+' · Ctrl+C'}
   }
 }
 bind($('#inviteCode'),$('#copyCode'),code,'kod');
 bind($('#inviteUrl'),$('#copyInvite'),location.origin+'/?room='+encodeURIComponent(code),'link')
}
function roomPanel(){
 const hosted=location.protocol.startsWith('http');
 const info=hosted?'Załóż pokój i wyślij znajomym link z menu pauzy. Maksymalnie 8 osób.':'Masz zaproszenie? Otwórz cały link w przeglądarce. Aby grać przez internet z własnego komputera, uruchom „Graj przez Internet” z folderu gospodarza. Poniżej możesz podać adres działającego serwera HTTPS lub LAN.';
 const address=hosted?'':'<label>Adres serwera<input id="host" maxlength="160" placeholder="https://… lub 192.168.1.20:8787" value="127.0.0.1:8787"></label>';
 return '<h2>Wspólna gra</h2><p>'+info+' Pokój znika po wyjściu ostatniej osoby.</p>'+address+
 '<button class="primary" id="newRoom">Stwórz pokój</button>'+
 '<label>Kod istniejącego pokoju<input id="roomCode" maxlength="24" autocomplete="off" placeholder="Kod od gospodarza"></label><button id="joinRoom">Dołącz przez kod</button>'
}
function worldPanel(){
 const solo=lobbyTab==='solo',worlds=allWorlds();
 let html='<div class="wildBanner"><canvas width="1140" height="218" id="wildBanner"></canvas><h1>Dzik<span>obój</span></h1></div>'+
  '<div class="worldTabs"><button id="soloTab" aria-pressed="'+solo+'">Jeden gracz</button><button id="roomTab" aria-pressed="'+!solo+'">Wspólna gra</button><button data-style>Postać</button></div><div id="lobbyStatus" role="status">'+safeText(lobbyStatus)+'</div>';
 if(!solo)return html+roomPanel();
 html+='<div class="worldColumns"><section class="worldList"><h2>Twoje światy <small>'+worlds.length+'</small></h2>';
 if(!worlds.length)html+='<div class="emptyWorld"><canvas id="campArt" width="300" height="156"></canvas><strong>Tu pojawią się zapisy</strong><p>Gra zapisuje postęp co 20 sekund w tej przeglądarce.</p></div>';
 for(const {key,data} of worlds){
   html+='<article><strong>'+safeText(data.worldName||'Stary świat')+'</strong><p>'+data.state.seed+' · '+safeText(modes[data.state.difficulty]||modes.normal)+(data.state.expanded?'':' · klasyczny')+'</p>'+
    saveButtons(key)+'<div class="worldTools"><button data-export="'+key+'">Eksportuj</button><button data-remove="'+key+'">Usuń</button></div></article>'
 }
 html+='</section><section><h2>Nowy świat</h2><label>Nazwa<input id="worldName" maxlength="32" placeholder="Moja polana"></label>'+
   '<label>Ziarno świata<input id="seedBox" inputmode="numeric" maxlength="10" placeholder="Losowe"></label>'+
   '<label>Trudność<select id="difficulty"><option value="easy">Łagodny</option><option value="normal" selected>Zwykły</option><option value="hard">Surowy</option></select></label>'+
   '<p id="difficultyDesc">Standardowe obrażenia wrogów.</p><button class="primary" id="fresh">Stwórz i zagraj</button>'+
   '<button id="importWorld">Importuj zapis</button><input id="saveFile" type="file" accept=".json,application/json" hidden></section></div>';
 return html
}
function lobbyError(msg){
 if($('#lobbyStatus'))$('#lobbyStatus').textContent=msg;else notify(msg)
}
function downloadWorld(data){
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));
 a.download='Dzikoboj-'+(data.worldName||'zapis').replace(/[^\p{L}0-9_-]+/gu,'-')+'-'+data.state.seed+'.json';
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function validateSave(data){
 const check=ok=>{if(!ok)throw Error('Nieprawidłowy zapis')};
 const count=n=>Number.isSafeInteger(n)&&n>=0&&n<=1e9;
 const point=t=>t&&Number.isFinite(t.x)&&Number.isFinite(t.y)&&Math.max(Math.abs(t.x),Math.abs(t.y))<55000;
 const bag=a=>Array.isArray(a)&&a.length>=11&&a.length<=Farm.slots&&a.every(count);
 const state=data?.state,p=state?.players?.solo;
 function validateTree(value,depth=0){
   check(depth<18);
   if(typeof value==='string')check(value.length<=512&&!/[<>]/.test(value));
   else if(typeof value==='number')check(Number.isFinite(value)&&Math.abs(value)<1e11);
   else if(value&&typeof value==='object'){
     for(const [key,child] of Object.entries(value)){
       if(value===p&&key==='name')continue;
       validateTree(child,depth+1)
     }
   }
 }
 validateTree(state);
 check(data.version===1&&p&&Object.keys(state.players).length===1&&p.id==='solo'&&typeof p.name==='string');
 check(Number.isInteger(state.seed)&&state.seed>=0&&state.seed<=4294967295&&count(data.serial)&&Number.isInteger(data.random));
 check(gameAPI.Skills.valid(p));
 check(point(p)&&p.level>0&&count(p.level)&&count(p.xp)&&count(p.scrolls)&&bag(p.bag)&&p.inventory&&p.unlocks.every(Forest.technology));
 check(Object.values(p.inventory).every(count)&&Array.isArray(p.done)&&Array.isArray(p.loot)&&Array.isArray(p.silk));
 check(p.job===null||count(p.job)&&!!Forest.tasks[p.job]);
 if(state.saga){
   const z=state.saga,a=p.saga;
   const vector=(v,n,fn)=>Array.isArray(v)&&v.length===n&&v.every(fn);
   const coords=(list,n)=>Array.isArray(list)&&list.length<=n&&list.every(point);
   check(state.expanded&&a&&count(z.stage)&&z.stage<=3&&z.paid&&Object.values(z.paid).every(count));
   check(coords(z.bosses,4)&&coords(z.hazards,128)&&coords(z.plants,170)&&coords(z.trees,100)&&coords(z.ruins,20));
   check(coords(z.tables,60)&&coords(z.cellars,60)&&z.cellars.every(t=>bag(t.stock)&&t.stock.length>=28));
   check(z.plants.every(t=>count(t.kind)&&t.kind<3&&Number.isFinite(t.at)));
   check(z.bosses.every(t=>count(t.kind)&&t.kind<=3)&&z.ruins.every(t=>count(t.kind)&&t.kind<=4));
   check(vector(a.worn,5,k=>k===null||k===1||k===0)&&vector(a.owned,2,n=>count(n)&&n<=31));
   check(vector(a.quests,4,n=>count(n)&&n<=4)&&vector(a.potions,5,count)&&vector(a.until,5,Number.isFinite));
   check(vector(a.cores,4,b=>typeof b==='boolean')&&[a.herb,a.bud,a.toxin].every(count));
   check(!p.cellar||p.deck&&count(p.cellar)&&p.cellar<=z.cellars.length);
   check(state.mobs.every(m=>m.champion==null||count(m.champion)&&m.champion<4))
 }else check(!p.cellar&&!p.saga);
 check(p.lordQuest==null||p.lordQuest==='active'||p.lordQuest==='done');
 check(state.dug.length<30000&&state.dug.every(t=>Array.isArray(t)&&t.length===2&&t.every(v=>Number.isInteger(v)&&Math.abs(v)<700)));
 check(Array.isArray(state.returning)&&state.returning.length<800&&state.shrines.length===9);
 check(state.time>=0&&Number.isFinite(state.time)&&state.keys>=0&&state.keys<=2);
 check(state.shots.every(t=>t.mode===8||t.mode===9||t.mode===39));
 check(!p.belt||Array.isArray(p.belt)&&[9,16].includes(p.belt.length)&&p.belt.every(k=>k===null||count(k)));
 check(!p.unequipped||Array.isArray(p.unequipped)&&p.unequipped.every(k=>Forest.wearable.includes(k)));
 check(!state.difficulty||Object.hasOwn(modes,state.difficulty));
 check(!data.worldName||typeof data.worldName==='string'&&data.worldName.length<=64);
 for(const key of ['mobs','shrines','build','rubble','shots','events','orbs','bolts','webs']){
   const arr=state[key];check(Array.isArray(arr)&&arr.length<=5000&&arr.every(point))
 }
 const stacks=o=>!o.stacks||Array.isArray(o.stacks)&&o.stacks.every(x=>x===null||Array.isArray(x)&&count(x[0])&&x[0]<Farm.slots&&count(x[1]));
 check(!p.hold||bag(p.hold.store)&&stacks(p.hold));
 check(!p.horse||point(p.horse)&&bag(p.horse.store)&&stacks(p.horse));
 check(!p.riding||p.horse&&p.saddle);
 if(p.gearStats)for(const [k,g] of Object.entries(p.gearStats)){
   check(Object.hasOwn(Trail.capacity,k)&&count(g.tier)&&g.tier<=4&&count(g.perk)&&g.perk<=3&&count(g.used)&&g.used<=Trail.max(k,g))
 }
 if(state.wagons){
   check(Array.isArray(state.wagons)&&state.wagons.length===Ruins.mine.carts.length);
   for(const [i,w] of state.wagons.entries()){
     check(point(w)&&[-1,0,1].includes(w.dir)&&[-1,1].includes(w.next)&&Number.isFinite(w.angle)&&
       Number.isFinite(w.d)&&w.d>=0&&Number.isFinite(w.speed)&&w.speed>=0&&w.speed<=585);
     if(w.rider!=null)check(w.rider===p.id&&p.cart===i&&w.dir!==0)
   }
 }
 if(p.cart!=null)check(count(p.cart)&&state.wagons?.[p.cart]?.rider===p.id);
 check(stacks(p)&&state.build.every(t=>count(t.mode)&&Forest.buildingMode(t.mode)&&(!t.store||bag(t.store))&&stacks(t)));
 check(state.mobs.every(m=>!m.attack||Object.hasOwn(Combat.patterns,m.attack.kind)));
 check(!state.drops||state.drops.every(t=>point(t)&&count(t.n)&&count(t.type)&&(t.kind==='stock'?t.type<Farm.slots:Forest.technology(t.type))));
 if(data.chart){
   check([3,4].includes(data.chart.maps.length)&&data.chart.maps.every(a=>a.length<=14400&&a.every(i=>count(i)&&i<14400)));
   check(data.chart.pins.length<=60&&data.chart.pins.every(t=>point(t)&&typeof t.name==='string'&&t.name.length<=24&&Object.hasOwn(pinIcons,t.icon)))
 }
 const sim=Forest.fromSave(structuredClone(data));
 if(state.wagons)check(state.wagons.every((w,i)=>w.d<=sim.layout.mine.carts[i].length));
 check(Object.keys(state.patch).every(k=>sim.nodes[k]?.type));
 sim.tick(1/60,{solo:{mode:0}});
 return data
}
async function importWorld(file){
 if(!file)return;
 try{
   if(file.size>4000000)throw Error();
   const data=validateSave(JSON.parse(await file.text(),(key,val)=>{
     if(['__proto__','constructor','prototype'].includes(key)||typeof val==='number'&&!Number.isFinite(val))throw Error();
     return val
   }));
   data.worldName=(data.worldName||'Wczytany świat').slice(0,32)+' (kopia)';data.when=Date.now();
   localStorage.setItem(saveKey('auto',newId()),JSON.stringify(data));
   lobbyStatus='Dodano kopię świata.';dialog('welcome')
 }catch{lobbyError('Import nieudany. Sprawdź plik zapisu i wolne miejsce w przeglądarce.')}
}
function wireWorlds(){
 if($('#goLobby')){
   $('#goLobby').onclick=()=>{
     saveName();if(!storeGame('auto'))return;
     allowAuto=false;lobbyTab='solo';lobbyStatus='';dialog('welcome')
   };
   $('#exportCurrent').onclick=()=>downloadWorld(currentSave())
 }
 if(menu!=='welcome')return;
 const prev=c;c=$('#wildBanner').getContext('2d');c.lineJoin=c.lineCap='round';
 const sky=c.createLinearGradient(0,0,0,218);sky.addColorStop(0,'#548a89');sky.addColorStop(1,'#e1d887');c.fillStyle=sky;c.fillRect(0,0,1140,218);
 dot(850,85,57,'#ffec93');
 for(let i=0;i<26;i++){
   const x=i*48,h=40+Math.sin(i*42)*26;
   poly([x-77,214,x,68+h,x+71,214],i%2?'#376557':'#497565')
 }
 oval(470,265,940,116,'#7ba748');
 for(const [x,y,k] of [[15,72,1.8],[1110,92,1.9],[95,147,1.2],[1002,155,1.15]]){
   at(x,y,k);sprite({type:'pine',id:1});end()
 }
 at(195,142,1.52);boar({x:0,y:0,angle:.1,hit:0,hp:55,max:55,id:1});end();
 at(914,146,1.4);hero({...s.players[id],look:defaultLook,x:0,y:0,walk:0,angle:2.9,mode:0,dead:0,dash:0,hit:0,swing:0,block:false,float:null});end();
 if($('#campArt')){c=$('#campArt').getContext('2d');at(150,90,2);fire();end()}
 c=prev;
 $('#soloTab').onclick=()=>{lobbyTab='solo';lobbyStatus='';dialog('welcome')};
 $('#roomTab').onclick=()=>{lobbyTab='lan';lobbyStatus='';dialog('welcome')};
 if($('#joinRoom')){
   function enterRoom(code){
     const host=$('#host')?.value.trim()||location.origin;
     const link=roomAddress(host,code);
     if(!link)return lobbyError('Sprawdź adres i kod pokoju.');
     location.href=link+'#look='+Looks.pack(defaultLook)
   }
   $('#newRoom').onclick=()=>enterRoom(Array.from(crypto.getRandomValues(new Uint8Array(10)),b=>b.toString(16).padStart(2,'0')).join(''));
   $('#joinRoom').onclick=()=>enterRoom($('#roomCode').value.trim());return
 }
 $('#difficulty').onchange=()=>$('#difficultyDesc').textContent=({easy:'Wrogowie zadają o 32% mniej obrażeń.',normal:'Standardowe obrażenia wrogów.',hard:'Wrogowie zadają o 38% więcej obrażeń.'})[$('#difficulty').value];
 $('#fresh').onclick=()=>{
   const value=$('#seedBox').value.trim();
   if(value&&(!/^\d{1,10}$/.test(value)||+value>4294967295))return lobbyError('Ziarno to liczba od 0 do 4294967295.');
   const seed=value?+value:Math.floor(Math.random()*4294967296),name=$('#worldName').value.trim()||'Polana '+seed;
   const sim=Forest.createNew(seed,$('#difficulty').value);sim.join('solo',username);sim.s.players.solo.look=Looks.clean(defaultLook);
   startWorld(sim,newId(),name);storeGame('auto')
 };
 $('#importWorld').onclick=()=>$('#saveFile').click();
 $('#saveFile').onchange=e=>importWorld(e.target.files[0]);
 for(const b of document.querySelectorAll('[data-export]'))b.onclick=()=>{
   const entry=allWorlds().find(t=>t.key===b.dataset.export);if(entry)downloadWorld(entry.data)
 };
 for(const b of document.querySelectorAll('[data-remove]'))b.onclick=()=>{
   if(!b.dataset.confirm){b.dataset.confirm='yes';b.textContent='Na pewno?';return}
   for(const slot of ['auto','manual'])localStorage.removeItem(saveKey(slot,b.dataset.remove));
   dialog('welcome')
 }
}
