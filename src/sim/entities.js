'use strict';
const { clamp } = require('./math.js');

// The collision shape of a fallen tree is a short segment with rounded ends.
function trunkPoint(t,p){
 const u=clamp((p.x-t.x)*t.ax+(p.y-t.y)*t.ay,-32*t.k,32*t.k);
 return {x:t.x+t.ax*u,y:t.y+t.ay*u,r:13*t.k}
}

const prey=m=>m.species==='deer'||m.species==='hare';

module.exports = { trunkPoint, prey };
