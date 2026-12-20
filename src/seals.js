'use strict';
const sealStyles=[
 {name:'Las',sigil:'Dąb',color:'#94ef9f',base:'#23564a',hz:392},
 {name:'Bagna',sigil:'Fale',color:'#c6a5ff',base:'#513479',hz:494},
 {name:'Śnieg',sigil:'Lód',color:'#8cdeff',base:'#225576',hz:587},
 {name:'Pustynia',sigil:'Słońce',color:'#ffcb70',base:'#804025',hz:784}
];
function sigil(i){
 const {color}=sealStyles[i];
 if(i===0){
   line([0,13,0,-12],color,3.8);
   line([-9,-2,0,-12,9,-2],color,3.8);
   line([-11,6,0,-4,11,6],color,3.8)
 }else if(i===1){
   for(const y of [-7,1,9])line([-12,y,-6,y-4,5,y+1,12,y-3],color,3.5)
 }else if(i===2){
   for(let j=0;j<6;j++){
     at(0,0,1,j*TAU/6);line([0,0,0,-13],color,3);line([-3,-10,0,-7,3,-10],color,1.9);end()
   }
 }else{
   dot(0,0,5.6,color);
   for(let j=0;j<8;j++){at(0,0,1,j*TAU/8);line([0,-10,0,-13],color,3);end()}
 }
}
function sealStone(t,open=false){
 const {base,color}=sealStyles[t.id];
 at(t.x,t.y);
 oval(0,12,56,42,'#171b2948');
 for(let i=0;i<8;i++){
   at(0,0,1,TAU*i/8);
   box(-6,-56,12,9,3,'#554c54',ink,2.4);
   dot(0,-52,2.3,open?'#967866':color);end()
 }
 for(let y=8;y>=0;y-=8){
   at(0,y);
   poly(ring(8,46,46,Math.PI/8),y?'#383842':'#746a67',ink,3.3);
   end()
 }
 for(let i=0;i<8;i++){
   at(0,0,1,TAU*i/8);
   line([-15,-38,0,-39,14,-38],i<4?'#5c5454':'#baa899',3);
   line([-6,-32,0,-36,6,-32],open?'#484149':'#ffce87',2.2);end()
 }
 dot(0,0,31,'#282434',ink,2.7);
 if(open){
   dot(0,0,24,'#171823','#574957',3);
   poly([-10,-1,-3,6,11,-8,14,-4,-3,13,-13,3],'#a9cd95')
 }else{
   dot(0,0,28,base,color,1.6);dot(0,0,23,null,color+'66',1.8);
   at(0,0,1.4);sigil(t.id);end();
   for(let i=0;i<9;i++){
     const a=i*13+T*.18,d=26+i%4*6;
     dot(d*Math.cos(a),d*Math.sin(a)-12-13*Math.sin(T+i),1.9+Math.sin(3*T+i),color)
   }
 }
 end()
}
function huntTarget(p){
 const trip=waypoint?.trip;
 if(trip?.kind!=='hunt'||Ruins.below(p))return;
 return s.caches.find(t=>t.id===trip.key)
}
function drawCaches(p,visible){
 if(Ruins.below(p))return;
 const target=huntTarget(p);
 if(target&&(visible(target.hint)||visible(target))){
   const a=Math.atan2(target.y-target.hint.y,target.x-target.hint.x);
   const length=dist(target.hint,target);
   at(target.hint.x,target.hint.y,1,a);
   for(let i=0;i<12;i++){
     const x=length*i/12;
     if(x>length-65)break;
     const pulse=(1+Math.cos(i*.65-T*3))*.5;
     at(x,(i%2?7:-7)+Math.sin(i*.65)*11,1,.1*Math.cos(i));
     oval(0,0,9,5,'#4b382ae6','#201826',1.5);
     oval(2,0,4.6,3,'#ffd768');
     dot(0,0,10+4*pulse,'rgba(255,208,80,'+(.07+.22*pulse)+')');
     end()
   }
   end()
 }
 for(const t of s.caches||[])if(visible(t)){
   const open=p.seals?.includes(t.id);
   sealStone(t,open);
   if(!open&&dist(t,p)<280)label('Pieczęć · '+sealStyles[t.id].sigil,t.x,t.y-72,15,'#ffecac','center',4)
 }
}
function huntMap(p,mini,size){
 const t=huntTarget(p);
 if(!t)return;
 const scale=size/Forest.span;
 at(size/2+scale*t.hint.x,size/2+scale*t.hint.y);
 c.setLineDash(mini?[2,1.3]:[7,5]);
 dot(0,0,455*scale,'#ffd7612a','#ffce60',mini?.8:2);
 c.setLineDash([]);end()
}
function huntDirections(p){
 const t=huntTarget(p);
 if(!t)return false;
 const d=dist(p,t.hint),near=dist(p,t);
 const trip=waypoint.trip;
 if(d<145||near<130)trip.trail=true;
 if(trip.trail){
   const dx=t.x-t.hint.x,dy=t.y-t.hint.y;
   const a=clamp(((p.x-t.hint.x)*dx+(p.y-t.hint.y)*dy)/(dx*dx+dy*dy),0,1);
   if(Math.hypot(t.hint.x+dx*a-p.x,t.hint.y+dy*a-p.y)>185)trip.trail=false
 }
 if(!trip.trail)return false;
 if(near>=102&&d<160)label('Szukaj złotych śladów',W/2,H/2-99,15,'#ffe092','center',4);
 return true
}
function huntPanel(p){
 if(!s.caches?.length)return '';
 const count=p.seals?.length||0;
 return '<section class="hunts"><div>Skarby wędrowca <b>'+count+' / 4</b></div><div class="sealMap">'+
 s.caches.map(t=>{
   const style=sealStyles[t.id],done=p.seals?.includes(t.id);
   return '<button data-hunt="'+t.id+'" style="--stone:'+style.color+'" '+(done?'disabled':'')+' title="'+Forest.caches[t.id].name+'">'+
     (done?'✓ ':'')+style.name+'</button>'
 }).join('')+'</div><small>'+(count===4?'Kompas · odkrywasz o 35% dalej':'Wybierz biom i szukaj złotych śladów.')+'</small></section>'
}
function sealIcon(i){
 return offscreen(96,96,()=>{at(48,48,2.8);sigil(i);end()})
}
function wireHunts(){
 for(const b of document.querySelectorAll('[data-hunt]')){
   const i=+b.dataset.hunt;
   b.prepend(sealIcon(i));
   b.onclick=()=>startTrip('hunt',i,'Ślady · '+sealStyles[i].name)
 }
}

// Playback uses real time because opening a solo puzzle pauses the simulation.
let lockGame=null;
function openSeal(){
 const t=Forest.nearCache(s.players[id],s);
 if(!t)return;
 lockGame={t,answer:'',phase:'ready'};
 dialog('seal')
}
function sealPanel(){
 const t=lockGame.t,cache=Forest.caches[t.id],style=sealStyles[t.id];
 return '<div class="sealCard" style="--stone:'+style.color+'">'+
 '<header><span>SKARBY WĘDROWCA</span><button aria-label="Zamknij" id="resume">×</button></header>'+
 '<div class="sealArt"></div><h2>'+cache.name+'</h2>'+
 '<div class="stoneSlots">'+Array.from(t.code,()=>'<i></i>').join('')+'</div>'+
 '<div id="runeStatus" aria-live="polite">Zapamiętaj kolejność rozbłysków i powtórz ją.</div>'+
 '<div class="sealKeys">'+sealStyles.map((q,i)=>'<button data-rune="'+(i+1)+'" style="--stone:'+q.color+';--tint:'+q.base+'" aria-label="'+q.sigil+' · '+(i+1)+'" disabled><b>'+(i+1)+'</b></button>').join('')+'</div>'+
 '<button id="playRunes" class="primary">Pokaż sekwencję</button>'+
 '<div class="lockNote">'+(online?'Wspólny świat wciąż działa':'Klikaj runy lub używaj klawiszy 1–4')+'</div></div>'
}
function wireSeal(){
 const {t}=lockGame;
 $('.sealArt').append(offscreen(256,256,()=>{at(128,126,1.9);sealStone({...t,x:0,y:0});end()}));
 for(const b of document.querySelectorAll('[data-rune]')){
   b.prepend(sealIcon(+b.dataset.rune-1));
   b.onclick=()=>pressRune(b.dataset.rune)
 }
 $('#playRunes').onclick=playRunes
}
function runeLight(n){
 for(const b of document.querySelectorAll('[data-rune]')){
   b.classList.toggle('lit',b.dataset.rune===n);
   b.disabled=lockGame.phase!=='input'
 }
 if(n)tone(sealStyles[n-1].hz,.28,'sine',sealStyles[n-1].hz*1.03)
}
function playRunes(){
 const g=lockGame;
 if(g.phase==='pending'||g.phase==='show')return;
 if(g.phase==='won'){resume();return}
 Object.assign(g,{answer:'',phase:'show',index:-1,next:performance.now()+360});
 for(const slot of document.querySelectorAll('.stoneSlots i')){slot.textContent='';slot.className=''}
 $('#runeStatus').textContent='Zapamiętaj kolejność…';
 $('#playRunes').disabled=true;$('#playRunes').textContent='Odtwarzanie…';runeLight('')
}
function pressRune(n){
 const g=lockGame;
 if(g.phase!=='input')return;
 const slot=document.querySelectorAll('.stoneSlots i')[g.answer.length];
 g.answer+=n;slot.textContent=n;
 if(!g.t.code.startsWith(g.answer)){
   slot.className='miss';g.phase='retry';runeLight('');
   tone(185,.22,'triangle',115);
   $('#runeStatus').textContent='To inny znak. Spróbuj jeszcze raz.';
   $('#playRunes').textContent='Powtórz sekwencję';return
 }
 slot.className='ok';runeLight(n);g.dim=performance.now()+180;
 if(g.answer.length!==g.t.code.length)return;
 g.phase='pending';g.next=performance.now()+4000;
 $('#playRunes').disabled=true;$('#runeStatus').textContent='Otwieranie schowka…';
 command('seal:'+g.t.id+':'+g.answer)
}
function sealFrame(now){
 const g=lockGame,p=s.players[id],t=g.t;
 if(!p||p.dead||dist(p,t)>104){resume();return}
 if(g.phase==='won')return;
 if(p.seals?.includes(t.id)){
   g.phase='won';
   if(waypoint?.trip?.kind==='hunt'&&waypoint.trip.key===t.id)waypoint=null;
   for(const hz of [392,494,587,784])tone(hz,.68,'sine',hz);
   const count=p.seals.length;
   $('.sealArt').replaceChildren(offscreen(256,256,()=>{at(128,126,1.9);sealStone({...t,x:0,y:0},true);end()}));
   $('.sealCard h2').textContent='Schowek otwarty!';
   $('.stoneSlots').remove();
   $('#runeStatus').textContent='Pieczęcie · '+count+' / 4';
   const row=$('.sealKeys');row.className='sealLoot';row.replaceChildren();
   for(const [i,n] of Forest.caches[t.id].loot){
     const cell=document.createElement('span');
     cell.append(stockIcon(i),document.createTextNode(names[i]+' × '+n));row.append(cell)
   }
   $('.lockNote').textContent=count===4?'Kompas · odkrywasz o 35% dalej i zdobywasz 2 zwoje':'Zbierz cztery pieczęcie, żeby zdobyć kompas i 2 zwoje.';
   $('#playRunes').disabled=false;$('#playRunes').textContent='Ruszaj dalej';
   return
 }
 if(g.phase==='pending'&&now>=g.next){resume();notify('Spróbuj otworzyć schowek ponownie');return}
 if(g.dim&&now>=g.dim){g.dim=0;runeLight('')}
 if(g.phase!=='show'||now<g.next)return;
 g.index++;
 if(g.index<t.code.length){
   const key=t.code[g.index];runeLight(key);
   const slot=document.querySelectorAll('.stoneSlots i')[g.index];slot.className='seen';
   g.next=now+740;g.dim=now+490
 }else{
   g.phase='input';runeLight('');
   for(const slot of document.querySelectorAll('.stoneSlots i'))slot.className='';
   $('#runeStatus').textContent='Teraz Ty · powtórz sekwencję';
   $('#playRunes').disabled=false;$('#playRunes').textContent='Pokaż jeszcze raz'
 }
}
