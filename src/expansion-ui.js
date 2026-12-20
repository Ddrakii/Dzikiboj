'use strict';
let extTab='home',extHeading=0;
function openExpansion(tab){
 const p=s.players[id];
 extTab=tab||(Ruins.below(p)?'mine':Expansion.byPen(s,p)?'farm':'home');
 extHeading=(Math.round(p.angle/(Math.PI/2))+4)%4;
 dialog('expand')
}
function extensionPanel(p){
 const pen=Expansion.byPen(s,p),title={home:'Piętra',mine:'Kopalnia',farm:'Hodowla',forge:'Smok'};
 const labels={
   stair:['Schody','Stań na środku pola. E zmienia piętro.'],
   deck:['Podłoga','Dodaj sąsiednie pole na piętrze.'],
   balcony:['Balkon','Otwarty taras z poręczą.'],
   tower:['Wieża widokowa','Podest 3 × 3 ze schodami. Odsłania większy obszar.'],
   wall:['Ściana piętra','Zamknij sąsiednie pole.'],
   door:['Drzwi piętra','Przejście przez ścianę na piętrze.'],
   unbuild:['Rozbierz schody','Na parterze, po usunięciu sąsiednich pól piętra.'],
   remove:['Rozbierz segment','Usuń sąsiednie pole własnego piętra.'],
   shaft:['Szyb i drabina','Stań na ziemi. Szyb połączy się z tunelami I.'],
   support:['Podpora','Wzmocnij strop w promieniu 4 pól.'],
   rail:['Odcinek toru','Ułóż pod sobą w tunelu I. Połącz odcinki bokami.'],
   tram:['Wagonik','Stań na szynie i zbuduj. E rusza i zatrzymuje.'],
   pen:['Zagroda','Powstanie przed tobą w wybranym kierunku.'],
   hen:['Kura','Jajka co 45 s po karmieniu.'],
   cow:['Krowa','Mleko po 70 s.'],
   sheep:['Owca','Wełna po 60 s.'],
   feed:['Nakarm stado','Jedno ziarno dla całej zagrody.'],
   breed:['Rozmnażaj','Dwie sztuki i wolne miejsce. Młode po 95 s.'],
   collect:['Odbierz produkty','Jedna sztuka produktu od każdego zwierzęcia.'],
   sell:['Sprzedaj wełnę','Oddaj dwie sztuki za 6 złota.'],
   plate:['Smocza zbroja','Wymaga warsztatu i kowadła. Zastępuje pancerz.']
 };
 const groups={home:['stair','deck','balcony','tower','wall','door','remove','unbuild'],mine:['shaft','support','rail','tram'],farm:['pen','hen','sheep','cow','feed','breed','collect','sell'],forge:['plate']};
 const note={
   home:p.deck?'Jesteś na piętrze. Dobuduj podłogę obok pola, na którym stoisz. Zejdź klawiszem E na schodach.':'Ustaw schody na wolnym polu, także wewnątrz domu. Wejdź po nich klawiszem E, aby rozbudować piętro.',
   mine:'Zbuduj szyb na powierzchni. W tunelach postaw podporę i kładź tory pod stopami. Na rozjeździe celuj w kierunku jazdy.',
   farm:!pen?'Zbuduj zagrodę i podejdź do niej. W każdej zmieści się do sześciu zwierząt jednego gatunku.':!pen.n?'Pusta zagroda · wybierz pierwsze zwierzę.':Expansion.animals[pen.kind][0]+' · '+pen.n+' / 6 · '+(!pen.at?'Nakarm stado':pen.at<=s.time?'Odbierz produkty':'Produkcja · '+Math.ceil(pen.at-s.time)+' s')+(pen.birth?' · Młode za '+Math.ceil(pen.birth-s.time)+' s':''),
   forge:p.dragonMail?'Masz smoczą zbroję. W plecaku możesz ją zdjąć i założyć.':'Dotrzyj na szczyt +3 i pokonaj smoka. Przeszukaj gniazdo, aby zdobyć łuski, złoto i smocze jajo.'
 };
 const mine=Ruins.layer(p)===1,land=!p.cave&&!Ruins.below(p)&&!p.riding;
 function card(k){
   const cost=Object.entries(Expansion.prices[k]).filter(([i,n])=>n);
   const disabled=k==='unbuild'&&(!land||p.deck||!s.plus.floors.some(t=>t.stair&&t.owner===p.id&&dist(t,p)<52))||
     (!land||p.deck)&&['stair','tower','shaft','pen'].includes(k)||
     !p.deck&&['deck','wall','door','balcony','remove'].includes(k)||
     !mine&&['rail','support','tram'].includes(k)||!pen&&['feed','breed','collect','cow','hen','sheep'].includes(k)||
     pen&&Object.hasOwn(Expansion.animals,k)&&((pen.kind&&k!==pen.kind)||pen.n+(pen.birth?1:0)>=6)||
     k==='breed'&&(pen.n<2||pen.birth||pen.n>=6)||k==='feed'&&(!pen.n||pen.at)||
     k==='collect'&&(!pen.at||s.time<pen.at)||k==='plate'&&(p.dragonMail||!Forest.atBench(p,s)||!p.inventory[29])||
     cost.some(([i,n])=>p.bag[i]<n);
   return '<button class="extCard" data-ext="'+k+'" '+(disabled?'disabled':'')+'><span><b>'+labels[k][0]+'</b><small>'+labels[k][1]+'</small><span class="extCost">'+cost.map(([i,n])=>'<i class="'+(p.bag[i]<n?'short':'')+'">'+names[i]+' '+p.bag[i]+'/'+n+'</i>').join('')+'</span></span></button>'
 }
 return '<div class="packTop"><h2>Rozbudowa</h2><button id="resume" aria-label="Zamknij">×</button></div><div class="extTabs">'+
 Object.keys(title).map(k=>'<button data-ext-tab="'+k+'" class="'+(k===extTab?'chosen':'')+'">'+title[k]+'</button>').join('')+
 '</div><p class="extNote">'+note[extTab]+'</p>'+
 (['home','farm'].includes(extTab)?'<div class="extTurn"><b>Kierunek</b>'+['→','↓','←','↑'].map((a,i)=>'<button data-ext-dir="'+i+'" class="'+(extHeading===i?'chosen':'')+'">'+a+'</button>').join('')+'</div>':'')+
 (extTab==='forge'&&land&&!p.deck&&s.plus?.nest?'<button id="dragonPin">Wskaż smoczy szczyt · '+meters(p,s.plus.nest)+'</button>':'')+
 (extTab==='home'?'<button data-sg-open="home">Piwnica i magazyn · O</button>':'')+'<div class="extCards">'+groups[extTab].map(card).join('')+'</div>'
}
function expansionSymbol(k){
 if(Object.hasOwn(Expansion.animals,k))return farmCreature(k);
 if(k==='shaft'||k==='stair')return ladderArt({x:0,y:0},k==='stair');
 if(k==='tram')return tramArt();
 if(k==='pen'||k==='breed'){at(0,0,.26);penArt({n:0});end();return}
 if(k==='plate'||k==='sell'||k==='collect'){at(0,0,1.44);expansionStock(k==='plate'?26:k==='sell'?24:22);end();return}
 if(k==='feed'){at(0,0,1.34);foodArt(11);end();return}
 if(k==='remove'||k==='unbuild'){at(0,0,.7);hammer();end();return}
 if(k==='support'||k==='rail'){
   for(let j=-1;j<=1;j++)box(-26,18*j-5,52,10,2,'#b06938',ink,2);
   for(const i of [-1,1])box(i*16-4,-28,8,56,2,k==='rail'?'#9caec2':'#dfaa70',ink,2);return
 }
 if(k==='tower'){at(0,0,.61);tower();end();return}
 at(0,0,.81);floorArt({x:0,y:0,wall:k==='wall',door:k==='door',balcony:k==='balcony'});end()
}
function wireExpansion(){
 for(const b of document.querySelectorAll('[data-ext-open]'))b.onclick=()=>openExpansion(b.dataset.extOpen);
 if(menu!=='expand')return;
 if($('#dragonPin'))$('#dragonPin').onclick=()=>{
   waypoint={...s.plus.nest,name:'Smoczy szczyt · +3'};resume();notify('Zaznaczono smoczy szczyt')
 };
 for(const b of document.querySelectorAll('[data-ext-tab]'))b.onclick=()=>{extTab=b.dataset.extTab;dialog('expand')};
 for(const b of document.querySelectorAll('[data-ext-dir]'))b.onclick=()=>{extHeading=Number(b.dataset.extDir);dialog('expand')};
 for(const b of document.querySelectorAll('[data-ext]')){
   const k=b.dataset.ext;
   b.prepend(offscreen(120,120,()=>{at(60,60,1.65);expansionSymbol(k);end()}));
   b.onclick=()=>{resume();command('ext:'+k+':'+extHeading)}
 }
}
