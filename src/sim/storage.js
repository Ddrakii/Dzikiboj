'use strict';
const sagaRules = require('../saga.js');
const trail = require('../trail.js');
const house = require('../house.js');
const inventoryGrid = require('../inventory.js');
const { dist } = require('./math.js');

function createStorage({ R }, { s, event, nextId }, catalog) {
 const { items, owned, cleanBelt, wearable, equipped, technology } = catalog;
 function scatter(p,point,type,n,kind='stock',manual=false){
   const angle=manual?p.angle:Math.atan2(point.y-p.y,point.x-p.x);
   const length=manual?48:Math.min(72,dist(p,point)*.63);
   let pos={cave:p.cave,x:p.x+length*Math.cos(angle),y:p.y+length*Math.sin(angle)};
   if(!R.clear(p,pos,s,6)||R.blocked(pos,6,s)||!p.cave&&house.blocked(p,pos,s.build))pos={x:p.x,y:p.y,cave:p.cave};
   s.drops.push({...pos,fromX:point.x,fromY:point.y,id:nextId(),type,n,kind,manual,owner:p.id,t:s.time})
 }
 function yieldStock(p,t,type,n){
   if(s.expanded)scatter(p,t,type,n);
   else p.bag[type]+=n
 }
 function pickup(p,t){
   if(p.cellar||!t||s.time-t.t<.28||dist(t,p)>93||!R.clear(p,t,s)||!p.cave&&house.blocked(p,t,s.build))return false;
   if(t.kind==='gear'){
     if(p.inventory[t.type]&&!items[t.type].r)return false;
     p.inventory[t.type]=(p.inventory[t.type]||0)+t.n;
     if(t.type===14)p.dragonMail=!!t.stats?.dragon;
     if(t.stats){(p.gearStats??={})[t.type]=t.stats;p.kitRevision=(p.kitRevision||0)+1}
   }else p.bag[t.type]+=t.n;
   s.drops.splice(s.drops.indexOf(t),1);
   event(p.x,p.y-25,'craft','+'+t.n,'#fcf9bd',p.id);return true
 }
 function stashAction(p,cmd){
   const parts=cmd.split(':');
   if(!parts.slice(1).every(v=>/^\d{1,9}$/.test(v)))return false;
   const [key,a,b,n]=parts.map(Number);
   if(parts[0]==='take')return pickup(p,s.drops.find(t=>t.id===a));
   if(parts[0]==='clearSlot'){
     if(parts.length!==2||a>=9)return false;
     cleanBelt(p)[a]=null;return true
   }
   if(parts[0]==='belt'){
     if(parts.length!==3||!owned(p,a)||b>=9)return false;
     const order=cleanBelt(p),i=order.indexOf(a);
     if(i!==-1)order[i]=order[b];
     order[b]=a;return true
   }
   if(parts[0]==='wear'){
     if(!wearable.includes(a)||!p.inventory[a]||trail.owns(p,a)&&!trail.sound(p,a))return false;
     p.unequipped??=[];
     if(equipped(p,a))p.unequipped.push(a);
     else{
       p.unequipped=p.unequipped.filter(k=>k!==a);
       const slot=sagaRules.legacy.indexOf(a);
       if(p.saga&&slot>=0)p.saga.worn[slot]=null
     }
     return true
   }
   if(s.drops.length>=240)return false;
   if(parts[0]==='toss'){
     if(!technology(a)||!p.inventory[a])return false;
     p.inventory[a]--;
     if(p.mode===a)p.mode=0;
     scatter(p,p,a,1,'gear',true);
     if(a===14&&p.dragonMail){p.gearStats[14].dragon=true;delete p.dragonMail}
     if(p.gearStats?.[a]){s.drops.at(-1).stats=p.gearStats[a];delete p.gearStats[a]}
     return true
   }
   const layout=inventoryGrid.layout(p),slot=layout[a];
   if(!slot||slot[0]!==b||!n||n>slot[1])return false;
   p.bag[b]-=n;
   if((slot[1]-=n)===0)layout[a]=null;
   p.stacks=layout;scatter(p,p,b,n,'stock',true);return true
 }

 return { yieldStock, pickup, stashAction };
}

module.exports = createStorage;
