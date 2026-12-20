'use strict';

const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const clamp=(n,a,b)=>Math.max(a,Math.min(n,b));

function rng(seed){
 const next=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 next.state=()=>seed;return next
}

module.exports = { dist, clamp, rng };
