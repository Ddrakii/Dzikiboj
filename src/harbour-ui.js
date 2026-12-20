'use strict';
const harbourUI=(()=>{
 const action=(cmd,name,hint='',disabled=false)=>'<button data-nav="'+cmd+'" '+(disabled?'disabled':'')+'>'+name+(hint?'<small>'+hint+'</small>':'')+'</button>';
 function focus(p){
   const sea=Forest.sea;if(!sea?.coastal(p))return;
   const tasks=sea.nav.options(sea,p,s);
   const main=sea.prompt(p);
   if(p.roomSea||p.aboard||p.deckRaid||p.catchAt)return tasks[0];
   if(main?.[0]==='sea:chest')return main;
   const important=tasks.find(([cmd,,t])=>!['nav:crew','nav:fish'].includes(cmd)&&!(main&&['coconut','banana','palm'].includes(t?.kind)));
   if(important)return important[2]?.kind==='temple'?['shipyard','Ułóż runy w świątyni']:important;
   if(!p.sailing&&Forest.station(p,s,p.angle))return;
   return main||tasks[0]
 }
 function panel(p){
   const sea=Forest.sea,{nav}=sea,z=p.logbook;
   const main=sea.prompt(p),dock=['sea:launch','shipyard'].includes(main?.[0]);
   const available=nav.options(sea,p,s),temple=available.find(o=>o[2]?.kind==='temple')?.[2];
   const header='<div class="packTop"><h2>Wyprawa morska</h2><button class="closeSub" aria-label="Zamknij">×</button></div>';
   let html=header+'<div class="oceanStock"><b>'+(p.boat?sea.ship(p).name+' · '+p.hull+'/'+sea.maxHull(p):'Stocznia')+'</b><span>'+p.bag[0]+' drewna · '+p.bag[5]+' żelaza</span></div>';
   if(temple){
     const n=z?.temple===temple.id?z.progress:0;
     html+='<div class="tablet"><b>Tablica przodków · '+n+' / 3</b><p>Odczytaj od prawej do lewej. Błąd uruchamia pułapkę.</p>'+
       nav.sequence(temple).reverse().map(i=>nav.runes[i]).join(' · ')+'<div class="navChoices">'+nav.runes.map((r,i)=>action('nav:rune'+i,['☀','≈','☾'][i]+' '+r)).join('')+'</div></div>'
   }
   html+='<div class="navChoices">'+available.filter(o=>o[2]?.kind!=='temple').map(o=>action(o[0],o[1])).join('');
   if(main&&main[0]!=='shipyard')html+=action(main[0],main[0]==='sea:launch'?'Wypłyń':main[1]);
   if(sea.away(p)&&!p.roomSea)html+=action('map','Mapa · Tab');
   if(!p.sailing&&!p.aboard&&!p.roomSea){
     if(p.boat&&p.hull<sea.maxHull(p))html+=action('sea:repair','Napraw kadłub','4 drewna · +40',p.bag[0]<4);
     if(sea.away(p))html+=action('nav:pier','Zbuduj pomost','Przy brzegu · 18 drewna',p.bag[0]<18)
   }
   html+='</div>';
   if(dock){
     html+='<div class="shipCards">';
     for(const [i,t] of sea.vessels.entries()){
       if(p.boat&&i<=(p.vessel??1))continue;
       const cost=t.wood+' drewna'+(t.iron?' · '+t.iron+' żelaza':'');
       const locked=p.bag[0]<t.wood||p.bag[5]<t.iron||i===5&&!z?.gems[2];
       html+='<button '+(i===1?'id="launchBoat" ':'')+'data-nav="nav:ship'+i+'" '+(locked?'disabled':'')+'><canvas width="248" height="124" data-hull="'+i+'"></canvas><b>'+t.name+' · '+t.hp+' HP</b><small>'+t.desc+'</small><strong>'+cost+'</strong></button>'
     }
     html+='</div><p>'+(p.boat?'Budowa zastępuje obecną jednostkę i od razu wypływasz.':'Wybierz jednostkę, żeby ją zbudować i wypłynąć.')+'</p>'
   }
   if(!p.sailing&&!p.aboard&&!p.roomSea){
     html+='<h3>Osprzęt</h3><div class="navChoices">';
     for(const [k,[wood,iron,name,desc]] of Object.entries(nav.gear)){
       html+=action('nav:'+k,(z?.[k]?'✓ ':'')+name,desc+(z?.[k]?'':' · '+(wood?wood+' drewna, ':'')+iron+' żelaza'),z?.[k]||wood>p.bag[0]||iron>p.bag[5]||k==='plating'&&!p.boat||k==='blade'&&!(z?.gems[1]>=3)||k==='bell'&&!(z?.gems[0]>=2))
     }
     html+='</div>'
   }
   html+='<h3>Dziennik kapitana</h3><div class="navLog">'+sea.gems.map((g,i)=>'<span>'+g+' <b>'+(z?.gems[i]||0)+'</b></span>').join('')+
     sea.fish.map((g,i)=>'<span>'+g+' <b>'+(z?.fish[i]||0)+'</b></span>').join('')+'</div>';
   html+='<p>Celuj myszą i strzelaj LPM. Shift daje zryw. E służy do interakcji. F otwiera tę listę. Szukaj butelek na plaży i wraków na morzu. Ładownia jest pod I.</p>';
   if(!p.roomSea&&!p.aboard){
     html+='<div class="navChoices">'+action('hunt',s.fleet?.boss?.hp===0?'Kraken pokonany':'Trop Krakena','Kurs na legowisko',s.fleet?.boss?.hp===0);
     if(p.moor)html+=action('moor','Wskaż pomost');
     if(sea.nearest(p)?.t.lot)html+=action('lot','Polana pod dom','Wskaż na mapie');
     for(const i of z?.maps||[])if(!z.found.includes(i))html+=action('treasure'+i,'Mapa skarbu '+(i+1),'Wyznacz kurs');
     html+='</div>'
   }
   return html
 }
 function wire(p){
   const sea=Forest.sea;
   for(const el of document.querySelectorAll('[data-hull]')){
     const old=c;c=el.getContext('2d');c.lineJoin=c.lineCap='round';
     at(122,63,.8);drawBoat({x:0,y:0,course:0,vessel:+el.dataset.hull});end();c=old
   }
   for(const el of document.querySelectorAll('[data-nav]'))el.onclick=()=>{
     const k=el.dataset.nav;
     if(k==='map')return dialog('ocean');
     if(k==='journal')return dialog('shipyard');
     if(k==='hunt'||k==='moor'||k==='lot'||k.startsWith('treasure')){
       const t=k==='lot'?sea.nearest(p)?.t.lot:k==='hunt'?sea.kraken:k==='moor'?p.moor:sea.buried[+k.slice(8)];
       if(!t)return;
       waypoint={x:t.x,y:t.y,name:k==='lot'?'Polana':k==='hunt'?'Kraken':k==='moor'?'Pomost':'Zakopany skarb'};
       resume();notify('Kurs · '+waypoint.name);return
     }
     const stay=!online&&(/nav:rune/.test(k)||sea.nav.gear[k]||k==='sea:repair');
     if(!stay)resume();
     command(k);
     if(stay)dialog('shipyard')
   }
 }
 function mist(p){
   const fog=p.logbook?.fog;
   for(let j=0;j<10;j++){
     let start=-1;
     for(let i=0;i<=30;i++){
       if(i<30&&!fog?.[j*32+i]){if(start<0)start=i}
       else if(start!==-1){
         box(-6000+start*400,5500+j*400,(i-start)*400+2,402,0,'#0c2337b5');start=-1
       }
     }
   }
 }
 function marks(p,scale){
   const sea=Forest.sea,z=p.logbook;
   const seen=t=>z?.fog[Math.floor((t.y-5500)/400)*32+Math.floor((t.x+6000)/400)];
   for(const t of [...sea.dives,...sea.wrecks])if(seen(t)){
     if(t.angle!=null&&z?.loot.includes('w'+t.id))continue;
     label(t.angle==null?'◇':'⚓',t.x,t.y,14/scale,t.angle==null?'#72eee6':'#ffce87','center',2/scale)
   }
   for(const t of s.fleet?.corsairs||[])if(t.hp&&dist(t,p)<1150)label('☠',t.x,t.y,18/scale,'#ffb592','center',2/scale);
   const boss=sea.kraken;
   if(boss&&seen(boss)&&s.fleet?.boss?.hp!==0)label('Kraken',boss.x,boss.y,12/scale,'#ff9bb4','center',2/scale);
   for(const t of s.fleet?.piers||[])if(sea.known(p,sea.islands[t.isle]))dot(t.x,t.y,55,'#c7ffbf',ink,12);
   for(const i of z?.maps||[])if(!z.found.includes(i)){
     const t=sea.buried[i];label('×',t.x,t.y,24/scale,'#ffb65c','center',3/scale)
   }
 }
 return {focus,panel,wire,mist,marks}
})();
