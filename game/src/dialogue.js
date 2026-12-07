// Maro's lines. He remembers what you have done, and says so.

export const GULL_LINE =
  'The lamp is out and the tide boat is standing off the mole. A gull took my brass key this morning — dropped it in the bait bucket, bold as a landlord.';

export const KEY_LINE =
  'You found it. Now hear me: the spare wick stays in my chest until the lamp is lit... no. A bargain is a bargain. Take it, and light us up.';

export const WICK_LINE =
  'You have the wick. The lamp is up the stairs, past the gull-wire. Go on, before the swell turns.';

export const LIT_LINE =
  'There. That is the light my father kept. The tide boat will come in easy now, and the whole pier will pretend it was never afraid.';

export const SECOND_CLICK_LINE =
  'Still here? The bucket is right there. Unless you would rather talk about the weather and the price of mackerel.';

export function maroLine(state) {
  if (state.lampLit) return LIT_LINE;
  if (state.inventory.wick) return WICK_LINE;
  if (state.inventory.key) return KEY_LINE;
  if (state.maroGreeted) return SECOND_CLICK_LINE;
  return GULL_LINE;
}

export function maroGreeting() {
  return GULL_LINE;
}
