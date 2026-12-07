// The whole game state, the inventory rules, and the lines that answer a click.

import { LAYOUT, HOTSPOTS } from './config.js';
import { maroLine } from './dialogue.js';

export const WORLD = {
  PHASE_INTRO: 'intro',
  PHASE_PLAY: 'play',
  PHASE_END: 'ending'
};

export function createState() {
  return {
    phase: WORLD.PHASE_INTRO,
    time: 0,
    seed: 1,
    wren: {
      x: LAYOUT.wrenStart.x,
      y: LAYOUT.wrenStart.y,
      targetX: LAYOUT.wrenStart.x,
      walking: false,
      facing: 1,
      step: 0
    },
    inventory: { key: false, wick: false, lamp: false },
    held: null,
    lampLit: false,
    toldAboutGull: false,
    maroGreeted: false,
    bucketDug: false,
    maroLine: null,
    hover: null,
    log: [],
    flash: 0,
    pendingWalk: null,
    endTimer: 0
  };
}

export function hasWick(state) {
  return state.inventory.wick === true;
}

export function hasKey(state) {
  return state.inventory.key === true;
}

function say(state, speaker, text) {
  state.line = { speaker, text, at: state.time };
  state.log.push(text);
  if (state.log.length > 6) state.log.shift();
}

export function sayNarration(state, text) {
  say(state, 'Wren', text);
}

export function walkTo(state, hotspotId, then) {
  const spot = HOTSPOTS.find((h) => h.id === hotspotId);
  if (!spot) return;
  state.wren.targetX = spot.walkTo;
  state.wren.walking = true;
  state.pendingWalk = { hotspotId, then };
}

export function begin(state) {
  state.phase = WORLD.PHASE_PLAY;
  say(state, 'Narration', 'The lamp is out, and the tide boat waits beyond the mole.');
}

// Click on one of the three usable places.
export function useHotspot(state, hotspotId) {
  if (state.phase !== WORLD.PHASE_PLAY) return;
  const spot = HOTSPOTS.find((h) => h.id === hotspotId);
  if (!spot) return;
  // Wren walks over first; the answer lands when he gets there.
  walkTo(state, hotspotId, () => resolveHotspot(state, hotspotId));
}

export function resolveHotspot(state, hotspotId) {
  if (hotspotId === 'maro') return talkToMaro(state);
  if (hotspotId === 'bucket') return digBucket(state);
  if (hotspotId === 'lamp') return tryLamp(state);
}

export function talkToMaro(state) {
  const line = maroLine(state);
  state.maroGreeted = true;
  if (hasKey(state) && !hasWick(state)) {
    state.inventory.wick = true;
    state.flash = 1;
    say(state, 'Maro', 'That is my key, all right. A bargain is a bargain — here is the spare wick. Mind it stays dry.');
    return;
  }
  say(state, 'Maro', line);
  if (!state.toldAboutGull && !hasKey(state)) state.toldAboutGull = true;
}

export function digBucket(state) {
  if (state.bucketDug || hasKey(state)) {
    say(state, 'Wren', 'Nothing left in there but fish heads and rain.');
    return;
  }
  if (!state.toldAboutGull) {
    say(state, 'Wren', 'Something glints under the fish heads. Best ask Maro first.');
    return;
  }
  state.bucketDug = true;
  state.inventory.key = true;
  state.flash = 1;
  say(state, 'Wren', 'A brass key, cold as the harbour. Maro will want to see this.');
}

export function tryLamp(state) {
  if (state.lampLit) {
    say(state, 'Wren', 'The lamp is lit. The tide boat can find its way in now.');
    return;
  }
  if (!hasWick(state)) {
    say(state, 'Wren', 'The lamp is dry. It needs a wick.');
    return;
  }
  state.lampLit = true;
  state.phase = WORLD.PHASE_END;
  state.flash = 1.6;
  state.endTimer = 0;
  say(state, 'Narration', 'The wick catches. Light runs out over the water, and the tide turns toward it.');
}

export function selectItem(state, itemId) {
  state.held = state.held === itemId ? null : itemId;
}

export function tick(state, dt) {
  state.time += dt;
  const wren = state.wren;
  const dx = wren.targetX - wren.x;
  if (Math.abs(dx) > 1.5) {
    const speed = 150 * dt;
    wren.x += Math.sign(dx) * Math.min(Math.abs(dx), speed);
    wren.facing = Math.sign(dx) || wren.facing;
    wren.walking = true;
    wren.step += dt * 9;
  } else {
    wren.x = wren.targetX;
    wren.walking = false;
    wren.step = 0;
    if (state.pendingWalk) {
      const pending = state.pendingWalk;
      state.pendingWalk = null;
      if (pending.then) pending.then();
    }
  }
  if (state.flash > 0) state.flash = Math.max(0, state.flash - dt * 0.9);
  if (state.phase === WORLD.PHASE_END) state.endTimer += dt;
}
