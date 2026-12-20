'use strict';
// Book and workbench share a preview. Selecting a tile never spends resources.
let selectedPlan=null,planAmount=1,trackedPlan=null;
const planItem=k=>Forest.gear[k]||items[k];
const planCount=(p,k)=>Forest.gear[k]?Number(!!p[k]):p.inventory[k]||0;
function madeTotal(p,k){
 return planItem(k).r?p.crafted?.[k]||0:planCount(p,k)
}
function trackingLeft(p){
 if(!trackedPlan)return 0;
 const {key,n,start}=trackedPlan;
 const left=n-Math.max(0,madeTotal(p,key)-start);
 if(left<=0)trackedPlan=null;
 return Math.max(0,left)
}
function loadTracker(p,plan){
 trackedPlan=null;
 if(!plan||!(Object.hasOwn(Forest.gear,plan.key)||Forest.technology(plan.key)&&p.unlocks.includes(plan.key)))return;
 if(!Number.isInteger(plan.n)||plan.n<1||plan.n>999||!Number.isInteger(plan.start)||plan.start<0)return;
 trackedPlan=plan;trackingLeft(p)
}
function planIcon(key){
 if(typeof key==='number'&&key<27&&!items[key].passive)return slots[key].querySelector('canvas');
 return offscreen(144,144,()=>{
   at(72,72,2.1);
   if(key==='pick')pickaxe();
   if(key==='saddle'||key==='panniers')saddlery(key==='panniers');
   if(key>=27)extraArt(key);
   if(key===14)ironPlate();
   if(key===15)axe(true);
   if(key==='torch'){
     at(0,0,1,.48);
     box(-4,-4,8,33,3,'#b76731',ink,3);line([0,5,0,24],'#efac52',2);
     poly([-11,-6,-12,-15,-7,-13,0,-30,10,-16,11,-7,4,0,-5,0],'#ff8626',ink,2.5);
     poly([-6,-5,0,-17,5,-6,0,-2],'#ffec79');
     box(-8,-3,16,8,2,'#848da0',ink,2.5);line([-5,0,4,0],'#d7e3ed',2);end()
   }
   if(key==='rod'){
     line([-22,23,-7,-7,1,-17,11,-23,18,-23],ink,7);
     line([-22,23,-7,-7,1,-17,11,-23,18,-23],'#f4b859',3.3);
     line([18,-23,18,14,15,19,10,19,8,13],ink,4);
     line([18,-23,18,14,15,19,10,19,8,13],'#e8f7ff',1.8);
     oval(18,1,6,9,'#f5f3d9',ink,2.6);dot(18,-2,5,'#ee5840');
     dot(-9,12,6,'#89bacc',ink,2.7);dot(-9,12,2,ink)
   }
   end()
 })
}
function drawPlanIcons(){
 for(const el of document.querySelectorAll('[data-plan-icon]')){
   const key=el.dataset.planIcon;
   const icon=planIcon(Object.hasOwn(Forest.gear,key)?key:+key);
   el.prepend(offscreen(144,144,()=>c.drawImage(icon,0,0,144,144)))
 }
 for(const el of document.querySelectorAll('[data-material]'))el.prepend(stockIcon(+el.dataset.material))
}
function planReady(p,k,n=1){
 const it=planItem(k);
 return !Forest.needs(p,k)&&(it.r||!planCount(p,k))&&it.cost.every((v,i)=>!v||v*n<=(p.bag[i]||0))
}
function materialRows(p,it,n){
 return it.cost.map((unit,i)=>{
   if(!unit)return '';
   const need=unit*n,have=p.bag[i]||0;
   return '<div class="ingredient '+(have>=need?'enough':'missing')+'" data-material="'+i+'">'+names[i]+
     '<span>'+have+' / '+need+'</span></div>'
 }).join('')
}
function recipes(p,workshop){
 const projects=Forest.projects.filter(i=>p.unlocks.includes(i)===workshop);
 const keys=workshop?[...Object.keys(Forest.gear),...projects]:projects;
 if(!keys.includes(selectedPlan)){
   selectedPlan=keys.find(k=>workshop&&planReady(p,k))??keys[0];
   planAmount=1
 }
 const k=selectedPlan,it=planItem(k);
 const heading=workshop?'Warsztat':'Księga technologii';
 const badge=workshop?'Projekty · '+projects.length+' / '+Forest.projects.length:'Zwoje · '+p.scrolls;
 let html='<div class="packTop"><h2>'+heading+'</h2><span>'+badge+'</span><button id="closePlans" aria-label="Zamknij">×</button></div>';
 if(workshop)html+=equipmentList(p,true);
 if(workshop&&p.bag[26]&&!p.dragonMail)html+='<button data-ext-open="forge">Wykuj smoczą zbroję</button>';
 function tile(key){
   const item=planItem(key),have=planCount(p,key),done=workshop&&have&&!item.r;
   const state=done?'✓':workshop&&item.r&&have?'×'+have:'';
   return '<button data-plan="'+key+'" class="planTile'+(key===k?' chosen':'')+(workshop&&planReady(p,key)?' ready':'')+
    '" aria-pressed="'+(key===k)+'" aria-label="'+item.name+'" title="'+item.name+'" data-plan-icon="'+key+'">'+
    '<span>'+item.name+'</span>'+(state?'<b>'+state+'</b>':'')+'</button>'
 }
 const group=(title,ids)=>'<div class="groupTitle">'+title+'</div><div class="planGrid">'+ids.map(tile).join('')+'</div>';
 if(keys.length){
   html+='<div class="planLayout"><div class="blueprints">';
   if(workshop)html+=group('Prymitywny · narzędzia',Object.keys(Forest.gear));
   if(projects.length){
     for(const [tier,...plans] of Forest.tiers){
       const visible=plans.filter(i=>projects.includes(i));
       if(visible.length)html+=group(tier,visible)
     }
   }
   else html+='<p>W księdze (B) odkryjesz nowe projekty za zwoje z kapliczek lub od kupca.</p>';
   const qty=workshop&&it.r;
   const limit=qty?Forest.craftLimit(p,k):1;
   const n=planAmount=qty?clamp(planAmount,1,999):1;
   const pending=trackingLeft(p),pinned=trackedPlan?.key===k&&pending===n;
   const made=planCount(p,k),done=workshop&&made&&!it.r;
   const discovery=p.scrolls>0&&Forest.canLearn(p,k);
   const discoverButton=workshop?'':'<div class="planActions"><button id="makePlan" class="primary" '+(discovery?'':'disabled')+'>'+
     (Forest.learnGate(p,k)||(discovery?'Odkryj za 1 zwój':'Potrzebujesz zwoju'))+'</button></div>';
   html+='</div><div class="planPreview"><div class="planHero" data-plan-icon="'+k+'"></div>'+
    '<h3>'+it.name+'</h3>'+discoverButton+'<div class="planDesc">'+it.desc+'</div>'+
    '<div class="groupTitle">'+(workshop?'Masz / potrzeba':'Koszt wytworzenia po odkryciu')+'</div>'+
    '<div class="materials">'+materialRows(p,it,n)+'</div>';
   if(qty){
     html+='<div class="batch"><span>Gotowe · '+made+'</span>'+
       '<button id="fewer" aria-label="Mniej" '+(n<=1?'disabled':'')+'>−</button><b>'+n+'</b>'+
       '<button id="more" aria-label="Więcej" '+(n>=999?'disabled':'')+'>+</button>'+
       '<button id="maxBatch" '+(n===limit||!limit?'disabled':'')+'>Maks.</button></div>'
   }
   if(workshop){
   const ready=planReady(p,k,n);
   const action=done?'Już w wyposażeniu':!ready?Forest.needs(p,k)||'Brak surowców':qty?'Wytwórz × '+n:Forest.wearable.includes(k)?'Wykuj i załóż':'Wytwórz';
   html+='<div class="planActions"><button id="makePlan" class="primary" '+(ready?'':'disabled')+'>'+action+'</button>';
   if(workshop&&!done)html+='<button id="trackPlan" aria-pressed="'+pinned+'">'+(pinned?'Odepnij':'Przypnij')+'</button>';
   html+='</div>'
   }
   html+='</div></div>'
 }else html+='<p>Wszystkie projekty odkryte. Wytwórz je przy warsztacie.</p>';
 return html+'<div class="planFooter"><button id="planBag">Plecak · I</button>'+
   (workshop?'<button id="showBook">Księga · B</button>':Forest.atBench(p,s)?'<button id="openBench">Warsztat · E</button>':'')+'</div>'
}
function wirePlans(p){
 if(!$('#closePlans'))return;
 drawPlanIcons();
 $('#closePlans').onclick=resume;
 $('#planBag').onclick=()=>dialog('pack');
 if($('#showBook'))$('#showBook').onclick=()=>dialog('book');
 const redraw=()=>{const scroll=$('#menu').scrollTop;dialog(menu);$('#menu').scrollTop=scroll};
 for(const el of document.querySelectorAll('[data-plan]'))el.onclick=()=>{
   const key=el.dataset.plan;
   selectedPlan=Object.hasOwn(Forest.gear,key)?key:+key;
   planAmount=1;redraw()
 };
 if(!$('#makePlan'))return;
 const k=selectedPlan;
 if($('#more')){
   $('#more').onclick=()=>{planAmount++;redraw()};
   $('#fewer').onclick=()=>{planAmount--;redraw()};
   $('#maxBatch').onclick=()=>{planAmount=Forest.craftLimit(p,k);redraw()}
 }
 if($('#trackPlan'))$('#trackPlan').onclick=()=>{
   trackedPlan=trackedPlan?.key===k&&trackingLeft(p)===planAmount?null:{key:k,n:planAmount,start:madeTotal(p,k)};
   redraw()
 };
 $('#makePlan').onclick=()=>{
   if(menu==='book'){resume();u.learn=k;learning=k;return}
   if(typeof k==='string')command(k);
   else if(items[k].r){
     const n=planAmount;planAmount=1;
     command('make:'+k+':'+n)
   }else if(online){if(u.craft==null)u.craft=k}
   else if(game.craft(p,k)){tone(630,.15,'triangle');syncTech(p)}
 }
}
function updateTracker(p){
 const el=$('#tracked');
 if(!trackedPlan){el.hidden=true;return}
 const {key}=trackedPlan,left=trackingLeft(p);
 if(!left){el.hidden=true;return}
 const it=planItem(key),ready=planReady(p,key,left);
 const tag=[key,left,p.inventory[29],...p.bag].join('|');
 if(el.hidden||tag!==el.dataset.state){
   el.hidden=false;el.dataset.state=tag;
   el.innerHTML='<strong>'+it.name+(left>1?' × '+left:'')+'<button aria-label="Odepnij projekt">×</button></strong>'+
     (ready?'<span>Gotowe do wytworzenia · E przy warsztacie</span>':materialRows(p,it,left));
   for(const node of el.querySelectorAll('[data-material]'))node.prepend(stockIcon(+node.dataset.material));
   el.querySelector('button').onclick=()=>{trackedPlan=null;el.hidden=true}
 }
}
