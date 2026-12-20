'use strict';
function trailAction(p){
 if(Ruins.layer(p)===3&&s.golemDead&&!p.motherlode&&dist(p,Ruins.mine.heart)<94)return ['hoard','Kufer golema · legendarny łup'];
 if(Ruins.layer(p)===3)return Trail.wagonAction(p,s,Ruins);
 if(p.cave||Ruins.below(p))return;
 const post=s.outposts.find(t=>dist(t,p)<92&&!p.raids?.includes(t.id));
 if(post)return ['plunder',s.mobs.some(m=>m.band===post.id)?'Kufer · pokonaj bandę':'Przeszukaj kufer'];
 if(!p.horse&&s.horses.some(t=>dist(t,p)<105&&Ruins.clear(p,t,s)&&!House.blocked(p,t,s.build)))return ['bridle','Oswój konia · 1 marchew'];
 if(p.horse&&!p.riding&&dist(p,p.horse)>=110&&s.build.some(t=>t.mode===36&&dist(t,p)<140))return ['recall','Przywołaj konia'];
}
function ridePrompt(p){
 if(!p.horse||Ruins.below(p))return;
 if(p.riding)return matchMedia('(pointer:coarse)').matches?['ride','Zsiądź']:undefined;
 if(dist(p,p.horse)<110&&Ruins.clear(p,p.horse,s)&&!House.blocked(p,p.horse,s.build))return p.saddle?['ride','Wsiądź · X']:p.panniers?['pack','Otwórz sakwy']:['ride','Potrzebujesz siodła']
}
function trailMarkers(p,mini){
 const scale=mini?3.2:2.55;
 for(const t of s.outposts){
   at(t.x,t.y,scale);
   const clear=!s.mobs.some(m=>m.band===t.id);
   dot(0,0,20,'#252231',ink,3);
   poly([-16,10,-3,-12,2,-12,17,10],clear?'#88c479':'#eb6a49',ink,2);
   poly([-5,10,0,-1,6,10],ink);line([-9,10,0,-13,10,10],'#ffe19d',2);end()
 }
 for(const h of p.horse?[p.horse]:s.horses){
   if(p.riding)continue;
   at(h.x,h.y,scale);dot(0,0,15,p.horse?'#9dfbde':'#f8cb80',ink,3);
   line([-7,-7,-7,4,0,9,7,4,7,-7],ink,5);end()
 }
}
function trailStatus(p,k){
 const g=Trail.stat(p,k),max=Trail.max(k,g),left=Math.max(0,max-g.used);
 return {g,left,max,color:Trail.colors[g.tier],name:Trail.rankName(k,g.tier),text:left+' / '+max}
}
function equipmentList(p,forge){
 const keys=Object.keys(Trail.capacity).map(k=>isNaN(+k)?k:+k).filter(k=>Trail.owns(p,k));
 const damaged=keys.filter(k=>Trail.stat(p,k).used>0);
 const broken=damaged.filter(k=>!Trail.sound(p,k));
 const at=Forest.atBench(p,s);
 const heading=forge?'Naprawy i przekuwanie':'Stan wyposażenia';
 const plan=Trail.repairPlan(p);
 const wear=k=>Trail.stat(p,k).used/Trail.max(k,Trail.stat(p,k));
 const tools=keys.sort((a,b)=>wear(b)-wear(a)||Trail.stat(p,b).tier-Trail.stat(p,a).tier);
 let service='';
 if(at&&plan.keys.length>1){
   const price='Masz / koszt · '+plan.cost.map((n,i)=>n?names[i]+' '+p.bag[i]+' / '+n:'').filter(Boolean).join(' · ');
   const caption=plan.locked?'Napraw podstawowe narzędzia':'Napraw wszystko';
   service='<div class="bulkMend">'+actionButton('service:'+plan.cost.join(':'),caption+' ('+plan.keys.length+')',price,!plan.ok)+'</div>'
 }
 const rows=tools.map(k=>{
   const {g,left,max,color,name,text}=trailStatus(p,k);
   const {slot,cost,basic}=Trail.repair(k,g);
   const need=!basic&&!p.inventory[29];
   let actions='';
   if(at&&cost)actions+=actionButton('mend:'+k,'Napraw',need?'Wymaga kowadła':cost+' × '+names[slot],need||p.bag[slot]<cost);
   if(at&&p.inventory[29]&&(Trail.loot.includes(k)||k===34)&&g.tier<4){
     actions+=actionButton('temper:'+k,'Przekuj → '+Trail.rankName(k,g.tier+1),'Mitryl '+p.bag[20]+' / '+(2+g.tier)+' · Rubin '+p.bag[21]+' / 1',p.bag[20]<g.tier+2||p.bag[21]<1)
   }
   return '<div class="gearRow'+(!left?' wornOut':left/max<.2?' lowKit':'')+'" style="--metal:'+color+'"><i data-kit="'+k+'"></i><div><b>'+planItem(k).name+'</b> <em>'+name+'</em>'+
     '<div class="wearline"><span style="width:'+(left/max*100)+'%"></span></div><small>'+(left?text:'Wymaga naprawy')+(g.tier?' · '+Trail.describe(k,g):'')+'</small></div>'+actions+'</div>'
 }).join('');
 return '<details class="kitList"><summary>'+heading+' <span>'+(broken.length?broken.length+' do naprawy':damaged.length?'Zużyte · '+damaged.length:'W dobrym stanie')+'</span></summary>'+
    '<p>'+(at?'Podstawowe narzędzia naprawisz drewnem. Kowadło pozwala naprawiać lepszy sprzęt i zwiększyć jego rzadkość o jeden stopień. Przekucie losuje nową cechę i przywraca trwałość.':'Przy warsztacie możesz naprawić sprzęt i przekuć go z użyciem mitrylu i rubinów.')+'</p>'+
    service+rows+(forge?'':actionButton('packLook',p.packVisible===false?'Pokaż plecak na postaci':'Ukryj plecak na postaci'))+'</details>'
}
function wireEquipment(p){
 for(const el of document.querySelectorAll('[data-kit]')){
   const key=el.dataset.kit,icon=planIcon(isNaN(+key)?key:+key);
   el.append(offscreen(84,84,()=>c.drawImage(icon,0,0,84,84)))
 }
 for(const el of document.querySelectorAll('[data-tool],[data-wear],[data-slot]')){
   const k=el.dataset.slot===undefined?Number(el.dataset.tool||el.dataset.wear):p.belt[+el.dataset.slot];
   if(k===null)continue;
   const tool=Trail.active(p,k);
   if(!Trail.owns(p,tool))continue;
   const {color,name,text,left}=trailStatus(p,tool);
   el.style.borderBottomColor=left?color:'#f36c55';
   el.classList.toggle('wornOut',!left);
   el.title+=' · '+name+' · '+text
 }
}
