// The game state and every rule that changes it. No DOM, no canvas, no timing:
// the same sequence of actions always produces the same state, which is what
// makes the story testable under node and the screenshot poses reproducible.

import { INVENTORY_SLOTS } from './config.js';
import {
  MARO,
  WREN,
  bucketBefore,
  bucketEmpty,
  bucketFind,
  lampLit,
  lampNoWick,
  maroAfterLight,
  maroAfterTrade,
  maroGreeting,
  maroKeyHint,
  maroTrade,
  opening,
} from './dialogue.js';

export const PHASE = {
  TITLE: 'title',
  PLAY: 'play',
  ENDING: 'ending',
};

export const MARO_STAGE = {
  UNAWARE: 0, // has not told Wren about the gull yet
  TOLD: 1, // Wren knows the key is in the bucket
  TRADED: 2, // Wren has the wick
};

export function createState(seed = 1) {
  return {
    seed,
    phase: PHASE.TITLE,
    maroStage: MARO_STAGE.UNAWARE,
    hasKey: false,
    hasWick: false,
    hasOil: true, // Wren came prepared with a flask, only the wick is missing
    lampLit: false,
    line: null,
    lastAction: null,
    actions: 0,
  };
}

/** Leave the title card and start playing; a no-op once the night has begun. */
export function beginGame(state) {
  if (state.phase !== PHASE.TITLE) return state;
  state.phase = PHASE.PLAY;
  state.line = opening();
  state.lastAction = 'begin';
  return state;
}

/** R: back to the title card with a clean satchel, same seed. */
export function restartGame(state) {
  return createState(state.seed);
}

/** The item ids carried, in slot order. */
export function inventoryItems(state) {
  const owned = { key: state.hasKey, wick: state.hasWick, oil: state.hasOil };
  return INVENTORY_SLOTS.filter((slot) => owned[slot.id]).map((slot) => slot.id);
}

function say(state, line, changed, ok = true) {
  state.line = line;
  if (changed) state.actions += 1;
  return { ok, changed, line };
}

export function talkToMaro(state) {
  if (state.phase === PHASE.ENDING) {
    return say(state, maroAfterLight(), false);
  }
  if (state.maroStage === MARO_STAGE.UNAWARE) {
    state.maroStage = MARO_STAGE.TOLD;
    return say(state, maroGreeting(), true);
  }
  if (state.maroStage === MARO_STAGE.TOLD && !state.hasKey) {
    return say(state, maroKeyHint(), false);
  }
  if (state.maroStage === MARO_STAGE.TOLD && state.hasKey) {
    state.maroStage = MARO_STAGE.TRADED;
    state.hasWick = true;
    return say(state, maroTrade(), true);
  }
  return say(state, maroAfterTrade(), false);
}

export function searchBucket(state) {
  if (state.maroStage === MARO_STAGE.UNAWARE) {
    return say(state, bucketBefore(), false, false);
  }
  if (!state.hasKey) {
    state.hasKey = true;
    return say(state, bucketFind(), true);
  }
  return say(state, bucketEmpty(), false);
}

export function lightLamp(state) {
  if (state.lampLit) {
    return say(state, lampLit(), false);
  }
  if (!state.hasWick) {
    return say(state, lampNoWick(), false, false);
  }
  state.hasWick = false; // the wick goes into the lamp
  state.lampLit = true;
  state.phase = PHASE.ENDING;
  return say(state, lampLit(), true);
}

const ACTIONS = {
  maro: talkToMaro,
  bucket: searchBucket,
  lamp: lightLamp,
};

/** Click a place: on the title card the first click just begins the night. */
export function act(state, spot) {
  if (state.phase === PHASE.TITLE) {
    beginGame(state);
    return { ok: true, changed: true, line: state.line, began: true };
  }
  const run = ACTIONS[spot];
  if (!run) {
    return { ok: false, changed: false, line: { speaker: WREN, text: 'Nothing there but rain.' } };
  }
  state.lastAction = spot;
  return run(state);
}

/** Whether acting on a place would move the story forward (used for hover hints). */
export function canProgress(state, spot) {
  if (state.phase === PHASE.TITLE) return true;
  if (spot === 'maro') {
    return state.phase !== PHASE.ENDING && state.maroStage < MARO_STAGE.TRADED;
  }
  if (spot === 'bucket') {
    return state.maroStage >= MARO_STAGE.TOLD && !state.hasKey;
  }
  if (spot === 'lamp') {
    return !state.lampLit && state.hasWick;
  }
  return false;
}

/**
 * The deterministic pose behind ?shot=start|play|end. Poses set the state
 * directly rather than replaying clicks, so a screenshot never depends on
 * timing or on the animation loop having run.
 */
export function createShotState(shot, seed = 1) {
  const state = createState(seed);
  if (shot === 'start') return state;
  if (shot === 'play') {
    state.phase = PHASE.PLAY;
    state.maroStage = MARO_STAGE.TRADED;
    state.hasKey = true;
    state.hasWick = true;
    state.line = maroAfterTrade();
    state.lastAction = 'maro';
    return state;
  }
  if (shot === 'end') {
    state.phase = PHASE.ENDING;
    state.maroStage = MARO_STAGE.TRADED;
    state.hasKey = true;
    state.hasWick = false;
    state.lampLit = true;
    state.line = { speaker: MARO, text: maroAfterLight().text };
    state.lastAction = 'lamp';
    return state;
  }
  return state;
}
