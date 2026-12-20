'use strict';
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');

// Project modules use literal, relative require() calls. The browser has no
// filesystem, so resolve every edge now and fail the build on a missing file.
function collectModules(entry) {
  const modules = new Map();
  function visit(id) {
    if (modules.has(id)) return;
    if (!(id === 'server.js' && id === entry) && !/^src\/[\w/-]+\.js$/.test(id)) {
      throw Error('Invalid source path ' + id);
    }
    const source = fs.readFileSync(path.join(root, id), 'utf8');
    const imports = {};
    modules.set(id, { source, imports });
    for (const match of source.matchAll(/\brequire\s*\(([^)]*)\)/g)) {
      if (id === 'server.js' && /^(['"])(?:node:[\w/]+|ws)\1$/.test(match[1])) continue;
      const literal = /^\s*(['"])(\.\.?\/[\w./-]+\.js)\1\s*$/.exec(match[1]);
      if (!literal) throw Error(id + ' has an unsupported import: ' + match[0]);
      const name = literal[2];
      const target = path.posix.join(path.posix.dirname(id), name);
      imports[name] = target;
      visit(target);
    }
  }
  visit(entry);
  return modules;
}

function bundle(entry) {
  const definitions = [];
  for (const [id, { source, imports }] of collectModules(entry)) {
    definitions.push(JSON.stringify(id) + ': [' + JSON.stringify(imports) +
      ', function(require, module, exports) {\n' + source + '\n}]');
  }
  // Keep the module cache local to the page. A module is initialized once,
  // even when several systems share the same tables or factory functions.
  return '(' + run.toString() + ')(' + JSON.stringify(entry) + ', {\n' +
    definitions.join(',\n') + '\n})';
}

function run(entry, definitions) {
  const cache = Object.create(null);
  function load(id) {
    if (!cache[id]) {
      const [imports, factory] = definitions[id];
      const module = cache[id] = { exports: {} };
      factory(name => load(imports[name]), module, module.exports);
    }
    return cache[id].exports;
  }
  return load(entry);
}

module.exports = { collectModules, bundle };
