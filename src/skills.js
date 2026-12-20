'use strict';

// Each path starts with one foundation and splits into two independent perks.
const paths = [
  { name:'Wojownik', color:'#ff916a', icon:'blade', nodes:[
    ['force','Silny cios','+4 do obrażeń w zwarciu'],
    ['tempo','Rytm walki','Cios w rytmie zadaje dodatkowe 25% obrażeń bazowych'],
    ['evade','Lekki krok','Unik odnawia się o 20% szybciej']
  ] },
  { name:'Łowca', color:'#b0e278', icon:'bow', nodes:[
    ['aim','Celne oko','+5 do obrażeń pocisków'],
    ['reload','Szybkie ręce','O 20% krótsza przerwa między strzałami'],
    ['range','Daleki strzał','+30% zasięgu broni dystansowej']
  ] },
  { name:'Obrońca', color:'#8ad6ff', icon:'shield', nodes:[
    ['guard','Hart ciała','O 10% mniej otrzymywanych obrażeń w walce'],
    ['counter','Riposta','Kontratak zadaje 2,5× zamiast 2× obrażeń'],
    ['rest','Ciepło ognia','Ognisko leczy o 50% szybciej']
  ] },
  { name:'Rzemieślnik', color:'#ffcf69', icon:'hammer', nodes:[
    ['wood','Drwal','+2 drewna przy rąbaniu drzew sprawną bronią'],
    ['stone','Kamieniarz','+1 kamienia przy wydobyciu ze skały'],
    ['repair','Złota rączka','Młotek naprawia o 50% więcej za uderzenie']
  ] },
  { name:'Survivalowiec', color:'#7ae4cc', icon:'leaf', nodes:[
    ['ration','Żelazny zapas','Sytość spada co 5 sekund zamiast co 4'],
    ['harvest','Urodzaj','+2 plony przy każdym zbiorze z grządki'],
    ['sail','Wilk morski','Łódka płynie o 30% szybciej']
  ] }
];
const nodes = new Map();
for (const path of paths) {
  path.nodes = path.nodes.map(([key, name, effect], i) => {
    const node = { key, name, effect, parent: i ? path.nodes[0][0] : null };
    nodes.set(key, node);
    return node;
  });
}
const has = (p, key) => p.skills?.includes(key) === true;
const points = p => Math.max(0, p.level - 1 - (p.skills?.length || 0));
function valid(p) {
  if (p.skills === undefined) return true;
  return Array.isArray(p.skills) && p.skills.length <= p.level - 1 &&
    new Set(p.skills).size === p.skills.length && p.skills.every(key => {
      const node = nodes.get(key);
      return node && (!node.parent || has(p, node.parent));
    });
}
function learn(p, key) {
  const node = nodes.get(key);
  if (!node || has(p,key) || !points(p) || (node.parent && !has(p,node.parent))) return false;
  (p.skills ??= []).push(key);
  return node;
}
const repair = (p, item) => Math.round(item.repair * (has(p,'repair') ? 1.5 : 1));
module.exports = { paths, has, points, valid, learn, repair };
