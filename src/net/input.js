'use strict';
const { clamp } = require('../sim/math.js');

// The latest movement wins. A single press survives later packets until the
// next tick consumes it. Attacks belong only to the weapon used to aim.
const presses = ['buy', 'eat', 'raid', 'dodge', 'use'];

function mergeInput(input, previous = {}, items) {
  if (!input || ![input.x, input.y, input.a].every(Number.isFinite) ||
      !Number.isInteger(input.mode) || !items[input.mode]) return null;

  const merged = {
    x: clamp(input.x, -1, 1),
    y: clamp(input.y, -1, 1),
    a: input.a,
    mode: input.mode,
    fire: !!input.fire,
    block: !!input.block,
    learn: Number.isInteger(input.learn) ? input.learn : previous.learn,
    craft: Number.isInteger(input.craft) ? input.craft : previous.craft,
    intent: typeof input.intent === 'string' && input.intent.length <= 60
      ? input.intent : previous.intent,
    tap: !!(input.tap || (previous.tap && input.mode === previous.mode))
  };
  for (const key of presses) merged[key] = !!(input[key] || previous[key]);
  return merged;
}

function hasPending(input) {
  return !!(input.tap || input.intent || input.learn != null || input.craft != null ||
    presses.some(key => input[key]));
}

function markSent(input) {
  input.intent = input.learn = input.craft = null;
  input.tap = false;
  for (const key of presses) input[key] = false;
}

module.exports = { mergeInput, hasPending, markSent };
