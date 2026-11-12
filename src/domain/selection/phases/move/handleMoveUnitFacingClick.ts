import { PLAYER_CHOICE_EVENT_TYPE } from '@classicalmoser/prevail-rules/domain';
import type {
  Coordinate,
  LegalPlayerChoiceOptions,
  MoveResult,
  UnitFacing,
} from '@classicalmoser/prevail-rules/domain';
import type { CellClickResult } from '@selection/core/types/cellClickResult';
import type { SeatSelection } from '@selection/core/types/seatSelection';

/** The cheapest of the moves that end on the placement, by turns then steps. */
function cheapestMoveTo(
  moves: readonly MoveResult[],
  coordinate: Coordinate,
  facing: UnitFacing,
): MoveResult | undefined {
  const reaching = moves.filter(
    (move) =>
      move.placement.coordinate === coordinate &&
      move.placement.facing === facing,
  );
  return reaching.toSorted(
    (a, b) =>
      a.flexibilityUsed - b.flexibilityUsed || a.speedUsed - b.speedUsed,
  )[0];
}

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
  const move = cheapestMoveTo(options.moves, coordinate, facing);
  if (move === undefined || options.movingUnit === null) {
    return { selection };
  }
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
