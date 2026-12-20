'use strict';
const skills=require('./skills.js');
// A plot stores time in seconds of the shared world. Growth works on every
// floor and doesn't need timers or per-frame updates for individual plants.
const Farm=(()=>{
 const bed=17,well=18,capacity=4,radius=220,reach=115;
 const structures=[
   {name:'Grządka',cost:[8,2],r:32,hp:110,desc:'Uprawiaj zboże, marchew, jagody i dynie'},
   {name:'Studnia',cost:[12,18],r:35,hp:260,desc:'Napełnia konewkę i podlewa grządki w pobliżu'}
 ];
 const crops={
   2:{name:'Jagody',duration:70,yield:5},
   11:{name:'Zboże',duration:90,yield:5},
   12:{name:'Marchew',duration:100,yield:4},
   28:{name:'Dynia',duration:140,yield:4}
 };
 const foods={
   2:{hunger:35,health:35},
   9:{hunger:65,health:20},
   10:{hunger:45,health:20},
   12:{hunger:20,health:5},
   13:{hunger:55,health:10,cost:{11:3}},
   14:{hunger:90,health:35,cost:{7:1,12:2}},
   15:{hunger:70,health:25,cost:{2:3,11:2}},
   22:{hunger:25,health:3},23:{hunger:30,health:6},25:{hunger:18,health:2},
   28:{hunger:28,health:8},29:{hunger:100,health:40,cost:{28:2,12:1}}
 };
 const labels=['Ziarno','Marchew','Chleb','Gulasz','Placek jagodowy','Dębina','Sosnina','Skóra','Esencja bossa','Mitryl','Rubin','Jajko','Mleko','Wełna','Grzyb','Smocza łuska','Smocze jajo','Dynia','Zupa dyniowa'];
 const slots=11+labels.length;
 const prices={11:2,12:3};
 function migrate(bag,starter=false){
   const old=bag.length;
   while(bag.length<slots)bag.push(0);
   if(starter&&old<=11){bag[11]=2;bag[12]=1}
   return bag
 }
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const isFarm=b=>b.mode===bed||b.mode===well;
 const inReach=(p,b)=>!p.cave&&isFarm(b)&&b.hp>0&&distance(p,b)<reach;
 function nearby(p,s){
   return s.build.filter(b=>inReach(p,b)).sort((a,b)=>distance(a,p)-distance(b,p))
 }
 function summary(p,s){
   let plots=0,ripe=0,growing=0,next=Infinity,target=null,bestTime=Infinity,bestDistance=Infinity;
   for(const b of s.build){
     if(!isFarm(b)||b.hp<=0)continue;
     const mature=ready(b,s.time);
     if(b.mode===bed)plots++;
     if(mature)ripe++;
     else if(b.crop){
       growing++;next=Math.min(next,Math.ceil(b.ripeAt-s.time))
     }
     // Match the harvest countdown. Break ties by distance, including ripe crops.
     const due=mature?0:b.crop?Math.ceil(b.ripeAt-s.time):b.mode===bed?Number.MAX_SAFE_INTEGER:Infinity;
     if(due>bestTime)continue;
     const d=distance(p,b);
     if(due<bestTime||d<bestDistance){bestTime=due;bestDistance=d;target=b}
   }
   return {plots,ripe,growing,next,target}
 }
 function ready(b,t){
   return !!b.crop&&t>=b.ripeAt
 }
 function progress(b,t){
   if(!b.crop)return 0;
   const rate=(b.wet?2:1)*(b.fed?1.5:1);
   return Math.min(1,Math.max(0,1-(b.ripeAt-t)*rate/crops[b.crop].duration))
 }
 function dry(b,t){
   return b.mode===bed&&b.hp>0&&!!b.crop&&!b.wet&&!ready(b,t)
 }
 function water(b,t){
   b.ripeAt=t+(b.ripeAt-t)/2;b.wet=true;b.wateredAt=t
 }
 function around(w,s){
   return s.build.filter(b=>dry(b,s.time)&&distance(b,w)<=radius)
 }
 const harvestSize=(p,key)=>crops[key].yield+(skills.has(p,'harvest')?2:0);
 function irrigate(plot,s){
   if(s.build.some(b=>b.mode===well&&b.hp>0&&b.pump&&distance(b,plot)<=radius))water(plot,s.time)
 }
 function use(p,s,cmd){
   const match=/^(plant|water|harvest|replant|well|fertilize|pump):([1-9]\d{0,14})(?::(2|11|12|28))?$/.exec(cmd);
   if(!match||p.dead)return;
   const [,action,id,seed]=match;
   const b=s.build.find(o=>o.id===Number(id));
   if(!b||!inReach(p,b)||!!seed!==(action==='plant'))return;
   const t=s.time;
   if(action==='pump'){
     if(b.mode!==well||b.pump||p.bag[0]<16||p.bag[5]<3)return;
     p.bag[0]-=16;p.bag[5]-=3;b.pump=true;
     for(const plot of around(b,s))water(plot,t);
     return {b,kind:'water',label:'Nawadnianie włączone',color:'#9fe9ff'}
   }
   if(action==='well'){
     if(b.mode!==well)return;
     const beds=around(b,s);
     if(!beds.length&&p.water===capacity)return;
     p.water=capacity;
     for(const plot of beds)water(plot,t);
     b.usedAt=t;
     return {b,kind:'water',label:beds.length?'Podlano · '+beds.length:'Pełna konewka',color:'#9fe9ff'}
   }
   if(b.mode!==bed)return;
   if(action==='plant'){
     const key=Number(seed);
     if(b.crop||!(p.bag[key]>0))return;
     p.bag[key]--;
     Object.assign(b,{crop:key,ripeAt:t+crops[key].duration,wet:false});
     irrigate(b,s);
     return {b,kind:'sow',label:crops[key].name,color:'#cffb84'}
   }
   if(action==='fertilize'){
     if(!b.crop||b.fed||ready(b,t)||p.bag[2]<2||p.bag[11]<1)return;
     p.bag[2]-=2;p.bag[11]--;b.fed=true;
     b.ripeAt=t+(b.ripeAt-t)/1.5;
     return {b,kind:'sow',label:'Nawożenie · wzrost +50%',color:'#caff82'}
   }
   if(action==='water'){
     if(!dry(b,t)||!(p.water>0))return;
     p.water--;water(b,t);
     return {b,kind:'water',label:'Podlano',color:'#8cdeff'}
   }
   if(!ready(b,t))return;
   const key=b.crop,again=action==='replant',n=harvestSize(p,key)-(again?1:0);
   p.bag[key]+=n;
   delete b.wateredAt;delete b.fed;
   if(again){b.ripeAt=t+crops[key].duration;b.wet=false;irrigate(b,s)}
   else{delete b.crop;delete b.ripeAt;delete b.wet}
   return {b,kind:'harvest',label:'+'+n+' · '+(again?'Zasiano ponownie':key===11?labels[0]:crops[key].name),color:'#ffe588'}
 }
 function servings(p,slot){
   const cost=foods[slot]?.cost;
   return cost?Math.min(...Object.entries(cost).map(([i,n])=>Math.floor((p.bag[i]||0)/n))):0
 }
 function cook(p,slot,n){
   if(!Number.isInteger(n)||n<=0||n>999||servings(p,slot)<n)return false;
   for(const [i,v] of Object.entries(foods[slot].cost))p.bag[i]-=v*n;
   p.bag[slot]+=n;
   return true
 }
 function snack(p){
   return Object.hasOwn(foods,p.quick)&&p.bag[p.quick]>0?p.quick:2
 }
 function eat(p,slot){
   const food=foods[slot];
   if(!food||!(p.bag[slot]>0)||p.hp>=100&&p.satiety>=100)return false;
   p.bag[slot]--;p.hp=Math.min(100,p.hp+food.health);
   p.satiety=Math.min(100,p.satiety+food.hunger);p.hungerTime=0;
   return true
 }
 return {bed,well,harvestSize,capacity,radius,reach,structures,crops,foods,labels,slots,prices,migrate,isFarm,inReach,nearby,summary,ready,progress,dry,water,around,use,servings,cook,snack,eat}
})();
module.exports=Farm;
