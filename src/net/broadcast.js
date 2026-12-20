'use strict';
const { apply } = require('./delta.js');

function change(old, value) {
  if (old === value) return;
  if (value === undefined) return [];
  if (value === null || typeof value !== 'object') return value;
  const array = Array.isArray(value);
  if (!old || typeof old !== 'object' || array !== Array.isArray(old)) {
    return { v: JSON.parse(JSON.stringify(value)) };
  }
  let patch;
  if (array) {
    if (old.length !== value.length) patch = ['length', value.length];
    for (let i = 0; i < value.length; i++) {
      const diff = change(old[i], value[i]);
      if (diff !== undefined) (patch ||= []).push(i, diff);
    }
  } else {
    for (const k in old) {
      if (!Object.hasOwn(value, k)) (patch ||= []).push(k, []);
    }
    for (const k in value) {
      const diff = change(old[k], value[k]);
      if (diff !== undefined) (patch ||= []).push(k, diff);
    }
  }
  return patch;
}

// Keep distant monsters on the atlas, but stagger their motion updates.
// A change of identity or health always takes precedence. The simulation
// retains full precision; the rounded copy is exclusively for the network.
function project(s, previous, seq) {
  const players = Object.values(s.players);
  const mobs = s.mobs.map((m, i) => {
    const old = previous?.mobs[i];
    if (old && old.id === m.id && old.hp === m.hp && (seq + i) % 30 &&
        !players.some(p => Math.abs(m.x - p.x) < 1500 && Math.abs(m.y - p.y) < 1100)) {
      return old;
    }
    const view = { ...m };
    view.x = Math.round(m.x * 8) / 8;
    view.y = Math.round(m.y * 8) / 8;
    if (Number.isFinite(m.angle)) view.angle = Math.round(m.angle * 100) / 100;
    for (const k of ['cd', 'anger', 'hit']) {
      if (Number.isFinite(m[k])) view[k] = Math.max(0, Math.round(m[k] * 100) / 100);
    }
    return view;
  });
  const view = { ...s, mobs };
  if (s.watch) view.watch = s.watch.map((guard, i) => {
    const old = previous?.watch?.[i];
    if (old && old.id === guard.id && old.hp === guard.hp && (seq + i) % 15 &&
        !players.some(p => Math.abs(guard.x-p.x)<1500 && Math.abs(guard.y-p.y)<1100)) return old;
    return guard;
  });
  return view;
}

// One independent mirror per room. Only polling clients need multi-frame
// catch-up. Streams share the same encoded packet, even with eight peers.
function publisher() {
  let state, seq = 0, packet, snapshot;
  const history = [];
  function publish(world) {
    const patch = change(state, project(world, state, seq));
    if (patch === undefined) return;
    state = apply(state, patch);
    seq++;
    history.push(patch);
    if (history.length > 8) history.shift();
    snapshot = packet = undefined;
  }
  function encode(since, identity, lastSent) {
    if (identity) return JSON.stringify({ state, seq, ...identity });
    if (since === seq - 1 && since > 0) {
      return packet ||= JSON.stringify({ base: since, seq, changes: [history.at(-1)] });
    }
    // A slow stream needs the final positions only, even after a long pause.
    // apply() keeps previous states immutable, so one reference per peer suffices.
    if (lastSent && since > 0 && since < seq) {
      const patch = change(lastSent, state);
      return JSON.stringify({ base: since, seq, changes: patch === undefined ? [] : [patch] });
    }
    if (since > 0 && since <= seq && seq - since <= history.length) {
      return JSON.stringify({ base: since, seq, changes: history.slice(history.length - (seq - since)) });
    }
    return snapshot ||= JSON.stringify({ seq, state });
  }
  return { publish, encode, get seq() { return seq; }, get state() { return state; } };
}

module.exports = publisher;
