'use strict';
// Totals stay authoritative for crafting and gathering. A layout records where
// the player put the stacks and reconciles changes made outside the backpack.
const Inventory=(()=>{
 const size=30;
 function layout(container){
   const totals=container.bag||container.store;
   const left=totals.slice();
   const cells=Array.from({length:size},(_,i)=>{
     const old=container.stacks?.[i];
     if(!old||!left[old[0]])return null;
     const type=old[0],n=Math.min(left[type],old[1]);
     left[type]-=n;
     return [type,n]
   });
   for(const [type,n] of left.entries()){
     if(!n)continue;
     const match=cells.find(x=>x?.[0]===type);
     if(match){match[1]+=n;continue}
     let open=cells.indexOf(null);
     if(open<0){
       // A newly gathered resource always fits, even after splitting every slot.
       open=cells.findIndex((a,i)=>cells.some((b,j)=>j<i&&a[0]===b[0]));
       const old=cells[open];
       cells.find(x=>x[0]===old[0])[1]+=old[1]
     }
     cells[open]=[type,n]
   }
   return cells
 }
 function move(p,chest,cmd){
   if(!/^move:\d{1,2}:(?:-1|\d{1,2}):\d{1,9}:\d{1,2}:(?:-1|\d{1,2}):\d+$/.test(cmd))return false;
   const [,src,dest,n,type,expected,id]=cmd.split(':').map(Number);
   if(!n||src===dest||src>=2*size||dest>=2*size)return false;
   const from=src>=size?chest:p,to=dest===-1?(from===p?chest:p):dest>=size?chest:p;
   if(!from||!to||((from!==p||to!==p)&&chest.id!==id))return false;
   const a=layout(from),b=from===to?a:layout(to);
   const item=a[src%size];
   if(!item||item[0]!==type||item[1]<n)return false;
   let j=dest%size;
   if(dest===-1){
     j=b.findIndex(x=>x?.[0]===type);
     if(j<0)j=b.indexOf(null);
     if(j<0)return false
   }else if((b[j]?.[0]??-1)!==expected)return false;
   const target=b[j];
   if(target&&target[0]!==type){
     if(n!==item[1])return false;
     a[src%size]=target;b[j]=item
   }else{
     b[j]=[type,(target?.[1]||0)+n];
     item[1]-=n;
     if(!item[1])a[src%size]=null
   }
   function commit(obj,slots){
     const bag=obj.bag||obj.store;
     bag.fill(0);
     for(const entry of slots)if(entry)bag[entry[0]]+=entry[1];
     obj.stacks=slots
   }
   commit(from,a);if(from!==to)commit(to,b);
   return true
 }
 function sort(container){
   container.stacks=layout({bag:container.bag||container.store})
 }
 function depositMatching(p,chest){
   let changed=false;
   for(let i=0;i<p.bag.length;i++){
     if(!p.bag[i]||!chest.store[i])continue;
     chest.store[i]+=p.bag[i];p.bag[i]=0;changed=true
   }
   if(changed){
     p.stacks=layout(p);chest.stacks=layout(chest)
   }
   return changed
 }
 const categories=[
   {name:'Zapasy',color:'#ffda88',types:[]},
   {name:'Budowa',color:'#ffc181',types:[0,1,16,17]},
   {name:'Spiżarnia',color:'#abeb92',types:[2,7,8,9,10,11,12,13,14,15,22,23,25,28,29]},
   {name:'Kuźnia',color:'#8edbff',types:[4,5,6,18,20,21,24,26]},
   {name:'Skarbiec',color:'#ffdf77',types:[3,19,27]}
 ];
 const category=b=>categories[b.group]||categories[0];
 function supply(p,chest,cost,n){
   return cost.map((v,i)=>Math.min(chest.store[i]||0,Math.max(0,v*n-(p.bag[i]||0))))
 }
 function groupPlan(p,chest){
   return category(chest).types.map(i=>p.belt?.includes(100+i)?0:p.bag[i]||0)
 }
 function transfer(p,chest,amounts,types=null){
   let total=0;
   for(const [j,n] of amounts.entries()){
     if(!n)continue;
     const i=types?types[j]:j,change=types?-n:n;
     p.bag[i]+=change;chest.store[i]-=change;total+=n
   }
   if(total){p.stacks=layout(p);chest.stacks=layout(chest)}
   return total
 }
 return {size,layout,move,sort,depositMatching,category,categories,supply,groupPlan,transfer}
})();
module.exports=Inventory;
