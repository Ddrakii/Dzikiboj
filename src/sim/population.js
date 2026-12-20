'use strict';
const { dist, rng } = require('./math.js');

function populateWorld({ R, landscape, size, inVillage, clearing }, { s, nodes, spawn, rnd }) {
 const { arena, cemetery } = R;
 const { wet, water, onBridge, biomes } = landscape;
 const seed = s.seed;
 for(const [cx,cy] of [clearing?[-355,250]:[-144,103],[990,240],[-1020,-510],[-280,1080],[1230,-1180],[-1320,1330],[-460,-1510],[1380,1340],[-1560,290]]){
   for(let j=0;j<1500;j++){
     const random=(R.expanded||seed!==42)&&s.shrines.length>0||j>=100;
     const x=Math.round(random?(rnd()-.5)*(R.expanded?7740:3640):cx+Math.cos(j*2.4)*j*4),y=Math.round(random?(rnd()-.5)*(R.expanded?7740:3640):cy+Math.sin(j*2.4)*j*4),t={x,y,r:35,id:s.shrines.length,status:'ready'};
     if(clearing&&Math.hypot(x,y)<430||R.inFort(t,135)||inVillage(t,110)||dist(cemetery,t)<450||R.inYard(t,105)||s.shrines.some(a=>dist(a,t)<465))continue;
      if(water(x,y,83)||onBridge(x,y,72)||nodes.some(n=>dist(n,t)<n.r+80))continue;
    s.shrines.push(t);break
   }
 }
 spawn(-526,-38);spawn(238,-372);spawn(805,208);
 for(let i=0;i<(R.expanded?55:24);i++){
   let x=(rnd()-.5)*(R.expanded?7800:3700),y=(rnd()-.5)*(R.expanded?7800:3700);
   if(Math.hypot(x,y)>800&&!R.inYard({x,y},76)&&!R.inFort({x,y},110)&&!inVillage({x,y},230))spawn(x,y)
 }
 spawn(arena.x,arena.y);
 const lord=Object.assign(s.mobs.at(-1),{lord:true,r:arena.r,hp:570,max:570,cd:1.6,summon:3,charge:0,fan:[0],engaged:false});
 s.orbs=[];s.cryptOpen=false;s.keys=0;s.bolts=[];s.rubble=R.caveIns();s.mined={};s.dug=[];s.webs=[];s.returning=[];
 spawn(R.nest.x,R.nest.y);
 Object.assign(s.mobs.at(-1),{queen:true,r:42,hp:480,max:480,cd:1.2});
 for(const post of R.guards){
   spawn(post.x,post.y);
   const max=post.type==='warden'?188:post.type==='shield'?100:72;
   Object.assign(s.mobs.at(-1),{guard:post.type,hp:max,max,r:post.type==='warden'?29:22,windup:0,cd:.45})
 }
 const wildlife=rng(seed^0x51b94a);
 function populate(species,count,hp,r,group=1){
   for(let i=0;i<count;i++){
     let leader;
     for(let j=0;j<group;j++){
       for(let n=0;n<160;n++){
         const x=leader?leader.x+wildlife()*280-140:(wildlife()-.5)*(R.expanded?7810:3770);
         const y=leader?leader.y+wildlife()*280-140:(wildlife()-.5)*(R.expanded?7810:3770);
         const pos={x,y};
         if(Math.hypot(x,y)<(species==='wolf'?900:390)||wet(x,y)||R.inFort(pos,130)||
           inVillage(pos,120)||R.inYard(pos,76)||s.shrines.some(t=>dist(t,pos)<150)||
           s.mobs.some(t=>dist(t,pos)<(leader?85:180))||nodes.some(t=>dist(t,pos)<t.r+r+22))continue;
         spawn(x,y);
         const m=s.mobs.at(-1);
         Object.assign(m,{species,r,max:hp,hp,angle:wildlife()*Math.PI*2});
         if(species==='wolf')m.pack=i;
         if(!leader)leader=m;
         break
       }
     }
   }
 }
 populate('wolf',R.expanded?11:5,46,21,3);
 populate('deer',R.expanded?24:10,35,21);
 populate('hare',R.expanded?20:9,15,13);
 function populateFrontier(){
   const rand=rng(seed^0x41c781a);
   for(const [kind,species,count,hp,r] of [['marsh','croc',13,86,26],['snow','wolf',18,58,22],['desert','scorpion',20,49,19],['forest','deer',10,35,21]]){
     const sign=kind==='marsh'?biomes.side:-biomes.side;
     const waters=landscape.ponds.filter(t=>t.kind===kind&&Math.max(Math.abs(t.x),Math.abs(t.y))>4200);
     let leader;
     for(let i=0;i<count;i++){
       for(let j=0;j<90;j++){
         const across=rand()*10900-5450,outer=4350+rand()*1380;
         let x=kind==='marsh'||kind==='forest'?sign*outer:across,y=kind==='snow'?-outer:kind==='desert'?outer:across;
         if(i<waters.length&&j<36){
           const t=waters[i],a=rand()*Math.PI*2;
           x=t.x+(t.rx+95)*Math.cos(a);y=t.y+(t.ry+95)*Math.sin(a)
         }
         if(species==='wolf'&&i%3&&leader&&j<60){x=leader.x+rand()*390-195;y=leader.y+rand()*390-195}
         const pos={x,y};
         if(Math.max(Math.abs(x),Math.abs(y))>size-100||biomes.at(x,y)!==kind||wet(x,y)||onBridge(x,y,60)||
           biomes.regions.some(t=>dist(t,pos)<179)||s.mobs.some(t=>dist(t,pos)<130)||
           nodes.some(t=>Math.abs(t.x-x)<130&&dist(t,pos)<t.r+r+16)||s.build.some(t=>dist(t,pos)<125))continue;
         spawn(x,y);
         const m=s.mobs.at(-1);
         Object.assign(m,{species,r,max:hp,hp,angle:rand()*Math.PI*2});
         if(species==='wolf'){m.pack=100+Math.floor(i/3);if(!(i%3))leader=m}
         break
       }
     }
   }
 }
 if(R.expanded)populateFrontier();

 return { lord, populateFrontier };
}

module.exports = populateWorld;
