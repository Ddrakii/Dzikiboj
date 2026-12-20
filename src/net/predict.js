'use strict';
const createMovement = require('../sim/movement.js');
const { walkSpeed } = require('../sim/players.js');

// The local avatar can start walking between snapshots. Replay only recent
// steering through the same walls and terrain as the simulation. No predicted
// position, damage or inventory change is ever sent to the server.
function predictor(forest, R, nodes) {
  const state = {};
  const { move } = createMovement({ ...forest, R }, { s: state, nodes },
    () => state.mobs.find(m => m.lord) || { hp: 0 });
  const history = [];
  let previous, age = 0;
  return function predict(frame, latest, id, u, dt, ping) {
    const p = latest.players[id], view = frame.players[id];
    if (previous !== latest) { previous = latest; age = 0; }
    else age += dt;
    if (!p || p.dead || p.sleep || p.dash || p.deck || p.cellar || p.cart != null ||
        p.aboard || p.roomSea || p.sailing || p.tram || p.riding || p.cave ||
        forest.sea?.away(p) || age > .18 || dt > .07) {
      history.length = 0;
      return;
    }
    const horizon = Math.min(.13, (ping ?? 50) / 2000 + age + .018);
    history.push({ x: u.x, y: u.y, dt });
    let span = 0, i = history.length;
    while (i && span < horizon) span += history[--i].dt;
    if (history.length > 40) {
      const drop = Math.min(i, history.length - 40);
      history.splice(0, drop);
      i -= drop;
    }
    if (!u.x && !u.y && !history.slice(i).some(h => h.x || h.y)) return;
    const target = { ...p };
    Object.assign(state, latest);
    const speed = walkSpeed(p, latest.time, forest.landscape, R, forest.equipped);
    for (let j = i; j < history.length; j++) {
      const h = history[j];
      if (!h.x && !h.y) continue;
      const seconds = h.dt - (j === i ? Math.max(0, span - horizon) : 0);
      const n = Math.max(1, Math.ceil(seconds * speed / 7));
      const step = speed * seconds / (Math.max(1, Math.hypot(h.x, h.y)) * n);
      for (let k = 0; k < n; k++) {
        move(target, h.x * step, h.y * step);
        if (!R.same(target, p)) { history.length = 0; return; }
      }
    }
    const alpha = Math.min(1, dt * 30);
    view.x += (target.x - view.x) * alpha;
    view.y += (target.y - view.y) * alpha;
  };
}

module.exports = predictor;
