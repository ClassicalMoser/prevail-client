import {
  getSmallestMovePerEnding,
  isSamePlacement,
  PLAYER_CHOICE_EVENT_TYPE,
} from '@classicalmoser/prevail-rules/domain';
import type {
  Coordinate,
  LegalPlayerChoiceOptions,
  UnitFacing,
} from '@classicalmoser/prevail-rules/domain';
import type { CellClickResult } from '../../core/types/cellClickResult';
import type { SeatSelection } from '../../core/types/seatSelection';

/**
 * Submit a move by choosing a facing on a legal ending. The event carries the
 * path that reaches it (§4.3.10 step 3); the unit and its card were named before.
 * The commander rides only if the player chose to bring it (the rail offers
 * that when it stands in the unit's space).
 */
export function handleMoveUnitFacingClick(args: {
  coordinate: Coordinate;
  facing: UnitFacing;
  options: Extract<LegalPlayerChoiceOptions, { choiceType: 'moveUnit' }>;
  selection: SeatSelection;
}): CellClickResult {
  const { coordinate, facing, options, selection } = args;
  // Several paths may reach one ending. The player chose the ending, not the
  // path, so the move sent is the rules' smallest way there, as a bot sends.
  const move = getSmallestMovePerEnding(options.moves).find(({ placement }) =>
    isSamePlacement(placement, { coordinate, facing }),
  );

  // The arrow must name an ending the rules listed, and there must be a unit
  // moving; otherwise the click does nothing.
  if (move === undefined || options.movingUnit === null) {
    return { selection };
  }

  // The arrow is the whole choice, so it sends the move: the path to that
  // ending, and whether the commander rides (§4.3.10).
  return {
    selection,
    submit: {
      eventType: PLAYER_CHOICE_EVENT_TYPE,
      choiceType: 'moveUnit',
      player: options.movingUnit.unit.playerSide,
      path: [...move.path],
      moveCommander: selection.kind === 'moveUnit' && selection.bringCommander,
    },
  };
}
