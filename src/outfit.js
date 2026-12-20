'use strict';
let chosenTool=null,targetSlot=null;
function openSlot(i){
 targetSlot=i;dialog('pack');
 const gear=$('#portrait')?.closest('details');
 if(gear)gear.open=true;
 $('#swapHint')?.scrollIntoView({block:'nearest'})
}
function assignTarget(k){
 if(targetSlot===null||!Forest.owned(s.players[id],k))return false;
 const i=targetSlot;
 if(online&&u.intent){notify('Poczekaj chwilę na serwer');return true}
 const name=hotName(s.players[id],k);
 targetSlot=null;clearCarried();command('belt:'+k+':'+i);
 resume();notify('Pole '+(i+1)+' · '+name);
 return true
}
function itemUnderPointer(p){
 const hovered=document.querySelector('#menu [data-tool]:hover, #menu [data-cell]:hover, #menu [data-slot]:hover');
 if(!hovered)return null;
 const {tool,cell,slot}=hovered.dataset;
 if(tool!=null)return +tool;
 if(slot!=null)return hotItems(p)[+slot];
 const stack=bagItems[+cell];
 return +cell<Inventory.size&&stack?100+stack[0]:null
}
function hotName(p,k){
 if(k===35)return Trail.active(p,35)===32?items[32].name:'Kilof';
 if(k===0&&Trail.active(p,0)===15)return items[15].name;
 return k>=100?names[k-100]:items[k].name
}
function hotCount(p,k){
 return k>=100?p.bag[k-100]:k===10||k===11?p.inventory[k]:''
}
function hotArt(p,k){
 const icon=k>=100?stockIcon(k-100):planIcon(Trail.active(p,k));
 return offscreen(112,112,()=>c.drawImage(icon,0,0,112,112))
}
function hotItems(p){
 return Array.from({length:9},(_,i)=>Forest.owned(p,p.belt?.[i])?p.belt[i]:null)
}
function outfitPanel(p){
 const slots=Forest.wearable.map((k,i)=>{
   const has=p.inventory[k],on=Forest.equipped(p,k);
   return '<button data-wear="'+k+'" '+(has?'':'disabled')+' class="'+(on?'worn':'')+'" title="'+items[k].name+' · '+items[k].desc+'">'+(has?'<i data-art="'+k+'"></i>':'')+['Hełm',p.dragonMail?'Smocza':'Pancerz','Buty','Tarcza','Amulet'][i]+'</button>'
 });
 const tools=Forest.belt.filter(k=>Forest.owned(p,k)).map(k=>'<button data-tool="'+k+'" draggable="true" title="'+hotName(p,k)+'" aria-label="'+hotName(p,k)+'"><i data-art="'+k+'"></i><b>'+hotCount(p,k)+'</b></button>').join('');
 const belt=hotItems(p).map((k,i)=>{
   const name=k===null?'Puste pole':hotName(p,k);
   return '<button data-slot="'+i+'" draggable="'+(k!==null)+'" title="'+name+'" aria-label="'+(i+1)+' · '+name+'"><small>'+(i+1)+'</small>'+(k!==null?'<i data-art="'+k+'"></i><b>'+hotCount(p,k)+'</b>':'')+'</button>'
 }).join('');
 const gear=Forest.projects.filter(k=>p.inventory[k]).map(k=>'<button data-throw="'+k+'" title="Wyrzuć · '+items[k].name+'"><i data-art="'+k+'"></i>↓</button>').join('');
 return '<div class="outfit">'+slots.slice(0,3).join('')+'<canvas width="270" height="226" id="portrait"></canvas>'+slots.slice(3).join('')+
   '<span>Ochrona<br>−'+Trail.armor.reduce((n,k)=>n+(Forest.equipped(p,k)?Trail.armorValue(p,k):0),0)+' HP</span></div>'+
   '<div class="toolShelf"><strong>Narzędzia i broń</strong>'+tools+'</div>'+
   '<div class="beltTitle" id="swapHint">Wybierz przedmiot i pole 1–9 lub przeciągnij ikonę</div><div class="belt">'+belt+'</div>'+
   '<div class="beltHelp">PPM lub dwa kliknięcia w to samo pole usuwają skrót</div>'+
   (gear?'<details class="throwGear"><summary>Wyrzuć wyposażenie na ziemię</summary>'+gear+'</details>':'')
}
function bindSlot(i,keyboard=false){
 if(online&&u.intent)return false;
 const k=carried?(carried.src<Inventory.size?100+carried.type:null):chosenTool??(keyboard?itemUnderPointer(s.players[id]):null);
 if(k==null||!Forest.owned(s.players[id],k))return false;
 chosenTool=targetSlot=null;clearCarried();
 command('belt:'+k+':'+i);
 return true
}
function wireOutfit(p){
 chosenTool=null;
 if(!$('#portrait'))return;
 if(targetSlot!==null){
   const el=$('#swapHint');
   el.textContent='Pole '+(targetSlot+1)+' · kliknij przedmiot, aby przypisać';
   el.classList.add('choosing');
   document.querySelector('[data-slot="'+targetSlot+'"]').classList.add('targetSlot')
 }
 const old=c;c=$('#portrait').getContext('2d');c.lineJoin=c.lineCap='round';
 at(114,113,1.52);hero({...p,riding:false,x:0,y:0,walk:0,hit:0,swing:0,angle:-.55,block:Forest.equipped(p,13),mode:0,dead:0,dash:0,float:null});end();c=old;
 for(const el of document.querySelectorAll('[data-art]')){
   const k=+el.dataset.art;
   el.append(k===13||!Forest.belt.includes(k)&&k<100?offscreen(84,84,()=>c.drawImage(planIcon(k),0,0,84,84)):hotArt(p,k))
 }
 for(const b of document.querySelectorAll('[data-wear]'))b.onclick=()=>command('wear:'+b.dataset.wear);
 for(const b of document.querySelectorAll('[data-throw]'))b.onclick=()=>command('toss:'+b.dataset.throw);
 let origin=-1;
 function pick(b,k,slot=-1){
   if(k===null)return;
   clearCarried();
   for(const el of document.querySelectorAll('.belt .selected,.toolShelf .selected'))el.classList.remove('selected');
   chosenTool=k;origin=slot;b.classList.add('selected');
   $('#swapHint').textContent=hotName(p,k)+' · wybierz miejsce na pasku lub wciśnij 1–9'
 }
 for(const b of document.querySelectorAll('[data-tool],[data-slot]')){
   const i=b.hasAttribute('data-slot')?+b.dataset.slot:-1,k=i<0?+b.dataset.tool:hotItems(p)[i];
   let start,ghost,dragged=false;
   b.draggable=false;
   b.onpointerdown=e=>{
     dragged=false;
     if(k===null||carried||e.button!==0)return;
     start={x:e.clientX,y:e.clientY};b.setPointerCapture(e.pointerId)
   };
   b.onpointermove=e=>{
     if(!start)return;
     if(!dragged&&Math.hypot(e.clientX-start.x,e.clientY-start.y)<6)return;
     if(!dragged){
       dragged=true;pick(b,k,i);
       ghost=document.createElement('div');ghost.id='floatingItem';
       ghost.append(hotArt(p,k));document.body.append(ghost)
     }
     ghost.style.transform='translate('+(e.clientX-22)+'px,'+(e.clientY-22)+'px)'
   };
   b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{
     if(!start)return;
     start=null;ghost?.remove();
     if(!dragged||e.type!=='pointerup')return;
     const slot=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-slot]');
     if(slot)bindSlot(+slot.dataset.slot)
   };
   b.onclick=e=>{
     if(dragged&&e.detail)return;
     if(targetSlot!==null){
       if(k!==null)assignTarget(k);
       else if(i>=0){targetSlot=targetSlot===i?null:i;dialog('pack')}
       return
     }
     if(i!==-1){
       if(!carried&&origin===i&&chosenTool!==null){command('clearSlot:'+i);return}
       if(bindSlot(i))return
     }
     pick(b,k,i)
   };
   if(i<0)continue;
   b.oncontextmenu=e=>{e.preventDefault();command('clearSlot:'+i)};
 }
}
function createDock(){
 $('#dock').style.setProperty('--count',9);
 return Array.from({length:9},(_,i)=>{
   const b=document.createElement('button');b.className='slot';b.dataset.hot=i;
   b.innerHTML='<i>'+(i+1)+'</i>';b.onclick=()=>{beltSelect(i,true);b.blur()};
   $('#dock').append(b);return b
 })
}
function drawDock(p){
 const activeKey=p.digging?35:u.mode;
 const signature=[p.id,activeKey,p.kitRevision,!!placing,Ruins.below(p),p.belt,p.inventory[15],p.inventory[32],p.pick,...(p.belt||[]).map(k=>k===null?'':k>=100?p.bag[k-100]:p.inventory[k])].join('|');
 if(dock.state===signature)return;
 dock.state=signature;
 const list=hotItems(p);
 dock.forEach((b,i)=>{
   const k=list[i],empty=k===null;
   const name=empty?'Puste pole · I':hotName(p,k);
   const tool=Trail.active(p,k),info=!empty&&Trail.owns(p,tool)?trailStatus(p,tool):null;
   const count=empty?'':hotCount(p,k),tag=k+'|'+name;
   if(tag!==b.dataset.tag){
     b.dataset.tag=tag;b.setAttribute('aria-label',(i+1)+' · '+name);
     b.classList.toggle('empty',empty);b.innerHTML='<i>'+(i+1)+'</i>';
     if(empty)b.insertAdjacentHTML('beforeend','<div class="tip panel"><b>Pole '+(i+1)+'</b>Kliknij i wybierz przedmiot</div>');
     else{
       b.append(hotArt(p,k));
       const desc=k>=100?(Farm.foods[k-100]?mealStats(k-100):'Zapas w plecaku'):planItem(tool).desc;
       b.insertAdjacentHTML('beforeend','<div class="tip panel"><b>'+name+'</b>'+desc+(info?'<small></small>':'')+'</div>'+(count?'<strong></strong>':''))
     }
   }
   b.classList.toggle('wornOut',!!info&&!info.left);
   if(info){
     let bar=b.querySelector('.wearline');
     if(!bar){
       bar=document.createElement('div');bar.className='wearline';
       bar.append(document.createElement('span'));b.append(bar)
     }
     bar.style.setProperty('--metal',info.left<info.max*.2?'#ff7156':info.color);
     bar.firstChild.style.width=100*info.left/info.max+'%';
     const hint=info.name+' · '+(info.left?info.text:'Napraw w warsztacie')+(info.g.tier?' · '+Trail.describe(tool,info.g):'');
     b.querySelector('.tip small').textContent=hint;
     b.setAttribute('aria-label',(i+1)+' · '+name+' · '+hint)
   }
   if(count&&b.lastChild.textContent!==String(count))b.lastChild.textContent=count;
   b.classList.toggle('on',!empty&&!placing&&k===(p.digging?35:u.mode));
   b.classList.toggle('inactive',!empty&&Ruins.below(p)&&(Forest.buildingMode(k)||k===7))
 })
}
function beltSelect(i,click=false){
 const p=s.players[id],k=hotItems(p)[i];
 if(k===null){
   if(click)openSlot(i);else notify('Puste pole · przypisz przedmiot w plecaku (I)');
   return
 }
 if(k===35){
   if(!p.digging){select(0);command('dig')}
   return
 }
 select(k)
}
