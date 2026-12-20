'use strict';
const { dist, rng } = require('./math.js');

function createTerrain({ R, landscape, size, span, camp, inVillage, clearing }) {
 const { village, cemetery } = R;
 const { water, onBridge, trailAt, biomes } = landscape;
 const originalVillage=(p,margin)=>Math.abs(p.x-village.x)<290+margin&&Math.abs(p.y-village.y)<226+margin;
 const rads={oak:48,pine:41,rock:35,berries:33,gold:37};
 function terrain(seed){
  let rnd=rng(seed),list=[];
  function add(type,x,y,k=1){
    const r=rads[type]*k;
    list.push({type,x,y,k,r,hp:type==='berries'?3:5,id:list.length});
  }
  for(const v of [
  ['oak',-345,64,1.08],['pine',-449,108,1.1],['pine',-408,178,.79],['rock',-188,239,1.1],
  ['oak',-70,-262,1.1],['pine',-201,-254,.92],['berries',-335,-194],['rock',153,-124,1.14],
  ['berries',147,121,1.1],['pine',310,211,1.22],['oak',420,275,.89],['pine',237,284,.84],
  ['pine',282,-248,1.06],['oak',340,-304,.92],['gold',-577,-127],['oak',-572,-262],
  ['berries',-570,262],['pine',-343,361],['pine',-62,418,1.24],['rock',88,389],
  ['oak',710,92,1.12],['pine',642,181],['rock',710,-232],['berries',-87,-517]
  ]) add(...v);
  for(let i=0;i<1150;i++){
    const x=Math.floor((rnd()-.5)*3960),y=Math.floor((rnd()-.5)*3960);
    if(Math.abs(x)<770&&Math.abs(y)<438||water(x,y,82)||trailAt(x,y,47)||Math.hypot(x-cemetery.x,y-cemetery.y)<315||list.some(t=>Math.hypot(t.x-x,t.y-y)<131))continue;
    add(['oak','pine','rock','berries','pine','oak','gold','rock','pine'][Math.floor(rnd()*9)],x,y,.78+rnd()*.42)
  }
  // Keep scenery outside the rectangular burial plots and the east/west path.
  for(const n of list){
    const x=n.x-cemetery.x,y=n.y-cemetery.y;
    const margin=n.type==='oak'?102:n.type==='pine'?78:58;
    const dx=280+margin-Math.abs(x),dy=244+margin-Math.abs(y);
    if(dx<=0||dy<=0)continue;
    const pos={x:n.x,y:n.y};
    if(dx<dy)pos.x+=Math.sign(x)*dx;
    else pos.y+=Math.sign(y)*dy;
    if(list.every(other=>other===n||dist(pos,other)>130))Object.assign(n,pos)
  }
  const safe=n=>!R.inFort(n,57)&&!originalVillage(n,60)&&!water(n.x,n.y,n.r+24)&&!onBridge(n.x,n.y,n.r+24)
    &&(n.id===0||!trailAt(n.x,n.y,n.r));
  list=list.filter(safe).map((n,id)=>({...n,id}));
  // A fork in the trail can consume every starting rock. Append replacements
  // after filtering so a saved depleted node still has the same numeric id.
  for(const type of ['rock','berries']){
    if(list.some(n=>n.type===type&&Math.hypot(n.x,n.y)<500))continue;
    const offset=rnd()*Math.PI*2;
    for(let i=0;i<384;i++){
      const a=offset+i*2.39996323,d=212+i%12*24;
      const x=Math.round(Math.cos(a)*d),y=Math.round(Math.sin(a)*d);
      const n={x,y,r:rads[type]},shrineGap=Math.hypot(x+144,y-103);
      if(shrineGap<148||i<192&&shrineGap>322||!safe(n))continue;
      // Keep the original starter resource positions and IDs in pre-clearing saves.
      if(!clearing&&Math.hypot(n.x+69,n.y+135)<130)continue;
      if(dist(n,camp)<130||list.some(t=>dist(t,n)<128))continue;
      add(type,x,y);list.at(-1).starter=true;break
    }
  }
  if(clearing){
    // Legacy worlds keep the original array and numeric harvest IDs.
    list=list.filter(n=>Math.hypot(n.x,n.y)>=420+n.r).map((n,id)=>({...n,id}));
    const ring=rng(seed^0x35982);
    for(const type of ['oak','rock','berries','pine','rock','oak','berries','pine','oak','pine']){
      const start=ring()*Math.PI*2;
      for(let i=0;i<180;i++){
        const a=start+i*2.39996323,d=483+(i%7)*24;
        const x=Math.round(Math.cos(a)*d),y=Math.round(Math.sin(a)*d);
        const n={x,y,r:rads[type]};
        if(!safe(n)||Math.hypot(x+355,y-250)<155||list.some(t=>dist(n,t)<128))continue;
        add(type,x,y);break
      }
    }
  }
  if(R.expanded){
    const bins=new Map(),key=(x,y)=>Math.floor(x/160)*100+Math.floor(y/160);
    function index(n){
      const id=key(n.x,n.y);
      if(!bins.has(id))bins.set(id,[]);
      bins.get(id).push(n)
    }
    list.forEach(index);
    // Clumps leave irregular open meadows between groves.
    for(let i=0;i<190;i++){
      const a=rnd()*8100-4050,b=rnd()*8100-4050,stone=i%4===0,pine=rnd()<.48;
      const radius=stone?235:320+rnd()*320;
      for(let j=0;j<(stone?18:48);j++){
        const angle=rnd()*6.283,d=rnd()*radius;
        const x=Math.round(a+Math.cos(angle)*d),y=Math.round(b+Math.sin(angle)*d);
        if(Math.max(Math.abs(x),Math.abs(y))>4040||Math.hypot(x,y)<850)continue;
        const type=stone?(rnd()<.17?'gold':'rock'):rnd()<.09?'berries':pine===(rnd()<.8)?'pine':'oak';
        const k=.74+rnd()*(stone?.87:.5),n={x,y,r:rads[type]*k};
        if(dist(n,cemetery)<460||!safe(n))continue;
        let clear=true;
        for(let u=-1;u<=1&&clear;u++)for(let v=-1;v<=1;v++)
          if(bins.get(key(x,y)+u*100+v)?.some(t=>dist(n,t)<t.r+n.r+50)){clear=false;break}
        if(clear){add(type,x,y,k);index(list.at(-1))}
      }
    }
    // Extend the harvest list without reassigning IDs used by saved worlds.
    const outer=rng(seed^0x9ca3547);
    function plant(x,y,type,k){
      x=Math.round(x);y=Math.round(y);
      const edge=Math.max(Math.abs(x),Math.abs(y)),r=rads[type]*k;
      if(edge<4300||edge>size-100||!safe({x,y,r})||biomes.regions.some(p=>Math.hypot(p.x-x,p.y-y)<r+84))return;
      const id=key(x,y);
      for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++)
        if(bins.get(id+u*100+v)?.some(t=>Math.hypot(t.x-x,t.y-y)<t.r+r+54))return;
      add(type,x,y,k);index(list.at(-1));return true
    }
    for(const target of biomes.regions){
      let veins=0;
      for(let i=0;i<120&&veins<3;i++){
        const a=i*2.39996,d=240+outer()*430,x=target.x+d*Math.cos(a),y=target.y+d*Math.sin(a);
        if(biomes.at(x,y)===target.kind&&plant(x,y,'gold',.9+outer()*.26))veins++
      }
    }
    for(const pond of landscape.ponds){
      const n=pond.kind==='desert'?10:6;
      for(let j=0;j<n;j++){
        const a=(j+outer()*.6)*Math.PI*2/n;
        plant(pond.x+Math.cos(a)*(pond.rx+135),pond.y+Math.sin(a)*(pond.ry+135),j%4===0?'berries':pond.kind==='snow'?'pine':'oak',.79+outer()*.31)
      }
    }
    for(let i=0;i<350;i++){
      let x=outer()*11400-5700,y=(outer()>.5?1:-1)*(4290+outer()*1550);
      if(i%2)[x,y]=[y,x];
      const stone=i%5===0,kind=biomes.at(x,y);
      const count=stone?10:kind==='desert'?6:23;
      for(let j=0;j<count;j++){
        const a=outer()*6.283,d=outer()*(stone?290:510);
        const type=stone?(outer()<.2?'gold':'rock'):outer()<.14?'berries':kind==='snow'||kind==='forest'&&i%3?'pine':'oak';
        plant(x+d*Math.cos(a),y+d*Math.sin(a),type,.73+outer()*.56)
      }
    }
    // Append windfalls so saves keep their original tree, bush and ore IDs.
    const wind=rng(seed^0x929bd3);
    for(let i=0;i<1100;i++){
      const span=i<48?2500:11600;
      const x=Math.round((wind()-.5)*span),y=Math.round((wind()-.5)*span);
      const k=.88+wind()*.4,angle=wind()*Math.PI*2;
      const t={x,y,k,r:45*k,type:'fallen',hp:2,id:list.length,angle,ax:Math.cos(angle),ay:Math.sin(angle)};
      if(Math.hypot(x,y)<540||dist(t,cemetery)<470||inVillage(t,165)||!safe(t)||
         biomes.at(x,y)==='desert'||biomes.regions.some(p=>dist(p,t)<t.r+90))continue;
      let clear=true;
      for(let u=-2;u<=2&&clear;u++)for(let v=-2;v<=2;v++)
        if(bins.get(key(x,y)+u*100+v)?.some(n=>dist(t,n)<t.r+n.r+50)){clear=false;break}
      if(clear){list.push(t);index(t)}
    }
  }
  for(const n of list)n.biome=biomes.at(n.x,n.y);
  return list
 }

 return terrain;
}

module.exports = createTerrain;
