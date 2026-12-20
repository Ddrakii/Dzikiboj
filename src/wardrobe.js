'use strict';
let defaultLook=Looks.clean(),tailor=null;
try{
 const fromLink=Looks.unpack(new URLSearchParams(location.hash.slice(1)).get('look'));
 defaultLook=fromLink||Looks.unpack(localStorage.getItem('dzikoboj_look'))||defaultLook;
 if(fromLink){
   history.replaceState(null,'',location.pathname+location.search);
   localStorage.setItem('dzikoboj_look',Looks.pack(fromLink))
 }
}catch{}
function openWardrobe(){
 const origin=menu,form={};
 for(const el of document.querySelectorAll('#menu input:not([type=file]),#menu select'))if(el.id)form[el.id]=el.value;
 const look=origin==='welcome'||online?defaultLook:s.players[id].look;
 tailor={origin,form,look:Looks.clean(look),angle:-.55,gear:false};
 dialog('style')
}
function closeWardrobe(apply){
 const {origin,form,look}=tailor;
 if(apply){
   defaultLook=Looks.clean(look);
   try{localStorage.setItem('dzikoboj_look',Looks.pack(defaultLook))}catch{notify('Nie udało się zapisać wyglądu w przeglądarce')}
   if(origin!=='welcome'){
     s.players[id].look=Looks.clean(look);
     if(!online)storeGame('auto')
   }
 }
 dialog(origin);tailor=null;
 for(const [key,value] of Object.entries(form))if($('#'+key))$('#'+key).value=value;
 if($('#difficulty'))$('#difficulty').onchange()
}
function wardrobePanel(){
 const field=(k,title)=>{
   const colors=pigments[k],labels=wardrobeLabels[k]||colorNames[k];
   const options=labels.map((name,i)=>'<button data-part="'+k+'" data-index="'+i+'" title="'+name+'" aria-label="'+name+'">'+
     (colors?'<span style="--sw:'+colors[i][0]+';--low:'+colors[i][1]+'"></span>':k==='sex'?name:'<canvas width="96" height="80"></canvas>')+'</button>').join('');
   return '<div class="detailRow"><div>'+title+'<small id="value-'+k+'"></small></div><div role="group" aria-label="'+title+'" class="choices '+(colors?'colors':k)+'">'+options+'</div></div>'
 };
 return '<div class="packTop"><h2>Wygląd postaci</h2><button id="leaveStyle" aria-label="Anuluj">×</button></div>'+
 '<div class="fitting"><div class="mirror"><canvas id="model" width="600" height="540" aria-label="Podgląd postaci"></canvas>'+
 '<div class="turn"><button id="turnL" aria-label="Obróć w lewo">↶</button><button id="shuffleLook">Losuj wygląd</button><button id="turnR" aria-label="Obróć w prawo">↷</button></div>'+
 (tailor.origin==='welcome'?'<p>Wygląd dla nowych światów i gry w sieci. W zapisanej grze zmienisz go klawiszem U.</p>':'<button id="withGear" aria-pressed="false">Pokaż wyposażenie</button><p>Strój nie zmienia statystyk.</p>')+
 '</div><div class="customize">'+field('sex','Płeć')+field('skin','Odcień skóry')+field('hair','Fryzura')+field('tint','Kolor włosów')+
 field('face','Twarz')+field('hat','Dodatek')+field('coat','Strój')+field('dye','Kolor stroju')+field('trim','Detale')+'</div></div>'+
 '<div class="tailActions"><button id="resetLook">Domyślny</button><button id="cancelLook">Anuluj</button><button class="primary" id="saveLook">Zastosuj</button></div>'
}
function drawWardrobe(){
 const {look,angle,gear}=tailor,prev=c;
 try{
   for(const k of Looks.keys)$('#value-'+k).textContent=k==='sex'?'':(wardrobeLabels[k]||colorNames[k])[look[k]];
   for(const btn of document.querySelectorAll('[data-part]')){
     const k=btn.dataset.part,i=+btn.dataset.index;
     btn.setAttribute('aria-pressed',String(look[k]===i));
     const icon=btn.querySelector('canvas');
     if(!icon)continue;
     c=icon.getContext('2d');c.clearRect(0,0,96,80);
     const o={...look,hat:0,hair:k==='face'?0:look.hair,[k]:i};
     if(k==='coat'){at(48,26,1,-Math.PI/2);costume(o,0,false);end()}
     else{at(48,k==='hair'?48:43,k==='hair'?.99:1.13,Math.PI/2);styledHead(o);end()}
   }
   c=$('#model').getContext('2d');at(300,270,2);
   const grass=c.createRadialGradient(0,-25,40,0,0,193);
   grass.addColorStop(0,'#9ccf59');grass.addColorStop(1,'#345949');
   box(-150,-135,300,270,0,grass);
   for(let i=0;i<48;i++){
     const x=Math.cos(i*2.39)*(111+i%7*9),y=Math.sin(i*2.39)*(112+i%8*6);
     at(x,y,1,i*.8);poly([-6,3,-9,-5,-2,0,1,-9,4,0,9,-3,6,4],i%3?'#3e763f':'#9ed351');
     if(i%5===0){dot(-5,-4,3,'#fff7dd');dot(-4,-4,1.5,'#ffb838')}end()
   }
   dot(0,6,106,'#293841','#253039',3);
   dot(0,0,105,'#889598','#253039',3);
   for(let i=0;i<16;i++){
     at(0,0,1,i*Math.PI/8);
     line([89,0,105,0],'#44555c',2.2);dot(95,9,2,'#bfc9bf');end()
   }
   dot(0,0,89,'#67777b','#3e5057',3);dot(0,0,81,null,'#92a19d',2);
   for(let i=0;i<4;i++){at(0,0,1,i*Math.PI/2);poly([0,-85,6,-76,0,-66,-6,-76],'#ffda78','#3b4448',2);end()}
   at(-10*Math.cos(angle+.45),-10*Math.sin(angle+.45),1.37);
   hero({...(gear?s.players[id]:{inventory:{}}),look,x:0,y:0,walk:0,angle,mode:0,dead:0,dash:0,hit:0,swing:0,block:false,digging:false,float:null});
   end();end()
 }finally{c=prev}
}
function wireWardrobe(){
 for(const btn of document.querySelectorAll('[data-part]'))btn.onclick=()=>{tailor.look[btn.dataset.part]=+btn.dataset.index;drawWardrobe()};
 $('#turnL').onclick=()=>{tailor.angle-=Math.PI/4;drawWardrobe()};
 $('#turnR').onclick=()=>{tailor.angle+=Math.PI/4;drawWardrobe()};
 $('#shuffleLook').onclick=()=>{
   for(const k of Looks.keys)if(k!=='sex')tailor.look[k]=Math.floor(Math.random()*Looks.fields[k]);
   drawWardrobe()
 };
 if($('#withGear'))$('#withGear').onclick=()=>{
   tailor.gear=!tailor.gear;$('#withGear').setAttribute('aria-pressed',String(tailor.gear));
   $('#withGear').textContent=tailor.gear?'Ukryj wyposażenie':'Pokaż wyposażenie';drawWardrobe()
 };
 $('#resetLook').onclick=()=>{tailor.look={...Looks.base,sex:tailor.look.sex};drawWardrobe()};
 $('#leaveStyle').onclick=$('#cancelLook').onclick=()=>closeWardrobe(false);
 $('#saveLook').onclick=()=>closeWardrobe(true);
 drawWardrobe()
}
