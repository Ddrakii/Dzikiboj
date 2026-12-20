'use strict';
const skills = require('../skills.js');
const sagaRules = require('../saga.js');
const trail = require('../trail.js');
const house = require('../house.js');
const farm = require('../farm.js');

function createCatalog(station) {
 const dashDelay=p=>(p.crown?1.8:3)*(equipped(p,33)?.75:1)*(skills.has(p,'evade')?.8:1);
 const items=[
  {name:'Siekiera',desc:'Ścinaj, wydobywaj i walcz'},
  {name:'Jagody',cost:[0,0,1],desc:'+35 zdrowia i +35 sytości'},
  {name:'Palisada',cost:[10],r:32,hp:180,desc:'Blokuje drogę wrogom'},
  {name:'Kolce',cost:[8,4],r:29,hp:120,desc:'Ranią napastników'},
  {name:'Ognisko',cost:[15,8],r:30,hp:130,desc:'Leczy w pobliżu'},
  {name:'Wieża',cost:[25,15,0,3],r:32,hp:160,desc:'Strzela do wrogów'},
  {name:'Brama',cost:[15,4],r:32,hp:210,desc:'Przepuszcza graczy, zatrzymuje wrogów'},
  {name:'Młotek',cost:[2],repair:50,desc:'Przytrzymaj atak, żeby naprawiać (R)'},
  {name:'Łuk',desc:'22 obrażenia · 1 drewno za strzał',cost:[15],range:410,damage:22,delay:.39},
  {name:'Kusza',desc:'Ciężki bełt · 65 obrażeń',cost:[25,8,0,3],range:540,damage:65,delay:1.04},
  {name:'Kamienny mur',cost:[0,14],r:32,hp:410,desc:'Wytrzymała osłona obozu'},
  {name:'Pułapka ogniowa',cost:[12,8,0,1],r:27,hp:120,desc:'Podpala wrogów w promieniu 105'},
  {name:'Warsztat',cost:[15,8],r:33,hp:180,desc:'Wytwarzaj odkryte przedmioty (E)'},
  {name:'Tarcza',cost:[15,10,0,2],desc:'Przytrzymaj PPM, aby blokować od przodu'},
  {name:'Żelazny pancerz',cost:[0,0,0,0,4,8],passive:true,desc:'Zmniejsza obrażenia od wrogów o 3'},
  {name:'Kryształowa siekiera',cost:[0,0,0,0,3,4,4],passive:true,desc:'Ulepsza siekierę · +8 obrażeń w walce'},
  {name:'Skrzynia',cost:[15],r:29,hp:240,desc:'Wspólne zapasy'},
  ...farm.structures,...house.parts
 ];
 const wall=mode=>mode===2||mode===6||mode===10;
 const costOf=entries=>Array.from({length:Math.max(...Object.keys(entries).map(Number))+1},(_,i)=>entries[i]||0);
 items.push(
  {name:'Włócznia',cost:costOf({1:4,17:1,18:1}),melee:8,reach:138,delay:.55,desc:'Pchnięcie · +35% na końcu zasięgu'},
  {name:'Skórzane buty',cost:costOf({18:2}),passive:true,desc:'Bieg szybszy o 12%'},
  {name:'Kowadło',cost:costOf({1:12,4:2,5:4}),passive:true,desc:'Wyposażenie warsztatu do kucia mieczy, hełmów i kryształów'},
  {name:'Żelazny miecz',cost:costOf({4:2,5:5,16:1}),forge:true,melee:16,reach:99,delay:.39,desc:'Szerokie cięcie · do 2 wrogów'},
  {name:'Żelazny hełm',cost:costOf({5:4,18:1}),forge:true,passive:true,desc:'O 2 mniej obrażeń przy trafieniu'},
  {name:'Kryształowy kilof',cost:costOf({5:3,6:4,16:1}),forge:true,passive:true,desc:'Wydobywa 3 jednostki złoża na uderzenie. Działa też w tunelach (K)'},
  {name:'Amulet dusz',cost:costOf({6:3,19:1}),passive:true,desc:'Unik odnawia się o 25% szybciej'},
  {name:'Ostrze Widm',cost:costOf({5:4,6:5,19:1}),forge:true,melee:28,reach:120,delay:.41,desc:'Widmowe cięcie · do 3 wrogów'}
 );
 items[36]={name:'Stajnia',cost:costOf({0:30,1:10}),r:49,hp:275,desc:'Przywołaj swojego konia przy stajni'};
 items.push(...sagaRules.legends);
 const tiers=[
  ['Prymitywny',10],['Łowiecki',8,27,28,13],['Żelazny',29,30,31,9,14,11],['Kryształowy',15,32],['Mistyczny',33,34]
 ];
 const projects=tiers.flatMap(row=>row.slice(1)),belt=[0,7,35,8,9,27,30,34,10,11,37,38,39,40];
 // Belt entries point to items, never to a particular stack or a recipe.
 for(let i=0;i<farm.slots;i++)items[100+i]={stock:i};
 function owned(p,k){
  if(!Number.isInteger(k))return false;
  if(k>=100)return k<100+farm.slots&&p.bag[k-100]>0;
  return k===35?!!(p.pick||p.inventory[32]):belt.includes(k)&&available(p,k)
 }
 function cleanBelt(p){
  if(!Array.isArray(p.belt)||p.belt.length!==9)p.belt=Array(9).fill(null);
  for(let i=0;i<9;i++){
    const k=p.belt[i];
    if(k!==null&&(!owned(p,k)||p.belt.indexOf(k)!==i))p.belt[i]=null
  }
  if(p.mode>=100&&!owned(p,p.mode))p.mode=0;
  return p.belt
 }
 const wearable=[31,14,28,13,33];
 const equipped=(p,k)=>!!p.inventory?.[k]&&p.saga?.worn[sagaRules.legacy.indexOf(k)]==null&&(!trail.owns(p,k)||trail.sound(p,k))&&!p.unequipped?.includes(k);
 const needs=(p,k)=>items[k]?.forge&&!p.inventory[29]?'Wykuj najpierw kowadło':'';
 const pickPower=p=>p.inventory[32]&&trail.sound(p,32)?3:p.pick&&trail.sound(p,'pick')?2:1;
 function learnGate(p,k){
  if(items[k]?.forge&&!p.unlocks.includes(29))return 'Najpierw odkryj kowadło';
  if((k===33||k===34)&&!p.unlocks.some(i=>i===15||i===32))return 'Odkryj kryształowe narzędzie';
  return ''
 }
 const canLearn=(p,k)=>!learnGate(p,k);
 const technology=mode=>projects.includes(mode);
 const available=(p,mode)=>mode>=100?owned(p,mode):!technology(mode)&&!(mode>=37&&mode<=40)||p.inventory[mode]>0;
 const atBench=(p,s)=>!!station(p,s,p.angle,'workshop');
 function craftLimit(p,mode){
  if(!technology(mode)||!p.unlocks.includes(mode)||!items[mode].r&&available(p,mode))return 0;
  return items[mode].cost.reduce((max,n,i)=>n?Math.min(max,Math.floor((p.bag[i]||0)/n)):max,items[mode].r?999:1)
 }
 function craftError(p,s,mode,amount=1){
  if(!technology(mode)||!p.unlocks.includes(mode))return 'Najpierw odkryj projekt';
  if(!atBench(p,s))return 'Podejdź do warsztatu';
  if(needs(p,mode))return needs(p,mode);
  if(!items[mode].r&&available(p,mode))return 'Już w wyposażeniu';
  if(!Number.isInteger(amount)||amount<1||amount>999||amount>1&&!items[mode].r)return 'Nieprawidłowa liczba sztuk';
  if(craftLimit(p,mode)<amount)return 'Brak surowców';
  return ''
 }
 const buildingMode=mode=>!!items[mode]?.r;
 const tasks=[
  {name:'Kolacja dla wioski',goal:'Przynieś 2 pieczone ryby',gold:12,stock:10,amount:2},
  {name:'Bezpieczny trakt',goal:'Pokonaj 2 wilki od przyjęcia zlecenia',gold:18,amount:2},
  {name:'Zaginiony medalion',goal:'Odszukaj medalion nad zachodnim jeziorem w grotach II',gold:25,amount:1},
  {name:'Chleb dla osady',goal:'Upiecz i przynieś 3 bochenki',gold:15,stock:13,amount:3}
 ];
 function taskProgress(p,i){
  return tasks[i].stock?p.bag[tasks[i].stock]:i===1?p.hunts:Number(p.medal)
 }
 const gear={
  pick:{name:'Kilof',cost:[8,6],desc:'Podwójne wydobycie kamienia i rud · K drąży tunele'},
  saddle:{name:'Siodło',cost:costOf({0:8,18:2}),desc:'Oswój konia marchewką. Wsiadaj i zsiadaj klawiszem X.'},
  panniers:{name:'Sakwy',cost:costOf({0:6,18:2}),desc:'24 pola na zapasy. Otwórz plecak przy swoim koniu.'},
  rod:{name:'Wędka',cost:[8],desc:'Łowienie nad wodą · E'},
  torch:{name:'Pochodnia',cost:[3,0,0,0,1],desc:'Oświetla drogę po zmroku'}
 };
 // The surveyor's caches use their own random stream so wildlife and loot stay reproducible.
 const caches=[
  {kind:'forest',name:'Leśny schowek',loot:[[3,8],[18,2],[13,1]],length:3},
  {kind:'marsh',name:'Schowek na bagnach',loot:[[3,12],[6,2],[15,1]],length:4},
  {kind:'snow',name:'Schowek w lodzie',loot:[[3,12],[5,4],[20,1]],length:4},
  {kind:'desert',name:'Schowek w piaskach',loot:[[3,18],[21,1],[14,1]],length:5}
 ];

 return {
  dashDelay, items, wall, tiers, projects, belt, owned,
  cleanBelt, wearable, equipped, needs, pickPower, learnGate, canLearn,
  technology, available, atBench, craftLimit, craftError, buildingMode, tasks,
  taskProgress, gear, caches
 };
}

module.exports = createCatalog;
