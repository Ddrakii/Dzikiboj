'use strict';
let sagaTab='village',sagaNPC=-1,sagaStamp='';
const sagaSections={village:'Osada',hunt:'Bestie',armor:'Pancerz',brew:'Alchemia',field:'Wyprawy',home:'Baza'};
function sagaOpen(tab='village',npc=-1){
 if(!s.saga)return;
 sagaTab=s.players[id].cellar?'storage':tab;sagaNPC=npc;dialog('saga')
}
function sagaSignature(p){
 const z=s.saga;
 return JSON.stringify([p.bag,p.inventory,p.saga,p.cellar,z.stage,z.paid,z.bosses.map(t=>t.dead),p.cellar&&z.cellars[p.cellar-1].stock])
}
function sagaPanel(p){
 const z=s.saga,a=p.saga,local=Saga.occupant(p,Forest.town,z),tab=sagaTab;
 sagaStamp=sagaSignature(p);
 const available=Saga.prompt(p,s,Ruins,Forest.town,House)?.[0];
 const btn=(k,title,disabled=false,attr='do')=>'<button data-sg-'+attr+'="'+k+'" '+(disabled?'disabled':'')+'>'+title+'</button>';
 const open=(k,title)=>btn(k,title,false,'tab');
 const trip=(key,title='Pokaż trasę')=>btn(key,title,false,'route');
 const icon=k=>'<i data-sg-icon="'+k+'"></i>';
 const cost=c=>'<div class="sgCost">'+Object.entries(c).map(([k,n])=>'<span class="'+(Saga.count(p,k)<n?'low':'')+'">'+(Saga.goods[k]||names[k])+' '+Saga.count(p,k)+' / '+n+'</span>').join('')+'</div>';
 const card=(k,title,body,buttons='')=>'<article><div class="sgHead">'+icon(k)+'<div><b>'+title+'</b>'+body+'</div></div>'+(buttons?'<footer>'+buttons+'</footer>':'')+'</article>';
 const note=t=>'<div class="sgNote">'+t+'</div>';
 const grid=t=>'<div class="sgGrid">'+t+'</div>';
 const building=(k,detail)=>card(k,Saga.build[k][0],'<p>'+detail+'</p>'+cost(Saga.build[k][1]),btn('build:'+k,k==='plant'?'Posadź przed sobą':'Zbuduj',!Saga.afford(p,Saga.build[k][1])));
 const quests=i=>{
   const who=Saga.people[i],q=a.quests[i],here=local===i,anchor=z.bosses.find(t=>t.kind===i),won=anchor?.dead;
   const title=q===4?'Zadania ukończone':who[q>=2?5:2];
   const directions=['północno-zachodnia chata','północno-wschodnia chata','zachodnia chata','wschodnia chata'][who[1]];
   const copy=q===4?'Dziękuję za pomoc. Wioska będzie pamiętać twój wyczyn.':q===3&&won?'Bestia pokonana! Odbierz nagrodę.':who[q>=2?6:3];
   const detail='<p>'+title+' · '+(here?'rozmowa':directions)+'</p><p>'+copy+'</p>'+(q<2?cost(who[4]):'')+
     (q===4?'':'<small>'+(q<2?'12 złota i 2 sadzonki':'28 złota i zwój')+'</small>');
   const talk=here&&q<4?btn('quest:'+i,['Przyjmij','Oddaj zapasy','Przyjmij polowanie','Odbierz nagrodę'][q],q===1&&!Saga.afford(p,who[4])||q===3&&!won):'';
   return card('npc'+i,who[0],detail,talk+(!here?trip('n'+i,'Do chaty'):'')+(q===3&&!won?trip('b'+i,'Do bestii'):''))
 };
 function shop(i){
   const store=i===2?0:i===1?1:-1;
   if(store<0)return '';
   if(z.stage<=store)return note('Pomóż rozbudować wioskę, żeby otworzyć sklep. Potrzebny budynek · '+Saga.stages[store][0])+open('village','Rozwój osady');
   return '<h3>'+Saga.stages[store][0]+' · masz '+p.bag[3]+' złota</h3>'+grid(Saga.shops[store].map(([label,price],j)=>
     card('shop'+store,label,'',btn('buy:'+i+':'+j,'Kup za '+price+' złota',p.bag[3]<price))).join(''))+
     (i===2?open('hunt','Wykuj legendarną broń')+open('armor','Wykonaj pancerz'):'')
 }
 let body='';
 if(tab==='npc'){
   body=quests(sagaNPC)+shop(sagaNPC)+(sagaNPC===3?open('village','Rozwój osady'):'')
 }else if(tab==='village'){
   const next=Saga.stages[z.stage],near=Forest.town.inside(p)&&Forest.town.distance(p)<0;
   body=note('Poziom '+(z.stage+1)+' / 4 · '+['Osada','Osada kowali','Osada rzemieślników','Warownia'][z.stage]+
     (next?' · Wszyscy gracze mogą przekazywać zapasy w obrębie palisady.':' · Wszystkie budynki gotowe.'));
   if(next){
     const left=Object.fromEntries(Object.entries(next[2]).map(([k,n])=>[k,n-(z.paid[k]||0)]).filter(([,n])=>n));
     body+=card('village','Rozbudowa · '+next[0],'<p>'+next[1]+'</p><small>Masz / brakuje do budowy</small>'+cost(left),
       near?btn('donate:'+z.stage,'Przekaż dostępne materiały',!Object.keys(left).some(k=>p.bag[k])):trip('v','Do wioski'))
   }
   body+='<h3>Mieszkańcy · wejdź do chaty i naciśnij E</h3>'+grid(Saga.people.map((_,i)=>quests(i)).join(''))+(local>=0?btn(local,'Rozmowa i usługi',false,'talk'):'')
 }else if(tab==='hunt'){
   const smith=local===2&&z.stage>=1;
   body=note('Pokonaj bestię, a potem odwiedź kowala w rozbudowanej wiosce. Każda broń wymaga trofeum, 4 żelaza i 2 węgla. Przypisz ją do paska w plecaku (I).');
   body+=grid(Saga.bosses.map(([title,kind,color,tip,core],i)=>{
     const boss=z.bosses.find(t=>t.kind===i),it=Saga.legends[i],owned=p.inventory[i+37];
     return card('boss'+i,title,'<small>'+Forest.landscape.biomes.names[kind]+' · '+(boss?.dead?'Pokonany':boss?meters(p,boss):'Brak legowiska')+'</small><p>'+tip+'</p>'+
       '<div class="sgHead">'+icon('weapon'+i)+'<div><b>'+it.name+'</b><p>'+it.desc+'</p></div></div><small>'+(owned?'Broń w plecaku':core+(a.cores[i]?' ✓':''))+'</small>',
       (boss&&!boss.dead?trip('b'+i,'Poluj'):'')+(owned?btn(i+37,'Do ręki',false,'use'):smith?btn('forge:'+i,'Wykuj',!a.cores[i]||p.bag[5]<4||p.bag[4]<2):trip('n2','Kowal')))
   }).join(''))
 }else if(tab==='armor'){
   const forge=Forest.atBench(p,s)||local===2&&z.stage>=1;
   body=note('Wykuj części przy warsztacie lub w kuźni. Założenie części zastępuje poprzednią w tym samym miejscu.')+
     '<div class="sgArmor">'+Saga.slots.map((title,j)=>{
       const i=a.worn[j],old=Saga.legacy[j];
       return '<div>'+icon('armor'+j)+'<b>'+title+'</b><small>'+(i!=null?Saga.sets[i][0]:old&&Forest.equipped(p,old)?items[old].name:'Wolne')+'</small></div>'
     }).join('')+'</div>';
   body+=grid(Saga.sets.map(([name,color,bonus],i)=>{
     const n=a.worn.filter(v=>v===i).length;
     return '<article><b style="color:'+color+'">'+name+' · '+n+' / 5</b><p>Pełny zestaw · '+bonus+'</p>'+
     Saga.slots.map((title,j)=>{
       const owned=a.owned[i]&(1<<j),on=a.worn[j]===i,costs=Saga.armorCost(i,j);
       return '<div class="sgPiece"><div>'+title+' · +'+(i+1+(j===1?1:0))+(owned?'':cost(costs))+'</div>'+btn((owned?'equip':'armor')+':'+i+':'+j,on?'Zdejmij':owned?'Załóż':'Wykonaj',!owned&&(!forge||!Saga.afford(p,costs)))+'</div>'
     }).join('')+'</article>'
   }).join(''))
 }else if(tab==='brew'){
   const here=available==='brew';
   body=note('Zioła '+a.herb+' · Trujące jagody '+a.toxin+' · Grzyby '+p.bag[25]+(here?' · Stół w zasięgu':' · Warzenie wymaga stołu. Mikstury możesz pić w drodze.'));
   body+=grid((here?'':building('table','Ustaw przed sobą i podejdź, aby warzyć mikstury.'))+Saga.potions.map(([name,c,time,desc],i)=>
     card('potion'+i,name+' × '+a.potions[i],'<p>'+desc+(time?' '+time+' s':'')+'</p>'+cost(c),
       btn('brew:'+i,'Uwarz',!here||!Saga.afford(p,c))+btn('drink:'+i,'Wypij',!a.potions[i]||!i&&p.hp>=100&&!(p.poison>s.time)))).join(''))
 }else if(tab==='field'){
   body=note('Zbieraj rośliny klawiszem E. Zioła i grzyby odnawiają się po 150 s. Wilcza jagoda zatruwa przy zbieraniu. Sadzonki wypadają ze ściętych drzew.')+
     grid(building('plant','Po 105 s dąb da drewno i dwie nowe sadzonki.')+Saga.plants.slice(0,3).map((name,i)=>card('plant'+i,name,
      '<p>'+['Zioła do mikstur','Jedzenie i składnik eliksirów','Chroni przed nią mikstura odporności'][i]+'</p>',trip('p'+i))).join(''))+
     '<h3>Ruiny · '+z.ruins.filter(t=>t.open).length+' / '+z.ruins.length+'</h3>'+
     grid(Saga.ruins.map((name,i)=>{
       const left=z.ruins.filter(t=>t.kind===i&&!t.open).length;
       return card('ruin'+i,name,'<p>Pozostało · '+left+'</p>',left?trip('r'+i,'Najbliższy skarb'):'')
     }).join(''))
 }else if(tab==='home'){
   body=note('Krwawy księżyc powraca co trzecią noc. Dwie fale atakują domy i graczy. Przygotuj bramy, kolce i wieże. Tej nocy nie można spać.')+
     grid(building('cellar','Klapa pod stopami. Wejdź klawiszem E. Wewnątrz odejdź od drabiny, aby otworzyć magazyn.')+
     card('tower','Piętro i balkon','<p>Postaw schody lub gotową wieżę. Wejdź po schodach (E), rozbuduj piętro i dodaj balkon.</p>',btn('home','Buduj piętro · L',false,'expand')))
 }else if(tab==='storage'){
   const b=z.cellars[p.cellar-1];
   body=note('Wspólny magazyn · przenosisz do 10 sztuk naraz. Aby wyjść, podejdź do drabiny na dole i naciśnij E.')+
     grid(b.stock.map((n,i)=>n||p.bag[i]?card('stock'+i,names[i],'<p>Plecak '+p.bag[i]+' · Magazyn '+n+'</p>',btn('store:'+i,'Odłóż',!p.bag[i])+btn('take:'+i,'Zabierz',!n)):'').join('')||'<p>Magazyn i plecak są puste.</p>')
 }
 return '<div class="packTop"><h2>'+(p.cellar?'Piwnica':'Dziennik wypraw')+'</h2><button id="resume" aria-label="Zamknij">×</button></div><div class="sgBody">'+(p.cellar?'':'<nav>'+Object.entries(sagaSections).map(([k,title])=>'<button data-sg-tab="'+k+'" class="'+(k===tab||tab==='npc'&&k==='village'?'chosen':'')+'">'+title+'</button>').join('')+'</nav>')+body+'</div>'
}
function sagaTarget(p,key){
 const z=s.saga,i=Number(key.slice(1)),nearest=(list,filter)=>Saga.closest(list,p,Infinity,filter);
 if(key==='v')return [Forest.village,'Wioska'];
 if(key[0]==='n')return [Forest.huts[Saga.people[i][1]].door,Saga.people[i][0]];
 if(key[0]==='b')return [z.bosses.find(t=>t.kind===i&&!t.dead),Saga.bosses[i][0]];
 if(key[0]==='r')return [nearest(z.ruins,t=>t.kind===i&&!t.open),Saga.ruins[i]];
 if(key[0]==='p')return [nearest(z.plants,t=>t.kind===i&&t.at<=s.time),Saga.plants[i]];
 return []
}
function wireSaga(p){
 for(const el of document.querySelectorAll('[data-sg-open]'))el.onclick=()=>sagaOpen(el.dataset.sgOpen);
 if(menu!=='saga')return;
 for(const el of document.querySelectorAll('[data-sg-icon]')){
   const k=el.dataset.sgIcon;
   el.append(k.startsWith('stock')?stockIcon(+k.slice(5)):offscreen(120,120,()=>{at(60,60,1.42);sagaIcon(k);end()}))
 }
 for(const el of document.querySelectorAll('.sgBody button'))el.onclick=()=>{
   const d=el.dataset;
   if(d.sgTab)return sagaOpen(d.sgTab);
   if(d.sgTalk)return sagaOpen('npc',+d.sgTalk);
   if(d.sgExpand)return openExpansion(d.sgExpand);
   if(d.sgUse){resume();select(+d.sgUse);return}
   if(d.sgRoute){
     const [t,name]=sagaTarget(p,d.sgRoute);
     if(!t){notify('Brak dostępnego celu');return}
     startTrip('pin',{x:t.x,y:t.y},name);return
   }
   if(!d.sgDo)return;
   const cmd=d.sgDo,top=$('#menu').scrollTop;
   if(cmd.startsWith('build:')||cmd.startsWith('drink:'))resume();
   command('saga:'+cmd);
   if(menu==='saga'&&!online){dialog('saga');$('#menu').scrollTop=top}
 }
}
function sagaGoal(p){
 if(!s.saga)return '';
 if(p.cellar)return 'Drabina na dole · wyjście (E). Odejdź od niej, by użyć magazynu.';
 const timers=Saga.potions.map(([name],i)=>Saga.active(p,i,s.time)?name+' '+Math.ceil(p.saga.until[i]-s.time)+' s':'').filter(Boolean);
 if(p.poison>s.time)timers.push('Zatrucie');
 if(p.chilled>s.time)timers.push('Mróz');
 if(Saga.moon(s.time))timers.unshift('Krwawy księżyc · '+s.mobs.filter(m=>m.blood).length+' wrogów');
 else if(Saga.warning(s.time))timers.unshift('Krwawy księżyc za '+Math.ceil(190-s.time%300)+' s');
 return timers.length?'<div class="sgAlert">'+timers.join(' · ')+'</div>':''
}
