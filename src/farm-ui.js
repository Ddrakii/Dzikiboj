'use strict';
let gardenSelection=null;
const buildOrder={...House.orders,stable:36,chest:16,bed:Farm.bed,well:Farm.well};
function facingPlot(p){return Forest.station(p,s,u.a,'garden')}
function farmAction(p,b){
 if(b.mode===Farm.well){
   const n=Farm.around(b,s).length;
   if(n)return ['well:'+b.id,'Podlej grządki · '+n];
   if(p.water<Farm.capacity)return ['well:'+b.id,'Napełnij konewkę'];
   return ['garden','Studnia · ogród']
 }
 if(!b.crop)return ['garden','Zasadź roślinę'];
 if(Farm.ready(b,s.time))return ['harvest:'+b.id,'Zbierz · '+Farm.crops[b.crop].name];
 if(!b.wet&&p.water)return ['water:'+b.id,'Podlej · '+Farm.crops[b.crop].name];
 return ['garden',Farm.crops[b.crop].name+' · '+Math.ceil(b.ripeAt-s.time)+' s']
}
function highlightStation(b){
 if(!b)return;
 const ready=Farm.ready(b,s.time);
 at(b.x,b.y);
 if(b.mode!==Farm.bed)dot(0,0,b.r+6,null,b.mode===Farm.well?'#99ecff':'#fff4bf',2.4);
 else{
   box(-35,-35,70,72,10,null,ready?'#ffe87a':'#fff4bf',2.5);
   if(b.crop&&!ready){
     gauge(0,-45,49,Farm.progress(b,s.time),b.wet?'#63ddf2':'#9ade56');
     if(b.wet)waterDrop(-31,-41,.67)
   }
 }
 end()
}
function siteIcon(mode){
 return offscreen(144,144,()=>{
   at(72,73,1.67);
   if(mode===Farm.well)stoneWell(0);
   else if(mode===Farm.bed)fieldBed({crop:11,ripeAt:0},0);
   else if(mode==='can'){at(0,0,1.84);canArt();end()}
   end()
 })
}
function makeSiteButton(p,order){
 const mode=buildOrder[order],it=items[mode];
 const price=it.cost.map((n,i)=>'<span class="'+(p.bag[i]>=n?'have':'lack')+'" data-food-icon="'+i+'">'+p.bag[i]+' / '+n+'</span>').join('');
 const ok=!Ruins.below(p)&&it.cost.every((n,i)=>n<=p.bag[i]);
 return '<button class="siteButton" data-site="'+mode+'" data-order="'+order+'" '+(ok?'':'disabled')+'><span>'+it.name+'<small>'+price+'</small></span></button>'
}
function gardenPlot(p,b){
 const header='<div class="growTitle">'+(b.crop?Farm.crops[b.crop].name:'Pusta grządka')+'</div>';
 if(!b.crop)return header+'<div class="seeds">'+[11,12,2,28].map(key=>{
   const plant=Farm.crops[key];
   return '<button data-food-icon="'+key+'" data-order="plant:'+b.id+':'+key+'" '+(!p.bag[key]?'disabled':'')+'>'+
    plant.name+'<small>Masz '+(p.bag[key]||0)+' · zużyj 1</small><span>'+plant.duration+' s · zbiór × '+Farm.harvestSize(p,key)+'</span></button>'
 }).join('')+'</div><p>Do zasiewu wystarczy jedna sztuka. Ziarno i marchew kupisz w wiosce. Dynie znajdziesz na wyspach na południu.</p>';
 const ripe=Farm.ready(b,s.time),n=Farm.harvestSize(p,b.crop);
 const description=ripe?'Do zbioru · '+n+' szt.':(b.wet?'Podlano':'Sucha ziemia')+' · '+Math.ceil(b.ripeAt-s.time)+' s';
 const action=ripe?'<button class="primary" data-order="harvest:'+b.id+'">Zbierz plony × '+n+'</button>'+actionButton('replant:'+b.id,'Zbierz i zasiej ponownie','Do plecaka × '+(n-1)+' · na zasiew × 1'):
   b.wet?'<p>Roślina rośnie dwa razy szybciej.</p>':p.water?actionButton('water:'+b.id,'Podlej · 1 porcja','Skróć pozostały czas o połowę'):'<p>Uzupełnij wodę w studni lub nad brzegiem. Bez wody plony dojrzeją wolniej.</p>';
  const fertilizer=ripe?'':b.fed?'<p>Użyto kompostu · wzrost +50%</p>':
    '<button data-order="fertilize:'+b.id+'" '+(p.bag[2]<2||!p.bag[11]?'disabled':'')+'>Nawieź · wzrost +50%<small>2 jagody i 1 ziarno</small></button>';
  return '<div class="growing" data-food-icon="'+b.crop+'"><div>'+header+'<span>'+description+'</span>'+
   '<div class="growth"><div style="width:'+Math.floor(Farm.progress(b,s.time)*100)+'%"></div></div></div></div>'+action+fertilizer
}
function gardenPanel(p){
 const local=Farm.nearby(p,s),garden=Farm.summary(p,s);
 const plots=local.filter(b=>b.mode===Farm.bed);
 const well=local.find(b=>b.mode===Farm.well),shore=!Ruins.below(p)&&Forest.fishingSpot(p);
 const chosen=plots.find(b=>b.id===gardenSelection)||plots[0];
 gardenSelection=chosen?.id;
 const n=well?Farm.around(well,s).length:0;
 const water=well?'well:'+well.id:shore?'refill':'';
 const waterText=n?'Podlej okolicę · '+n:p.water===Farm.capacity?'Pełna konewka':water?'Napełnij':'Podejdź do wody';
 let html='<div class="packTop"><h2>Ogród</h2><button class="closeSub" aria-label="Zamknij ogród">×</button></div>';
 html+='<div class="tank" data-site="can"><div>Konewka <b>'+(p.water||0)+' / '+Farm.capacity+'</b><small>'+
   (well?'Przy studni':shore?'Przy brzegu':'Studnia, rzeka lub jezioro')+'</small></div>'+
   '<button data-order="'+water+'" '+(!water||!n&&p.water===Farm.capacity?'disabled':'')+'>'+waterText+'</button></div>';
 if(well)html+=well.pump?'<p>Pompa działa · wszystkie zasiewy w zasięgu studni są od razu podlewane.</p>':
   '<button data-order="pump:'+well.id+'" '+(p.bag[0]<16||p.bag[5]<3?'disabled':'')+'>Zamontuj pompę · 16 drewna i 3 żelaza<small>Automatyczne podlewanie po każdym zasiewie</small></button>';
 if(chosen){
   html+='<div class="growCard">';
   if(plots.length>1)html+='<div class="plotTabs">'+plots.map((b,i)=>'<button data-plot="'+b.id+'" class="'+(b===chosen?'active':'')+'" '+
     (b.crop?'data-food-icon="'+b.crop+'"':'data-site="17"')+'>#'+(i+1)+(Farm.ready(b,s.time)?' ✓':'')+'</button>').join('')+'</div>';
   html+=gardenPlot(p,chosen)+'</div>'
 }else html+='<p>'+(Ruins.below(p)?'Grządki i studnie możesz stawiać na powierzchni.':garden.plots?'Podejdź do grządki, żeby sprawdzić zasiew lub zebrać plony.':'Postaw grządkę i podejdź do niej, żeby zasiać zboże, marchew lub jagody.')+'</p>';
 if(garden.target&&!Farm.inReach(p,garden.target)){
   const info=garden.ripe?'Do zebrania · '+garden.ripe:garden.growing?'Następny zbiór za '+garden.next+' s':'Ogród';
   html+=Ruins.below(p)?'<p>'+info+' · na powierzchni</p>':'<button id="gardenRoute">'+info+'<small>Wskaż drogę · '+meters(p,garden.target)+'</small></button>'
 }
 html+='<div class="growTitle">Budowa</div><div class="buildSites">'+makeSiteButton(p,'bed')+makeSiteButton(p,'well')+'</div>';
 html+='<p>Studnia podlewa rośliny w błękitnym okręgu. Gotowe plony nie więdną.</p>';
 if(garden.growing&&!online)html+='<p class="growthPaused">Wróć do gry, żeby rośliny dalej rosły.</p>';
 return html+'<div class="planFooter"><button data-open="pack">Plecak · I</button><button data-open="kitchen">Kuchnia</button></div>'
}
function mealStats(i){
 return '+'+Farm.foods[i].hunger+' sytości · +'+Farm.foods[i].health+' HP'
}
function kitchenPanel(p){
 const warm=Forest.warmAt(p,s);
 let html='<div class="packTop"><h2>Kuchnia</h2><button class="closeSub" aria-label="Zamknij kuchnię">×</button></div>'+
   '<p>'+(warm?'Ognisko w zasięgu. Wybierz posiłek.':'Podejdź do ogniska, żeby gotować.')+'</p>';
 for(const i of [29,13,14,15,9,10]){
   const n=Math.min(999,i<11?p.bag[i-2]||0:Farm.servings(p,i));
   const cost=i<11?{[i-2]:1}:Farm.foods[i].cost;
   const price=Object.entries(cost).map(([key,v])=>'<span class="'+(p.bag[key]>=v?'have':'lack')+'" data-food-icon="'+key+'">'+names[key]+' '+(p.bag[key]||0)+' / '+v+'</span>').join('');
   html+='<div class="dish" data-food-icon="'+i+'"><div class="dishInfo">'+names[i]+'<small>'+mealStats(i)+'</small><div>'+price+'</div></div>'+
     '<div class="dishActions"><button '+(warm&&n?'':'disabled')+' data-order="'+(i<11?'cook'+(i-2):'meal:'+i+':1')+'">Zrób 1</button>'+
     (n>1&&i>=11?'<button '+(warm?'':'disabled')+' data-order="meal:'+i+':'+n+'">Zrób '+n+'</button>':'')+'</div></div>'
 }
 if(warm&&p.bag[7]+p.bag[8]>1)html+=actionButton('cookAll','Upiecz całe mięso i ryby · '+(p.bag[7]+p.bag[8])+' szt.');
 return html+'<div class="planFooter"><button data-open="pack">Plecak · I</button><button data-open="garden">Ogród · G</button></div>'
}
function foodPanel(p,warm){
 const choices=[2,12,9,10,13,14,15,28,29].filter(i=>p.bag[i]);
 if(!choices.length&&!p.bag[7]&&!p.bag[8])return '';
 let html='<div class="foodOptions">';
 if(choices.length){
   html+='<div class="eatTitle">Zjedz <span>Sytość '+p.satiety+'% · '+Math.ceil(p.hp)+' HP</span></div>';
   for(const i of choices){
     const label='Przypisz do Q · '+names[i];
     html+='<div class="portion"><button data-order="eat'+i+'" data-food-icon="'+i+'" '+(p.hp>=100&&p.satiety>=100?'disabled':'')+'><span>'+names[i]+' × '+p.bag[i]+'<small>'+mealStats(i)+'</small></span></button>'+
       '<button class="quickFood" data-order="quick:'+i+'" title="'+label+'" aria-label="'+label+'" aria-pressed="'+(Farm.snack(p)===i)+'">Q</button></div>'
   }
   html+='<div class="quickHint">Przycisk Q przy potrawie przypisuje ją do klawisza Q.</div>'
 }
 if(warm&&(p.bag[7]||p.bag[8])){
   html+='<div class="eatTitle">Przy ognisku</div>';
   for(const i of [7,8])if(p.bag[i])html+=actionButton('cook'+i,i===7?'Upiecz mięso':'Upiecz rybę');
   if(p.bag[7]+p.bag[8]>1)html+=actionButton('cookAll','Upiecz całe mięso i ryby · '+(p.bag[7]+p.bag[8])+' szt.')
 }
 return html+'</div>'
}
function marketSeeds(p){
 return '<h3>Na grządkę</h3><div class="buildSites">'+[11,12].map(i=>{
   const price=Farm.prices[i];
   return '<button class="siteButton" data-food-icon="'+i+'" data-order="seed:'+i+'" '+(p.bag[3]<price?'disabled':'')+'><span>'+names[i]+'<small>'+price+' złota</small></span></button>'
 }).join('')+'</div>'
}
function wireFarm(){
 if($('#gardenRoute'))$('#gardenRoute').onclick=()=>{
   const p=s.players[id],garden=Farm.summary(p,s);
   if(garden.target&&!Ruins.below(p))pinTarget(garden.target,'Ogród')
 };
 if($('.closeSub'))$('.closeSub').onclick=resume;
 for(const el of document.querySelectorAll('[data-site]'))el.prepend(siteIcon(el.dataset.site==='can'?'can':Number(el.dataset.site)));
 for(const el of document.querySelectorAll('[data-food-icon]'))el.prepend(stockIcon(+el.dataset.foodIcon));
 for(const el of document.querySelectorAll('[data-plot]'))el.onclick=()=>{
   gardenSelection=Number(el.dataset.plot);dialog('garden')
 };
 for(const el of document.querySelectorAll('[data-open]'))el.onclick=()=>dialog(el.dataset.open)
}
