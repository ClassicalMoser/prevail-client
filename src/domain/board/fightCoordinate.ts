import { getSubstepsInProgress } from '@classicalmoser/prevail-rules/domain';
import type {
  Coordinate,
  GameState,
} from '@classicalmoser/prevail-rules/domain';

/**
 * The space where a fight is being resolved now: the melee being fought
 * (§4.4), or the space a moving unit is engaging into (§6.1). Read from the
 * rules' substeps in progress; undefined when no fight is under way.
 */
function fightCoordinate(state: GameState | undefined): Coordinate | undefined {
  // No game, no fight.
  if (state === undefined) {
    return undefined;
  }

  // The innermost fight in progress decides the space.
  for (const substep of getSubstepsInProgress(state).toReversed()) {
    if (substep.substepType === 'meleeResolution') {
      return substep.location;
    }
    // An engagement sits inside the move that started it, and the space it
    // is fought over is the one that move ends in.
    if (
      substep.substepType === 'commandResolution' &&
      substep.commandResolutionType === 'movement' &&
      substep.engagementState !== 'pending' &&
      substep.targetPlacement !== 'pending'
    ) {
      return substep.targetPlacement.coordinate;
    }
  }

  // Nothing is being fought.
  return undefined;
}

export { fightCoordinate };
