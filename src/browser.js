'use strict';

// Public API consumed by the canvas and UI scripts.
const Forest = require('./world.js');
const Ruins = require('./ruins.js');

module.exports = {
  Forest, Ruins,
  Skills: require('./skills.js'),
  connect: require('./net/connection.js'),
  interpolate: require('./net/interpolate.js'),
  predictor: require('./net/predict.js'),
  makeForest: Forest.makeForest,
  makeRuins: Ruins.generate,
  Looks: require('./looks.js'),
  Inventory: require('./inventory.js'),
  Farm: require('./farm.js'),
  House: require('./house.js'),
  Combat: require('./combat.js'),
  Trail: require('./trail.js'),
  Saga: require('./saga.js'),
  Expansion: require('./expansion.js')
};
