'use strict';
// A delayed timer callback should not slow down LAN combat or movement.
// After a long stall cap catch-up to avoid a burst of damage on resume.
function fixedClock(update,now=performance.now()){
 let fraction=0,last=now;
 return current=>{
   fraction+=Math.min(.15,Math.max(0,current-last)/1000);
   last=current;
   const count=Math.floor(fraction*30+1e-8);
   fraction-=count/30;
   for(let i=0;i<count;i++)update(1/30)
 }
}
module.exports=fixedClock;
