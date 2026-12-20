'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { collectModules, bundle } = require('./scripts/modules.js');

const read = name => fs.readFileSync(path.join(__dirname, 'src', name), 'utf8');
// These presentation scripts still share the page's lexical scope.
const views = [
  'combat-art.js', 'art.js', 'style-art.js', 'biome-art.js',
  'hill-art.js', 'expansion-art.js', 'expansion-ui.js', 'farm-art.js',
  'base.js', 'cemetery.js', 'fortress.js', 'village.js',
  'wild.js', 'trail-art.js', 'trail-ui.js', 'scene.js',
  'journal.js', 'atlas.js', 'navigation.js', 'team.js',
  'seals.js', 'expedition.js', 'backpack.js', 'outfit.js',
  'workshop.js', 'farm-ui.js', 'home-ui.js', 'guide.js',
  'worlds.js', 'wardrobe.js', 'acorn-shop.js', 'saga-art.js',
  'saga-ui.js', 'sea-art.js', 'ocean-art.js', 'archipelago-art.js', 'harbour-ui.js', 'voyage-ui.js', 'client.js',
];

function serverFiles() {
  return ['Dzikoboj.html', ...collectModules('server.js').keys()];
}

function browserSource() {
  return `"use strict";
const gameAPI = ${bundle('src/browser.js')};
let { Forest, Ruins } = gameAPI;
const { makeForest, makeRuins, Looks, Inventory, Farm, House, Combat, Trail, Saga, Expansion } = gameAPI;
`;
}

function buildHTML() {
  const page = read('page.html');
  const marker = '/* GAME */';
  if (page.split(marker).length !== 2) throw Error('Expected one game script placeholder');
  const source = [browserSource(), ...views.map(read)].join('\n');
  new Function(source); // Parse before replacing the playable file.
  return page.replace(marker, () => source);
}

if (require.main === module) {
  const html = buildHTML();
  fs.writeFileSync(path.join(__dirname, 'Dzikoboj.html'), html);
  console.log('Dzikoboj.html', Buffer.byteLength(html), 'B');
}

module.exports = { serverFiles, browserSource, buildHTML };
