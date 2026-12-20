'use strict';
const { dist, rng } = require('./math.js');

function createSession(seed, nodes, { R, clearing, legacyRoads }) {
 let random = rng(seed);
 let serial = 0;
 const rnd = () => random();
 const nextId = () => ++serial;
 const s = {seed,windfalls:true,expanded:!!R.expanded,biomes:!!R.expanded,legacyGrid:R.legacyGrid,difficulty:'normal',drops:[],clearing,roadVersion:legacyRoads?1:clearing?3:2,time:0,players:{},patch:{},build:[],mobs:[],events:[],wave:0,left:0,won:0,shrines:[],active:null,shots:[]};

 function event(x,y,type,label='',color='',to=null){
   if(type==='wood'||type==='shoot'||type==='hit'||type==='claw'){
     const point={x,y,cave:s.players[to]?.cave};
     for(const m of s.mobs)if((m.shade||m.raid||m.servant)&&R.same(m,point)&&dist(m,point)<(type==='wood'?675:540)){
       m.heard={x,y,until:s.time+5}
     }
   }
   s.events.push({x,y,type,label,color,to,cave:s.players[to]?.cave,id:nextId(),t:s.time})
 }
 function spawn(x,y,raid=false){
   const max=raid?45+s.wave*10:55;
   s.mobs.push({x,y,homeX:x,homeY:y,id:nextId(),hp:max,max,cd:0,raid,angle:3,hit:0,anger:0,r:23})
 }

 function snapshot() { return { version: 1, state: s, serial, random: random.state() }; }
 function loadState(save) {
  if(save.version!==1||save.state.seed!==s.seed||!save.state.players.solo)throw Error('Nieobsługiwany zapis');
  // Keep the state object and random function stable for every bound system.
  Object.assign(s, save.state);
  serial = save.serial;
  random = rng(save.random);
 }

 return { s, nodes, event, spawn, rnd, nextId, snapshot, loadState };
}

module.exports = createSession;
