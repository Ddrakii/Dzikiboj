'use strict';

// Patches are alternating keys and changes. Scalars replace a value, {v:...}
// installs a whole subtree and [] deletes a key. Never mutate a rendered frame.
function apply(base, patch) {
  if (patch === null || typeof patch !== 'object') return patch;
  if (!Array.isArray(patch)) return patch.v;
  const copy = Array.isArray(base) ? base.slice() : { ...base };
  for (let i = 0; i < patch.length; i += 2) {
    const key = patch[i], value = patch[i + 1];
    if (key === '__proto__') continue;
    if (Array.isArray(value) && !value.length) delete copy[key];
    else copy[key] = apply(base[key], value);
  }
  return copy;
}

// A receiver can miss a frame under backpressure. Only apply a contiguous
// sequence; otherwise ask for a fresh baseline rather than mixing two worlds.
function receiver() {
  let state, seq = 0;
  return {
    get seq() { return seq; },
    read(message) {
      if (message.state) {
        state = message.state;
        seq = message.seq || 0;
        return state;
      }
      if (!state || message.base !== seq || !Array.isArray(message.changes)) return null;
      for (const patch of message.changes) state = apply(state, patch);
      seq = message.seq;
      return state;
    }
  };
}

module.exports = { apply, receiver };
