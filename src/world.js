'use strict';
const sagaRules = require('./saga.js');
const expansion = require('./expansion.js');
const trail = require('./trail.js');
const settlement = require('./settlement.js');
const combat = require('./combat.js');
const house = require('./house.js');
const farm = require('./farm.js');
const initialRuins = require('./ruins.js');
const generateLandscape = require('./landscape.js');
const cosmetics = require('./looks.js');
const { dist, clamp, rng } = require('./sim/math.js');
const createCatalog = require('./sim/catalog.js');
const createSites = require('./sim/sites.js');
const createTerrain = require('./sim/terrain.js');
const createConstruction = require('./sim/construction.js');
const populateWorld = require('./sim/population.js');
const createLandmarks = require('./sim/landmarks.js');
const createMovement = require('./sim/movement.js');
const createStorage = require('./sim/storage.js');
const createActions = require('./sim/actions.js');
const createCommands = require('./sim/commands.js');
const createEnemies = require('./sim/enemies.js');
const createDefense = require('./sim/defense.js');
const createPlayerUpdate = require('./sim/players.js');
const createSea = require('./sim/sea.js');
const { oceanTick } = require('./sim/sea-hazards.js');
const createSession = require('./sim/session.js');
const createRestore = require('./sim/saves.js');

const createDamage = require('./sim/damage.js');
const createEnvironment = require('./sim/environment.js');

// One layout provides the same queries for rendering, previews and gameplay.
function makeForest(R, legacyRoads = false, clearing = true) {
  const size = R.expanded ? 5960 : 2080;
  const span = R.expanded ? 12000 : 4200;
  const landscape = generateLandscape(R.seed, R, legacyRoads, !clearing);
  const { river, wet, water, onBridge, crossings: bridges } = landscape;
  const camp = { x: -164, y: -78, r: 34, type: 'camp' };
  const { arena, crypt, village } = R;
  const town = settlement.layout(village);
  const { huts, merchant, inside: inVillage } = town;
  const trading = p => !p.dead && !p.cave && !p.deck && dist(p, merchant) < 127;
  const scrollPrice = 25;

  const sea = R.expanded ? createSea(R.seed) : null;
  const map = { R, sea, landscape, size, span, camp, town, inVillage, trading, scrollPrice, clearing, legacyRoads };
  const terrain = createTerrain(map);
  const sites = createSites(map);
  const catalog = createCatalog(sites.station);
  const construction = createConstruction(map, catalog);
  const { items, gear, atBench, cleanBelt, equipped, caches } = catalog;

  function fromSave(data) {
    const { seed, expanded, biomes, legacyGrid, roadVersion, clearing } = data.state;
    const layout = initialRuins.generate(seed, !!expanded, !!expanded && (!biomes || !!legacyGrid));
    const sim = makeForest(layout, (roadVersion ?? 1) === 1, !!clearing).create(seed, true);
    sim.restore(data);
    return sim;
  }

  function createNew(seed = 42, difficulty = 'normal') {
    const sim = makeForest(initialRuins.generate(seed, true)).create(seed, true);
    sim.s.difficulty = ['easy', 'hard'].includes(difficulty) ? difficulty : 'normal';
    return sim;
  }

  function create(seed = R.seed, privateLayout = false) {
    if (!privateLayout) return makeForest(initialRuins.generate(seed)).create(seed, true);

    // Every room owns its mutable state, spatial index and random stream.
    const session = createSession(seed, terrain(seed), map);
    const { s, nodes, event, spawn, rnd, snapshot } = session;
    const { lord: initialLord, populateFrontier } = populateWorld(map, session);
    let lord = initialLord;
    const movement = createMovement(map, session, () => lord);
    const { move, detour, tactics } = movement;
    const storage = createStorage(map, session, catalog);
    const landmarks = createLandmarks(map, session, caches);

    // Handlers are called during play, after the corresponding systems have initialized.
    const { reward, alarm, alertPack, hurt, damage } = createDamage(map, session, {
      tactics, equipped, yieldStock: storage.yieldStock,
      dropLoot: (mob, player) => saga.drop(mob, player) || extra.drop(mob, player),
      wear: (player, item) => journey.wear(player, item),
      dismount(player) {
        if (player.riding) journey.park(player);
        if (player.cart != null) journey.command(player, 'brake');
      }
    });

    // Order is part of the seeded world format. Do not interleave these initializers.
    const journey = trail.create({
      s, R, rng, dist, size, water, onBridge, inVillage, nodes, spawn, random: rnd,
      event, items, gear, atBench, house, damage, move, detour, reward, slots: farm.slots
    });
    journey.init();
    s.caches = landmarks.scatterCaches();
    landmarks.settlePassages();
    landmarks.settleCemetery();
    landmarks.settleHills();
    const extra = expansion.create({
      s, R, nodes, landscape, spawn, damage, hurt, rng, move, event, reward, atBench, farm, items, house
    });
    extra.init();
    town.init(s, nodes);
    const saga = sagaRules.create({
      s, R, town, house, atBench, landscape, nodes, rng, spawn, damage, hurt, event, reward, move, camp
    });
    saga.init();

    const actions = createActions(map, session, {
      catalog, sites, construction, movement, journey, saga, storage, reward, hurt
    });
    const { craft, buy } = actions;
    const intent = createCommands(map, session, {
      catalog, sites, construction, journey, extra, saga, storage, reward, craft, damage
    });
    const enemies = createEnemies(map, session, { movement, journey, extra, saga, alarm, alertPack, hurt, damage });
    const tickOcean = sea && oceanTick(sea, session, damage, landscape, reward);
    const defense = createDefense(map, session, { catalog, movement, saga, hurt, damage });
    const updatePlayers = createPlayerUpdate(map, session, {
      catalog, sites, movement, journey, saga, damage, actions, intent, petTurn: enemies.petTurn
    });
    const { updateEnvironment, finishTick } = createEnvironment(map, session, {
      sites, journey, move, reward, pickup: storage.pickup
    });

    const restoreWorld = createRestore(map, session, {
      catalog, landmarks, construction, populateFrontier, journey, extra, saga
    });
    function restore(save) {
      restoreWorld(save);
      lord = s.mobs.find(m => m.lord) || { hp: 0 };
    }

    function join(id,name){
      let n=Object.keys(s.players).length;
      const p={id,name,x:0,y:n*54,r:22,angle:.32,mode:0,cd:0,swing:0,hit:0,walk:0,hp:100,water:0,bag:farm.migrate([0,0,3,0],true),level:1,xp:0,wood:0,stone:0,built:0,kills:0,dead:0};
      p.look=cosmetics.clean();p.job=null;p.hunts=0;p.done=[];p.silk=[];p.scrolls=0;p.unlocks=[];p.inventory={};p.gearStats={};cleanBelt(p);p.shot=0;
      p.satiety=100;p.hungerTime=0;p.block=false;p.clang=0;
      combat.reset(p);p.dash=0;p.rest=0;p.heading=0;p.crown=false;p.loot=[];p.relic=false;
      if(s.expanded)sagaRules.profile(p);
      s.players[id]=p;move(p,0,0);return p
    }

    // One fixed step, shared by solo play and every server room.
    function tick(dt, inputs) {
      s.time += dt;
      extra.tick(dt);
      const players = Object.values(s.players);
      saga.tick(players);
      updateEnvironment(players, dt, inputs);
      updatePlayers(players, dt, inputs);
      if (tickOcean) tickOcean(players, dt);
      const live = players.filter(p => !p.dead && !p.cellar && !sagaRules.active(p, 4, s.time));
      defense.updateShots(dt);
      defense.updateDefenses(live, dt);
      enemies.updateEnemies(live, dt);
      enemies.separateEnemies();
      defense.updateHostileShots(live, dt);
      enemies.respawnWildlife(live);
      finishTick(players);
    }

    return { s, nodes, join, tick, craft, buy, intent, restore, snapshot, layout: R, landscape };
  }

  return {
    ...catalog, ...sites, ...construction, sea,
    createNew, create, fromSave, rng, dist, clamp, terrain, size, span,
    river, bridges, wet, onBridge, landscape, camp, arena, crypt,
    village, town, huts, merchant, inVillage, trading, scrollPrice
  };
}

module.exports = Object.assign(makeForest(initialRuins), { makeForest });
