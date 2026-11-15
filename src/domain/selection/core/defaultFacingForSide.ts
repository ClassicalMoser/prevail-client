import type {
  PlayerSide,
  UnitFacing,
} from '@classicalmoser/prevail-rules/domain';

/** Default facing into the board from each side's setup belt. */
export const defaultFacingForSide = (side: PlayerSide): UnitFacing =>
  // A unit set down by a click on its cell, with no arrow chosen, faces the
  // enemy's edge: White sits at the north and looks south, Black the reverse.
  side === 'white' ? 'south' : 'north';
