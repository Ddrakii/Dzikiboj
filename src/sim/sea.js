'use strict';
const { rng, clamp, dist } = require('./math.js');
const archipelago=require('./archipelago.js');
const skills = require('../skills.js');
const { makeSwell, populateSea, rushSpeed, rushTime } = require('./sea-hazards.js');
const names = ['Wyspa Żółwia','Palmowa Zatoka','Złoty Przylądek','Wyspa Dyni','Koralowa Łacha',
  'Zatoka Rozbitków','Ptasia Wyspa','Perłowy Atol','Wyspa Szeptów','Przystań Piratów'];

function createSea(seed) {
  const random = rng(seed ^ 0x7acc918);
  const phase = random()*6.28, price = 24, limit = 5928, south = 9500;
  const shore = x => 6020 + 29*Math.sin(x*.006+phase) + 12*Math.sin(x*.017);
  const port = { x:0, y:shore(0)-39, name:'Przystań Południowa' };
  // A local ellipse gives each island a heading and aspect ratio. Sample the
  // same coast once for chart, terrain tiles, vessel collision and landing.
  const tau=Math.PI*2, samples=240;
  const radius=(t,angle)=>{
    const u=((angle%tau+tau)%tau)*samples/tau;
    const i=Math.floor(u),j=i%samples;
    return t.coast[j]+(t.coast[(j+1)%samples]-t.coast[j])*(u-i);
  };
  function outline(id,major,minor,style){
    const roll=rng(seed^(id+1)*0x35467);
    const bearing=roll()*tau, phase=roll()*tau, tilt=roll()*tau;
    const coast=[];
    const scale=.9+roll()*.18;
    for(let i=0;i<samples;i++){
      const a=i*tau/samples-bearing;
      const x=Math.cos(a)/major,y=Math.sin(a)/minor;
      const b=Math.atan2(y,x);
      const lobe=(axis,power)=>Math.pow(.5+.5*Math.cos(b-axis),power);
      let shape=1;
      if(style==='bay')shape+=.18*Math.cos(3*b+.6)-.48*lobe(1.4,6);
      if(style==='cape')shape+=.34*lobe(.35,6)-.27*lobe(-.9,10)-.16*lobe(1.65,7);
      if(style==='twin')shape+=.13*Math.cos(2*b)-.34*lobe(1.6,7)-.27*lobe(-1.6,8);
      if(style==='hook')shape+=.19*Math.sin(2*b)-.42*lobe(-1.35,6)+.22*lobe(2.6,9);
      if(style==='reef')shape+=.13*Math.sin(3*b+tilt)+.07*Math.cos(5*b);
      shape+=.094*Math.cos(3*b+phase)+.066*Math.sin(5*b+tilt)+.033*Math.cos(8*b-phase)+.018*Math.sin(13*b+phase);
      const r=scale*shape/Math.hypot(x,y);
      coast.push(Math.max(125+10*Math.sin(3*a+tilt),r));
    }
    const bound=Math.max(...coast);
    return {id,coast,bound,style,name:names[id],gold:12+Math.floor(roll()*15),ore:id%3===0?20:5};
  }
  // Place large islands first, then try a few satellites near an existing
  // coast. Reserve a navigable channel using actual shore points, not cells.
  const placed=[];
  function place(t,side){
    const edge=t.coast.map((r,i)=>({x:r*Math.cos(i*tau/samples),y:r*Math.sin(i*tau/samples)}));
    const left=Math.min(...edge.map(p=>p.x)),right=Math.max(...edge.map(p=>p.x));
    const top=Math.min(...edge.map(p=>p.y)),bottom=Math.max(...edge.map(p=>p.y));
    for(let attempt=0;attempt<400;attempt++){
      const buffer=attempt<100?360:275;
      let x=(random()-.5)*11100,y=6300+random()*2990;
      if(t.id===2){x=(random()-.5)*500;y=6920+random()*490}
      else if(side&&attempt<60)x=side*(1600+random()*3400);
      else if(t.bound<380&&attempt<32){
        const q=placed[Math.floor(random()*placed.length)],a=random()*tau;
        const d=radius(q,a)+radius(t,a+Math.PI)+buffer+random()*490;
        x=q.x+Math.cos(a)*d;y=q.y+Math.sin(a)*d;
      }
      if(x+left< -limit+165||x+right>limit-165||y+top<6340||y+bottom>south-165)continue;
      if(placed.some(q=>{
        if(dist({x,y},q)>t.bound+q.bound+buffer)return false;
        // Keep a gap even where a long headland points into another bay.
        if(Math.hypot(x-q.x,y-q.y)<radius(q,Math.atan2(y-q.y,x-q.x))+buffer)return true;
        for(let i=0;i<samples;i+=3){
          const dx=x+edge[i].x-q.x,dy=y+edge[i].y-q.y;
          if(Math.hypot(dx,dy)<radius(q,Math.atan2(dy,dx))+buffer)return true;
          for(let j=0;j<samples;j+=3){
            const u=dx-q.edge[j].x,v=dy-q.edge[j].y;
            if(u*u+v*v<buffer*buffer)return true;
          }
        }
        return false;
      }))continue;
      Object.assign(t,{x,y,edge,left:x+left,right:x+right,top:y+top,bottom:y+bottom});
      placed.push(t);return true;
    }
    return false;
  }
  const specs=[
    [2,354,264,'cape'],[7,730,520,'bay'],[5,622,367,'twin'],[9,577,340,'hook'],
    [1,510,260,'bay'],[4,500,164,'reef'],[0,315,285,'cape'],[8,320,178,'hook'],
    [3,211,194,'reef'],[6,176,145,'reef']
  ];
  const direction=random()<.5?1:-1;
  for(const [id,a,b,style] of specs){
    const t=outline(id,a,b,style);
    if(!place(t,id===7?direction:id===5?-direction:0))throw Error('Brak miejsca na wyspę');
  }
  const islands=placed.sort((a,b)=>a.id-b.id);
  for(const t of islands)delete t.edge;
  const remote=islands.slice().sort((a,b)=>dist(b,port)-dist(a,port)).slice(0,5);
  for(const t of remote)t.scroll=true;
  for(const t of islands){
    const roll=rng(seed^(t.id+1)*84321);
    t.props=[];
    for(let j=0;j<Math.ceil(t.bound/11);j++){
      const a=roll()*tau,edge=radius(t,a);
      const r=135+roll()*(edge-225);
      if(r<132||edge-r<84)continue;
      const x=t.x+Math.cos(a)*r,y=t.y+Math.sin(a)*r;
      if(t.props.some(o=>Math.hypot(o.x-x,o.y-y)<108))continue;
      t.props.push({x,y,angle:a,palm:j%3!==0,scale:j%3?.67+roll()*.45:.55});
    }
  }
  function nearest(p) {
    let best=null, gap=Infinity;
    for(const t of islands){
      if(p.x<t.left-180||p.x>t.right+180||p.y<t.top-180||p.y>t.bottom+180)continue;
      const angle=Math.atan2(p.y-t.y,p.x-t.x);
      const edge=dist(t,p)-radius(t,angle);
      if(edge<gap){best={t,angle,edge};gap=edge}
    }
    return best;
  }
  const away = p => p.y > 5960 && Math.abs(p.x)<=limit && p.y>shore(p.x);
  const coastal = p => p.y>5770 && Math.abs(p.x)<=limit && !p.deck && !p.cave;
  const beach = (p,b,offset) => {
    const r=radius(b.t,b.angle)+offset;
    p.x=b.t.x+Math.cos(b.angle)*r;
    p.y=b.t.y+Math.sin(b.angle)*r;
  };
  function move(p,dx,dy){
    if(!p.sailing){
      if(sea.barricade({x:p.x+dx,y:p.y},16)&&!sea.barricade(p,16))dx=0;
      if(sea.barricade({x:p.x+dx,y:p.y+dy},16)&&!sea.barricade(p,16))dy=0;
    }
    p.x=clamp(p.x+dx,-limit,limit);
    p.y=Math.min(south,p.y+dy);
    if(p.sailing){
      p.y=Math.max(shore(p.x)+36,p.y);
      if(dx||dy)p.course=Math.atan2(dy,dx);
    }
    const b=nearest(p);
    if(!b)return;
    if(p.sailing && b.edge<32)beach(p,b,32);
    if(!p.sailing){
      if(b.edge>-17)beach(p,b,-17);
      let pushed=false;
      for(const o of b.t.props){
        const d=dist(o,p),reach=22+(o.palm?14:18);
        if(d>0&&d<reach){
          pushed=true;
          p.x=o.x+(p.x-o.x)*reach/d;
          p.y=o.y+(p.y-o.y)*reach/d;
        }
      }
      if(pushed){
        const edge=nearest(p);
        if(edge?.edge>-17)beach(p,edge,-17);
      }
    }
  }
  function prompt(p) {
    if(p.deckRaid||p.roomSea||p.aboard||!coastal(p)||p.dead||p.sleep||p.riding||p.tram||p.cart!=null)return;
    const gap=p.y-shore(p.x);
    if(gap<=0){
      if(gap>=-110)return p.boat?['sea:launch','Wypłyń łódką']:['shipyard','Zbuduj łódkę · '+price+' drewna'];
      return;
    }
    const b=nearest(p);
    if(p.sailing){
      if(gap<120 || b?.edge<120)return ['sea:land','Przybij do brzegu'];
    }else if(b){
      if(dist(p,b.t)<104 && !p.islandLoot?.includes(b.t.id))return ['sea:chest','Otwórz skarb wyspy'];
      if(b.edge>=-100)return ['sea:launch','Wypłyń łódką'];
    }
  }
  function command(p,cmd,reward,say){
    const action=prompt(p)?.[0];
    if(p.roomSea||p.aboard)return false;
    if(cmd==='sea:repair'){
      if(!p.boat||p.sailing||p.dead||p.bag[0]<4||!(p.hull<sea.maxHull(p)))return false;
      p.bag[0]-=4;
      p.hull=Math.min(sea.maxHull(p),p.hull+40);
      return say('Naprawiono łódkę · '+p.hull+' / '+sea.maxHull(p));
    }
    if(cmd==='sea:build'){
      if(action!=='shipyard'||p.bag[0]<price)return false;
      p.bag[0]-=price;
      p.boat=true;p.hull=100;
      cmd='sea:launch';
    }else if(cmd!==action)return false;
    const b=nearest(p);
    if(cmd==='sea:chest'){
      const {id,gold,ore}=b.t;
      (p.islandLoot??=[]).push(id);
      p.bag[3]+=gold;p.bag[ore]+=2;p.bag[28]+=3;
      if(b.t.scroll)p.scrolls++;
      reward(p,45);
      return say('+'+gold+' złota · +3 dynie · +2 '+(ore===20?'mitrylu':'żelaza')+(b.t.scroll?' · zwój':''));
    }
    if(cmd==='sea:launch'){
      if(!p.boat)return false;
      if(p.moor&&away(p)&&p.moor.isle===b.t.id&&dist(p,p.moor)>148)return say('Wróć do pomostu z łodzią · F',false);
      delete p.moor;delete p.catchAt;
      if(away(p)){beach(p,b,65);p.course=b.angle}
      else {p.y=shore(p.x)+68;p.course=Math.PI/2}
      p.hull??=100;
      p.sailing=true;p.dash=0;p.block=false;p.float=null;p.beat=null;
      if(p.horse)p.horse.calledUntil=0;
      return say('W morze! · Tab otwiera mapę wysp');
    }
    if(cmd==='sea:land'){
      if(b && b.edge<120)beach(p,b,-42);
      else p.y=shore(p.x)-38;
      delete p.catchAt;delete p.sailing;delete p.course;delete p.surge;delete p.whirlAt;
      return say(away(p)?b.t.name:'Powrót na ląd');
    }
    return false;
  }
  function valid(p){
    if(p.vessel!=null&&(!Number.isInteger(p.vessel)||!sea.vessels[p.vessel]||!p.boat))return false;
    if(p.hull!==undefined&&(!p.boat||!Number.isInteger(p.hull)||p.hull<=0||p.hull>sea.maxHull(p)))return false;
    if(p.boat!==undefined && p.boat!==true)return false;
    if(p.islandLoot!==undefined && (!Array.isArray(p.islandLoot) || new Set(p.islandLoot).size!==p.islandLoot.length ||
      !p.islandLoot.every(i=>Number.isInteger(i)&&i>=0&&i<islands.length)))return false;
    if(!away(p))return !p.sailing;
    if(!p.boat||p.y>south||p.riding||p.deck||p.cave)return false;
    const b=nearest(p);
    return p.sailing===true ? Number.isFinite(p.course)&&(!b||b.edge>=0) : !!b&&b.edge<=0;
  }
  const speed=p=>sea.ship(p).speed*(skills.has(p,'sail')?1.3:1);
  const sea={ islands, port, price, limit, south, shore, radius, nearest, away, coastal, move, prompt, command, valid, speed };
  Object.assign(sea,populateSea(seed,sea),{rushSpeed,rushTime,swell:makeSwell(sea,phase)});
  return Object.assign(sea,archipelago(sea,seed),{nav:require('./maritime.js')});
}
module.exports = createSea;
