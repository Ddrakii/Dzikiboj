'use strict';
let carried=null,dragStart=null,bagItems=[],bagChest=0;
function stockIcon(type){
 return offscreen(84,84,()=>{
   at(42,43,2);
   if(type<7)resources[type]();
   else if(type>=28)foodArt(type);
   else if(type>=22)expansionStock(type);
   else if(type>=16)rareStock(type);
   else if(type>=11)foodArt(type);
   else if(type===8||type===10){
     at(0,0,.92,-.42);
     const color=type===8?'#58c7d9':'#f3a35b';
     poly([-10,0,-21,-9,-18,0,-21,9],color,ink,2.4);
     poly([-8,-6,-5,-14,6,-6],color,ink,2.5);
     oval(2,0,15,10,color,ink,2.4);oval(2,4,11,4,'#ffecbe');
     dot(10,-2,2.6,ink);line([-5,-5,-1,-1],ink,2);end()
   }else{
     at(0,0,.95,-.74);
     line([-20,0,4,0],ink,10);line([-20,0,4,0],'#fff4d8',6);
     for(const y of [-3,3])dot(-18,y,4,'#fff4d8',ink,1.7);
     oval(5,0,15,12,type===7?'#d34844':'#99502b',ink,2.4);
     oval(5,-3,13,8,type===7?'#ff8b7b':'#eb9744');
     if(type===9)for(let j=-1;j<2;j++)line([j*6+5,-6,j*6+2,2],'#773327',2.2);
     else line([2,-6,9,-7],'#ffe7c2',2.6);
     end()
   }
   end()
 })
}
function markCarried(el){
 el.classList.add('gripped');
 el.querySelector('b').textContent=bagItems[carried.src][1]-carried.n||''
}
function clearCarried(){
 if(carried){
   const count=document.querySelector('.gripped b');
   if(count)count.textContent=bagItems[carried.src]?.[1]||''
 }
 carried=dragStart=null;
 $('#floatingItem')?.remove();
 for(const el of document.querySelectorAll('.gripped,.dropOver'))el.classList.remove('gripped','dropOver')
}
function gridSection(label,offset){
 const list=bagItems.slice(offset,offset+Inventory.size);
 const matches=offset?new Set(list.filter(Boolean).map(it=>it[0])):null;
 const stored=offset?bagItems.slice(0,offset).reduce((sum,it)=>it&&matches.has(it[0])?sum+it[1]:sum,0):0;
 const shortcuts=(offset?'<button data-arrange="stackChest:'+bagChest+'" title="Odłóż z plecaka wszystkie zapasy, które już są w tej skrzyni" '+(stored?'':'disabled')+'>Dołóż podobne'+(stored?' · '+stored:'')+'</button>':'')+
   '<button data-arrange="'+(offset?'sortChest:'+bagChest:'sortBag')+'" title="Połącz stosy i posortuj" '+(list.some(Boolean)?'':'disabled')+'>Sortuj</button>';
 const icon=offset?'<path fill="#ae6335" d="M3 9Q3 4 9 4H23Q29 4 29 9V25H3Z"/><path stroke="#f6bc5e" d="M3 13H29M8 5V24M24 5V24"/><path fill="#ffe280" d="M13 11H19V18H13Z"/>':
 '<path d="M11 7V3H21V7" fill="none"/><rect x="5" y="6" width="22" height="22" rx="6" fill="#418a8b"/><rect x="8" y="16" width="16" height="10" rx="3" fill="#66c9ac"/><path stroke="#ffedc5" d="M10 11H22"/>';
 return '<section class="gridSection"><div class="gridTitle"><svg viewBox="0 0 32 32" stroke="#181923" stroke-width="2.4" stroke-linejoin="round">'+icon+'</svg>'+label+'<small>'+list.filter(Boolean).length+' / '+Inventory.size+'</small>'+shortcuts+'</div><div class="itemGrid">'+list.map((item,k)=>{
   const number=offset+k;
   const name=item?names[item[0]]+' × '+item[1]:'Puste pole';
   return '<button class="cell'+(item?' filled':'')+'" data-cell="'+number+'" aria-label="'+name+'">'+
     (item?'<b>'+item[1]+'</b>':'')+'</button>'
 }).join('')+'</div></section>'
}
function storageTools(p,b){
 let html='';
 if(b!==p.horse){
   const group=b.group||0,tag=Inventory.category(b),amount=Inventory.groupPlan(p,b).reduce((a,n)=>a+n,0);
   html+='<div class="storeActions"><label for="storeGroup">Etykieta</label><select id="storeGroup" style="color:'+tag.color+'">'+
     Inventory.categories.map((cat,i)=>'<option value="'+i+'" '+(i===group?'selected':'')+'>'+cat.name+'</option>').join('')+'</select>';
   if(group){
     const stocks=tag.types.map(i=>names[i]).join(', ');
     html+='<button data-arrange="fileChest:'+b.id+':'+group+'" '+(!amount?'disabled':'')+' title="'+stocks+' · pomija zapasy na pasku">Odłóż grupę · '+amount+'</button>';
   }
   html+='</div>'
 }
 const n=trackingLeft(p);
 if(n){
   const key=trackedPlan.key,it=planItem(key),materials=Inventory.supply(p,b,it.cost,n);
   const detail=materials.map((v,i)=>v?names[i]+' × '+v:'').filter(Boolean).join(' · ');
   if(detail)html+='<button class="takeSupplies" data-arrange="supply:'+b.id+':'+key+':'+n+'">Dobierz do projektu · '+it.name+(n>1?' × '+n:'')+'<small>'+detail+'</small></button>'
 }
 return html
}
function inventoryPanel(p,b){
 const id=b?.id||0;
 if(bagChest!==id)clearCarried();
 bagChest=id;
 bagItems=Inventory.layout(p);
 if(b)bagItems.push(...Inventory.layout(b));
 const selected=bagItems[carried?.src];
 if(carried&&(!selected||selected[0]!==carried.type||selected[1]<carried.n))clearCarried();
 return '<div class="packTop"><h2>Zapasy</h2><button data-style>Postać</button><button id="bagClose" aria-label="Zamknij plecak">×</button></div>'+
   (b?'<details class="throwGear"><summary>Wyposażenie i pasek</summary>'+outfitPanel(p)+'</details>'+storageTools(p,b)+gridSection(b===p.horse?'Sakwy':b===p.hold?'Ładownia':'Skrzynia',Inventory.size):outfitPanel(p))+gridSection('Plecak',0)+
   '<div class="grabInfo"><span id="itemName" aria-live="polite">Wybierz przedmiot</span><button id="splitStack">Połowa</button><button id="dropGrab">Wyrzuć</button><button id="cancelGrab">Odłóż</button></div>'+
   '<div class="touchGrab"><button id="takeSingle">Weź 1 szt.</button>'+
     (b?'<button id="sendStack">Przenieś</button>':'')+'</div>'+
   '<div class="gridHint">Kliknij lub przeciągnij · PPM bierze połowę albo odkłada sztukę'+(b?' · Shift + klik przenosi stos':'')+'</div>'
}
function wireInventory(){
 if(!$('#bagClose'))return;
 const cells=Array.from(document.querySelectorAll('[data-cell]'));
 const getCell=i=>document.querySelector('[data-cell="'+i+'"]');
 const hoverText=$('#itemName');
 function status(){
   hoverText.textContent=carried?names[carried.type]+' × '+carried.n:'Wybierz przedmiot';
   $('#splitStack').disabled=!carried||carried.n===1;
   $('#cancelGrab').disabled=!carried;
   $('#dropGrab').disabled=!carried||carried.src>=Inventory.size;
   $('#takeSingle').disabled=!carried||carried.n===1;
   const transfer=$('#sendStack');
   if(transfer){
     transfer.disabled=!carried;
     transfer.textContent=!carried?'Przenieś':carried.src<Inventory.size?'Do skrzyni':'Do plecaka'
   }
 }
 function moveGhost(x,y){
   const el=$('#floatingItem');
   if(el)el.style.transform='translate('+(x-21)+'px,'+(y-21)+'px)'
 }
 function selectStack(src,n,e){
   chosenTool=null;
   for(const b of document.querySelectorAll('.belt .selected,.toolShelf .selected'))b.classList.remove('selected');
   clearCarried();
   const [type]=bagItems[src];
   carried={src,type,n};
   markCarried(getCell(src));
   const ghost=document.createElement('div');
   ghost.id='floatingItem';
   const b=document.createElement('b');b.textContent=n;
   ghost.append(stockIcon(type),b);document.body.append(ghost);
   moveGhost(e.clientX,e.clientY);status()
 }
 function drop(dest,one,e){
   if(!carried)return;
   const {src,n,type}=carried;
   if(dest===src){clearCarried();status();return}
   const target=bagItems[dest]?.[0]??-1,count=one?1:n;
   if(target!==-1&&target!==type&&count!==bagItems[src][1]){
     hoverText.textContent='Wybierz puste pole lub ten sam surowiec';return
   }
   if(online&&u.intent)return;
   clearCarried();
   if(one&&n>1)selectStack(src,n-1,e);
   command(['move',src,dest,count,type,target,bagChest].join(':'))
 }
 function choose(i,e,split){
   const item=bagItems[i];
   if(carried){drop(i,split,e);return}
   if(!item)return;
   if(targetSlot!==null){
     if(i>=Inventory.size)hoverText.textContent='Najpierw przenieś do plecaka';
     else assignTarget(100+item[0]);
     return
   }
   selectStack(i,split?Math.ceil(item[1]/2):item[1],e);
   if(e.shiftKey&&bagChest){drop(-1,false,e);return}
   if(!split)dragStart={x:e.clientX,y:e.clientY}
 }
 for(const el of cells){
   const i=+el.dataset.cell,item=bagItems[i];
   if(item)el.prepend(stockIcon(item[0]));
   if(i===carried?.src)markCarried(el);
   el.onpointerenter=el.onfocus=()=>{
     if(item&&!carried)hoverText.textContent=names[item[0]]+' × '+item[1];
     if(carried)el.classList.add('dropOver')
   };
   el.onpointerleave=el.onblur=()=>{el.classList.remove('dropOver');status()};
   el.oncontextmenu=e=>e.preventDefault();
   el.onpointerdown=e=>{
     if(e.button!==0&&e.button!==2)return;
     e.preventDefault();choose(i,e,e.button===2)
   };
   el.onclick=e=>{
     if(e.detail!==0)return;
     const r=el.getBoundingClientRect();choose(i,{clientX:r.x+20,clientY:r.y+20,shiftKey:e.shiftKey},false);
     dragStart=null
   }
 }
 const tag=$('#storeGroup');
 if(tag)tag.onchange=()=>{clearCarried();command('tagChest:'+bagChest+':'+tag.value)};
 for(const el of document.querySelectorAll('[data-arrange]'))el.onclick=()=>{
   clearCarried();status();command(el.dataset.arrange)
 };
 $('#bagClose').onclick=resume;
 $('#dropGrab').onclick=()=>{
   if(!carried||carried.src>=Inventory.size)return;
   const {src,type,n}=carried;clearCarried();command('drop:'+src+':'+type+':'+n)
 };
 $('#splitStack').onclick=e=>{if(carried)selectStack(carried.src,Math.ceil(carried.n/2),e)};
 $('#takeSingle').onclick=e=>{if(carried)selectStack(carried.src,1,e)};
 if($('#sendStack'))$('#sendStack').onclick=e=>drop(-1,false,e);
 $('#cancelGrab').onclick=()=>{clearCarried();status()};
 document.onpointermove=e=>{if(carried)moveGhost(e.clientX,e.clientY)};
 $('#menu').onpointerup=e=>{
   if(!dragStart)return;
   const dragged=Math.hypot(e.clientX-dragStart.x,e.clientY-dragStart.y)>7;
   dragStart=null;
   if(!dragged||!carried)return;
   const target=document.elementFromPoint(e.clientX,e.clientY),slot=target?.closest('[data-slot]');
   if(slot){bindSlot(+slot.dataset.slot);return}
   const el=target?.closest('[data-cell]');
   if(el)drop(+el.dataset.cell,false,e)
 };
 status()
}
