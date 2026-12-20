'use strict';

// Interpolate presentation only. Never feed these positions into simulation.
function interpolate(s, latest, id, angle, dt, layout) {
   const alpha=Math.min(1,dt*19);
   const blend=(v,old)=>old&&layout.same(v,old)&&Math.abs(v.x-old.x)+Math.abs(v.y-old.y)<320?
     {...v,x:old.x+(v.x-old.x)*alpha,y:old.y+(v.y-old.y)*alpha}:{...v};
   const players={};
   const wagons=latest.wagons.map((w,i)=>blend(w,s.wagons?.[i]));
   for(const v of Object.values(latest.players)){
     const old=s.players[v.id];
     players[v.id]=blend(v,old);
     if(v.pet)players[v.id].pet=blend(v.pet,old?.pet);
     if(v.cart!=null){players[v.id].x=wagons[v.cart].x;players[v.id].y=wagons[v.cart].y}
     if(v.horse)players[v.id].horse=blend(v.horse,old?.horse)
   }
   players[id].angle=angle;
   const previousMobs=new Map();
   for(const m of s.mobs)previousMobs.set(m.id,m);
   const sharks=latest.sharks?.map((q,i)=>blend(q,s.sharks?.[i]));
   return {...latest,players,wagons,...(sharks?{sharks}:{}),watch:latest.watch?.map((t,i)=>blend(t,s.watch?.[i])),mobs:latest.mobs.map(m=>blend(m,previousMobs.get(m.id)))}
}

module.exports = interpolate;
