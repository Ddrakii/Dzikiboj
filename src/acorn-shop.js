'use strict';
// A parody confined to the open dialog. No player, save, server or payment data.
const acornShop=(()=>{
 const icon=(art,cls='')=>'<svg class="'+cls+'" viewBox="0 0 80 80" aria-hidden="true" fill="none" stroke="#26202a" stroke-width="3.3" stroke-linejoin="round" stroke-linecap="round">'+art+'</svg>';
 const sparkle='<path fill="#fff5a6" stroke="none" d="M66 2l3 9 8 3-8 3-3 9-3-9-8-3 8-3zM10 44l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>';
 const nut=`<g transform="rotate(22 40 40)">
  <path fill="#ffb528" d="M16 33Q17 61 34 68l6 7 6-7q17-7 18-35z"/>
  <path fill="#ffe36b" stroke="none" d="M20 40h33Q52 60 36 65 21 59 20 40"/>
  <path fill="none" stroke="#fff9c1" stroke-width="5" d="M29 45l3 8"/>
  <path fill="#bd6634" d="M36 22Q32 5 45 4l4 6q-8 0-5 12z"/>
  <path fill="#984325" d="M12 37C8 8 72 8 68 37q-28 9-56 0z"/>
  <path stroke="none" fill="#e38736" d="M16 33Q21 17 45 19q17 2 20 12z"/>
  <path stroke="#71351e" fill="none" d="M24 28l5 4 5-4m3-5 5 4 4-4m2 6 5 4 5-4"/>
 </g>`;
 const gold=icon(nut+sparkle,'goldNut');
 const shopIcon=icon(`<path fill="#e9b465" d="M13 32h54v38H13z"/><path fill="#533c32" d="M24 42h32v28H24z"/>
 <path fill="#ffdf90" d="M7 28l9-18h48l9 18v6q-8 10-17 0-8 10-16 0-8 10-16 0-9 10-17 0z"/>
 <path fill="#f35a42" d="M7 28l9-18h12l-4 18v6q-9 10-17 0zM40 10h12l4 18v6q-8 10-16 0V10z"/>
 <g transform="translate(21 33) scale(.5)">${nut}</g>`,'storeFront');
 const packs=[
   [100,'Garść',nut,'Zapłacono jednym skinieniem głowy.'],
   [550,'Worek',`<path fill="#b46a35" d="M26 27 17 9l22 4 23-5-9 19C90 76 51 74 40 74S-10 76 26 27Z"/><path fill="#e9a953" stroke="none" d="M30 28C-4 72 34 74 52 66Q66 55 48 28Z"/><path fill="none" stroke="#613321" stroke-width="7" d="M24 25h30"/><g transform="translate(18 27) scale(.55)">${nut}</g>`,'Pobrano dwie obietnice poprawy.'],
   [3000,'Skarbiec',`<rect x="9" y="12" width="62" height="43" rx="8" fill="#86452c"/><rect x="15" y="19" width="50" height="29" rx="4" fill="#3b2630"/>${[0,1,2].map(i=>'<g transform="translate('+(i*18+2)+' '+(i===1?10:21)+') scale(.53)">'+nut+'</g>').join('')}<path fill="#aa5833" d="M7 42h66v29H7z"/><path fill="#ffd753" d="M6 41h68v8H6zM12 49h8v22h-8zM60 49h8v22h-8zM32 46h16v16H32z"/><circle cx="40" cy="54" r="3" fill="#2a2030"/>`,'Dzik wziął kredyt. Ty masz żołędzie.']
 ];
 const goods=[
  ['Kamień z rodowodem','Po ojcu głaz, po matce żwir.',25,'Kamień już tęskni za rodziną.',
   '<path fill="#8296ad" d="M7 55 16 31 37 19 57 23 73 48 62 64 25 68z"/><path fill="#c6d6df" d="M16 31 37 19 57 23 47 36 28 40z"/><path fill="#5d687c" d="M73 48 62 64 25 68 35 54 54 55z"/><path fill="#f3cd81" d="M43 32h27v34l-14-6-13 6z"/><path d="M50 40h13M50 46h8"/><circle cx="57" cy="55" r="8" fill="#e95541"/><path d="m54 55 2 2 4-5" fill="none" stroke="#ffe879" stroke-width="2"/>'],
  ['Powietrze premium','Z polany. Bez śladów orzechów.',50,'Słoik otwarto przy pakowaniu. Przykro nam.',
   '<path fill="#a5eaff" d="M24 17h32v9l9 9v29l-6 7H21l-6-7V35l9-9z"/><path fill="#5daed4" stroke="none" d="M57 30v28q0 7-11 7H19l4 4h35l5-6V36z"/><rect x="19" y="9" width="42" height="12" rx="4" fill="#d78a42"/><path fill="none" stroke="#fff" d="M23 39v-4l6-6m0 15h15q9-1 4-7m-20 15h22q9 0 5 6"/>'+sparkle],
  ['But dla węża','Lewy. Prawy w kolejnym sezonie.',75,'Wąż prosi o paragon.',
   '<path fill="#9ad354" d="M25 50Q6 35 27 24L24 13Q36 3 55 14l4 10-9 5-12-2q-15 6 1 17z"/><circle cx="44" cy="17" r="3" fill="#26202a"/><path fill="none" d="M57 23h10l6 4m-6-4 5-4" stroke="#ff5c6e"/><path fill="#c56c33" d="M13 37h30v12q23-3 26 11v9H14z"/><path fill="#f9b250" d="M10 34h36v9H10z"/><path fill="#623a2a" d="M12 61h58v9H12z"/><path stroke="#ffe699" d="M38 48l8 3m-7 2 8 3"/>'],
  ['Peleryna widzialności','Widać cię nawet bez niej.',100,'Wszyscy widzą, co udało ci się kupić.',
   '<path fill="#923795" d="M22 18Q20 40 6 62L34 73l27-7 13-9Q60 47 57 18Z"/><path fill="#d47eed" d="m21 18 10 5 9-5 9 5 9-5-6-9-12 5-12-5z"/><path fill="#fff4e5" d="M19 45Q39 20 62 45 41 68 19 45Z"/><circle cx="40" cy="45" r="10" fill="#3bd0c1"/><circle cx="40" cy="45" r="4" fill="#211935"/><circle cx="37" cy="42" r="2" fill="white" stroke="none"/><circle cx="40" cy="20" r="6" fill="#ffc650"/>'],
  ['Złote nic','Teraz o 30% więcej niczego.',250,'Otrzymujesz dokładnie to, co obiecano.',
   '<ellipse cx="40" cy="61" rx="30" ry="10" fill="#b56634"/><path fill="#f7ad26" d="M10 53Q40 40 70 53v8q-30 13-60 0z"/><ellipse cx="40" cy="52" rx="30" ry="8" fill="#ffe681"/><circle cx="40" cy="28" r="18" stroke="#ffdb74" fill="none" stroke-dasharray="4 7"/>'+sparkle],
  ['Sub dla AI','Żeby ktoś dalej klepał ten kod.',999,'Dzięki! Starczy na pół przecinka.',
   '<path d="M40 12v13" stroke="#ffe275"/><circle cx="40" cy="10" r="6" fill="#ffbd36"/><rect x="6" y="32" width="68" height="20" rx="6" fill="#7595b8"/><rect x="13" y="21" width="54" height="45" rx="13" fill="#e8f4ff"/><rect x="19" y="29" width="42" height="25" rx="9" fill="#193049"/><path stroke="#75f7d8" d="M31 38v7m16-7v7"/><path fill="#ff617a" d="M58 74 44 61Q41 47 57 53q12-10 16 3 1 6-15 18z"/>']
 ];
 function panel(){
   return `<div class="oakHead"><header class="oakTop"><div class="oakSign">${shopIcon}<h2>Sklep pod Dzikiem</h2></div>
   <div class="oakWallet" title="Złote Żołędzie">${gold}<span id="oakCount">0</span></div>
   <button id="leaveShop" aria-label="Zamknij sklep">×</button></header>
   <div id="oakMessage" role="status">Sklep na niby. Nic nie płacisz, nic nie trafia do gry.</div></div>
   <h3>Kup Złote Żołędzie</h3><div class="oakBundles">${packs.map(([n,name,art],i)=>
     `<button data-bundle="${i}" aria-label="Kup ${n} żołędzi za zero złotych">${icon(art+sparkle)}<span>${name}<b>+${n}</b></span><strong>0,00 zł</strong></button>`).join('')}</div>
   <h3>Nagrody bez żadnego zastosowania</h3>
   <div class="oakGoods">${goods.map(([name,joke,cost,,art],i)=>
     `<article><div class="oakItem">${icon(art)}<div><b>${name}</b><p>${joke}</p></div></div>
     <button data-prize="${i}" aria-label="Kup ${name} za ${cost} żołędzi">Kup za ${cost} ${gold}</button></article>`).join('')}</div>
   <footer>Po zamknięciu sklepu dzik zjada saldo i wszystkie zakupy.${online?' Gra online trwa dalej.':''}</footer>`
 }
 function wire(){
   let balance=0;
   const update=(delta,message)=>{
     balance+=delta;
     $('#oakCount').textContent=balance;
     $('#oakMessage').textContent=message
   };
   for(const btn of document.querySelectorAll('[data-bundle]')){
     const [n,,,msg]=packs[+btn.dataset.bundle];
     btn.onclick=()=>update(n,'+'+n+' · '+msg)
   }
   for(const btn of document.querySelectorAll('[data-prize]')){
     const [,,price,msg]=goods[+btn.dataset.prize];
     btn.onclick=()=>{
       if(balance<price){update(0,'Brakuje '+(price-balance)+' szt. Wybierz darmowy pakiet żołędzi.');return}
       update(-price,msg);btn.disabled=true;btn.textContent='✓ Kupiono na niby'
     }
   }
   $('#leaveShop').onclick=()=>{resume();$('#shop').focus({preventScroll:true})};
   $('#leaveShop').focus({preventScroll:true})
 }
 return {panel,wire,shopIcon}
})();
