// Every spoken line in The Tide Lamp. Pure functions of the game state, so the
// story can be exercised without a canvas. Each returns { speaker, text }.

export const WREN = 'Wren';
export const MARO = 'Maro';
export const LAMP = 'The lamp';
export const NARRATOR = '';

const line = (speaker, text) => ({ speaker, text });

export function opening() {
  return line(
    WREN,
    'Rain on the pier and not one light on the water. Maro still has his lanterns burning, at least.',
  );
}

export function maroGreeting() {
  return line(
    MARO,
    'Wren! Out in this weather? ... Ah. You saw the lamp, then. A gull took my brass key this morning - dropped it straight in your bait bucket, bold as a landlord. I watched it happen and did nothing. I am a fishmonger, not a policeman.',
  );
}

export function maroKeyHint() {
  return line(
    MARO,
    'The gull dropped it in the bucket, Wren. Have a look before the tide takes it.',
  );
}

export function maroTrade() {
  return line(
    MARO,
    'That is the one! Brass, and a gull-tooth mark on the bow. Here - a spare dry wick for your trouble. Mind the glass up there; the lamp has been cold a week.',
  );
}

export function maroAfterTrade() {
  return line(
    MARO,
    'Go on, light it. The stairs are slippery and the harbour is darker than it looks.',
  );
}

export function maroAfterLight() {
  return line(
    MARO,
    'There she is. Half the harbour just breathed out at once. Come back for a kipper when you are dry.',
  );
}

export function bucketBefore() {
  return line(
    WREN,
    'Bait, rainwater, and something skittering at the bottom. Whatever is in there, Maro would know.',
  );
}

export function bucketFind() {
  return line(
    WREN,
    'There it is - brass, cold, a gull-tooth mark on the bow. The key.',
  );
}

export function bucketEmpty() {
  return line(WREN, 'Only old bait and a floating cork now.');
}

export function lampNoWick() {
  return line(
    WREN,
    'The wick is burned down to the socket. Maro keeps spares behind the stall.',
  );
}

export function lampLit() {
  return line(
    WREN,
    'The wick catches. Light climbs the glass and spills out across the water.',
  );
}

export function titlePremise() {
  return 'A rainy night on the harbour pier. The lighthouse has gone dark, and Maro the fishmonger knows more than he lets on.';
}

export function endingLine() {
  return 'Out past the breakwater, a boat turns for home.';
}
