'use strict';
const farm = require('../farm.js');
const skills = require('../skills.js');
const { validSharks } = require('./sea-hazards.js');
const cosmetics = require('../looks.js');
const { dist } = require('./math.js');
const { trunkPoint } = require('./entities.js');

function createRestore({ R, town, sea }, { s, nodes, loadState }, { catalog, landmarks, construction, populateFrontier, journey, extra, saga }) {
 const { items, cleanBelt } = catalog;
 const { homeSite } = construction;
 const { scatterCaches, settlePassages, settleCemetery, settleHills } = landmarks;

 function restore(save) {
   loadState(save);
   if(!save.state.fleet)delete s.fleet;
   if(sea)sea.nav.validateVoyage(sea,s);
   else if(s.fleet)throw Error('Brak morza w tym świecie');
   if(!save.state.sharks)delete s.sharks;
   else if(!sea||!validSharks(sea,s.sharks))throw Error('Nieprawidłowy zapis rekinów');
   if(!save.state.wagons)delete s.wagons;
   if(!save.state.outposts){delete s.outposts;delete s.golemSpawned;R.setOutposts([])}
   journey.init();
   if(!save.state.caches)s.caches=scatterCaches();
   if(!save.state.graves)settleCemetery();
   settlePassages(save.state.passages);
   settleHills(save.state.hills);
   extra.init(save.state.plus);town.init(s,nodes);saga.init(save.state.saga);
   for(const b of s.saga?.cellars||[])farm.migrate(b.stock);
   for(const p of Object.values(s.players)){
     if(!skills.valid(p))throw Error('Nieprawidłowe umiejętności');
     if(p.boat)p.hull??=100;
     if(sea&&!sea.valid(p))throw Error('Nieprawidłowy zapis wyprawy morskiej');
     p.gearStats??={};
     if(p.cave&&!R.relief.caves[p.cave-1])delete p.cave;
     if(p.horse)farm.migrate(p.horse.store)
   }
   // Older saves scheduled mined deposits to return.
   for(const ore of Object.values(s.mined))delete ore.until;
   for(const k in s.patch)if(nodes[k]?.type==='gold')delete s.patch[k].until;
   if(R.expanded&&!save.state.biomes){populateFrontier();s.biomes=true;s.legacyGrid=true}
   for(const p of Object.values(s.players)){p.look=cosmetics.clean(p.look);farm.migrate(p.bag,true);cleanBelt(p);p.water??=0}
   for(const b of s.build)if(b.store)farm.migrate(b.store);
   // Try the four orientations in place. Never move or delete an old bed in a cramped room.
   const oldBeds=s.build.filter(b=>b.mode===24&&b.dir==null);
   for(const b of oldBeds)b.compact=true;
   for(const b of oldBeds){
     const dir=[0,1,2,3].find(d=>homeSite(b,24,b.x,b.y,s,nodes,d,b).ok);
     if(dir!=null){b.dir=dir;b.r=items[24].r;delete b.compact}
   }
   // Old saves may already have a base where a decorative log used to be.
   if(!save.state.windfalls)for(const n of nodes)if(n.type==='fallen'&&!s.patch[n.id]&&
      (s.build.some(t=>dist(t,n)<n.r+Math.max(48,t.r||0))||s.shrines.some(t=>dist(t,n)<n.r+80)||
       s.caches.some(t=>dist(t,n)<n.r+79)||Object.values(s.players).some(p=>!p.cave&&!p.deck&&dist(p,trunkPoint(n,p))<p.r+13*n.k-.01)))
     s.patch[n.id]={hp:0,cleared:true};
   for(const n of nodes)if(n.starter&&!s.patch[n.id]&&[...s.build,...s.shrines,...Object.values(s.players)].some(t=>dist(t,n)<t.r+n.r+1))
     s.patch[n.id]={hp:0,until:s.time+5};
   for(const [x,y] of s.dug)R.dig(x,y);
 }

 return restore;
}

module.exports = createRestore;
