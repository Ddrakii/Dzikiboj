'use strict';
const {rng,dist,clamp}=require('./math.js');

const vessels=[
 {name:'Tratwa',wood:10,iron:0,hp:65,speed:228,desc:'Tani początek · harpun'},
 {name:'Łódka',wood:24,iron:0,hp:100,speed:360,desc:'Zwrotna · harpun'},
 {name:'Żaglówka',wood:38,iron:2,hp:125,speed:423,desc:'Przyspiesza z wiatrem'},
 {name:'Drakkar',wood:58,iron:6,hp:200,speed:376,desc:'Ładownia w plecaku · ciężki harpun'},
 {name:'Okręt',wood:82,iron:10,hp:260,speed:324,desc:'Armaty · 2 miejsca dla załogi'},
 {name:'Lewiatan',wood:100,iron:12,hp:360,speed:428,desc:'Serce Krakena · armaty i ładownia'}
];
const ship=p=>vessels[p.vessel??1];
const maxHull=p=>ship(p).hp+(p.plating?50:0);
const gems=['Perły','Obsydian','Serce Krakena','Idol przypływu','Oko burzy'];
const fish=['Makrela','Tuńczyk','Miecznik'];
function archipelago(sea,seed){
 const roll=rng(seed^0x1412b),tau=Math.PI*2;
 const sites=[],dens=[],dives=[],wrecks=[],routes=[],buried=[];
 const point=(t,a,r)=>({x:t.x+r*Math.cos(a),y:t.y+r*Math.sin(a)});
 // Sample against the full outline, including the inside of hooked bays.
 function dry(t,pt,r){
   if(dist(pt,t)>sea.radius(t,Math.atan2(pt.y-t.y,pt.x-t.x))-r)return false;
   for(let j=0;j<t.coast.length;j+=4){
     if(dist(pt,point(t,j*tau/t.coast.length,t.coast[j]))<r+4)return false;
   }
   return true
 }
 function site(t,kind,size,min=110){
   let best,score=-Infinity;
   for(let i=0;i<240;i++){
     const a=roll()*tau,edge=sea.radius(t,a);
     const r=min+roll()*Math.max(0,edge-min-size),pt=point(t,a,r);
     if(!dry(t,pt,size))continue;
     const clearance=Math.min(r-62,...sites.filter(q=>q.isle===t.id).map(q=>dist(q,pt)-q.size));
     if(clearance<size+9||clearance<=score)continue;
     best=pt;score=clearance;
     if(clearance>size+95)break
   }
   if(!best)return;
   const o={...best,isle:t.id,kind,size,id:sites.length};
   sites.push(o);
   t.props=t.props.filter(q=>dist(q,o)>size+52);
   return o
 }
 const big=sea.islands.filter(t=>[1,5,7,9].includes(t.id));
 for(const t of big){
   if(t.id===7)site(t,'volcano',113,192);
   site(t,[5,9].includes(t.id)?'camp':'temple',83,160);
   const grotto=site(t,'cave',48,129);
   if(grotto)dens.push(grotto);
   if(t.id===7)for(let j=0;j<3;j++)site(t,'lava',34);
 }
 for(const i of [2,1,7,5,9]){
   const target=site(sea.islands[i],'cache',21,106);
   if(target)buried.push(target)
 }
 // Clear a grid-aligned building lot on the larger islands. Retain the
 // original coast and keep permanent objectives outside the lot.
 for(const t of big){
   let best=0;
   for(let x=Math.ceil(t.left/64)*64;x<t.right;x+=64)for(let y=Math.ceil(t.top/64)*64;y<t.bottom;y+=64){
     const pt={x,y};
     let gap=Math.min(dist(t,pt)-72,...sites.filter(q=>q.isle===t.id).map(q=>dist(q,pt)-q.size-15));
     if(gap<=best||gap<82||!dry(t,pt,best+10))continue;
     for(let j=0;j<t.coast.length;j+=4)gap=Math.min(gap,dist(pt,point(t,j*tau/t.coast.length,t.coast[j]))-16);
     if(gap>best){t.lot=pt;best=gap}
   }
   if(t.lot)t.props=t.props.filter(q=>dist(q,t.lot)>Math.min(best,168)+42);
 }
 for(const t of sea.islands){
   if(t.id!==7&&!t.props.some(o=>o.palm))site(t,'palm',31,102);
   for(const prop of t.props)if(prop.palm){
     prop.fruit=roll()>.5?'banana':'coconut';
     sites.push({x:prop.x,y:prop.y,isle:t.id,kind:prop.fruit,size:29,id:sites.length})
   }
 }
 // Reserve open water for the leviathan, flotsam, reefs and patrols.
 const camps=sites.filter(t=>t.kind==='camp');
 function barricade(p,r=0){
   return camps.some(t=>Math.abs(p.y-t.y)<42+12+r&&Math.abs(Math.abs(p.x-t.x)-72)<12+r)
 }
 const occupied=[];
 function oceanSpot(r,side=0){
   let best,d=-1;
   for(let i=0;i<2000;i++){
     const x=(side||Math.sign(roll()-.5))*(920+roll()*(sea.limit-1050-r));
     const y=6310+r+roll()*(sea.south-6440-2*r),q={x,y};
     let gap=Math.min(...sea.whirlpools.map(w=>dist(q,w)-w.r),
       ...sea.patrols.map(w=>dist(q,w)-150),...occupied.map(w=>dist(q,w)-w.r));
     if(gap<=d)continue;
     for(const t of sea.islands){
       if(dist(q,t)<t.bound+r+140){
         if(dist(q,t)<sea.radius(t,Math.atan2(y-t.y,x-t.x))){gap=-1;break}
         for(let j=0;j<t.coast.length;j+=4)gap=Math.min(gap,dist(q,point(t,j*tau/t.coast.length,t.coast[j]))-20)
       }
     }
     if(gap>d){best=q;d=gap}
     if(d>r+105)break
   }
   if(!best||d<Math.min(90,r))return;
   occupied.push({...best,r:Math.min(d,r)});
   return best
 }
 const kraken=oceanSpot(510);
 for(let i=0;i<4;i++){const t=oceanSpot(315,i%2?1:-1);if(t)routes.push(t)}
 for(let i=0;i<8;i++){
   const t=oceanSpot(160);
   if(t)wrecks.push({...t,id:wrecks.length,angle:roll()*tau})
 }
 for(let i=0;i<9;i++){
   const t=oceanSpot(140);
   if(t)dives.push({...t,id:dives.length})
 }
 const bottles=buried.map((_,i)=>{
   const x=[-185,990,-1310,2140,-2650][i];
   return {x,y:sea.shore(x)-42,id:i}
 });
 function weather(time){
   const t=(time+seed%37)%164;
   const storm=clamp(Math.min((t-108)/8,(158-t)/8),0,1);
   const wind=time*.033+seed%29+.52*Math.sin(time*.084);
   return {storm,wind}
 }
 function known(p,t){
   return !!(p.logbook?.seen?.includes(t.id)||p.islandLoot?.includes(t.id))
 }
 function plot(p,o,r,s){
   const b=sea.nearest(p);
   if(p.sailing||p.aboard||p.roomSea||!b||!dry(b.t,o,r+9)||dist(o,b.t)<r+72)return false;
   return !sites.some(q=>dist(o,q)<r+q.size+15)&&!b.t.props.some(q=>dist(o,q)<r+37)&&
     !s.fleet?.piers.some(q=>dist(o,q)<r+58)
 }
 return {vessels,ship,maxHull,gems,fish,sites,dens,dives,wrecks,routes,buried,bottles,kraken,weather,known,plot,point,dry,barricade}
}
module.exports=archipelago;
