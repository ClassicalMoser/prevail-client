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
  // Several paths can reach one placement; the player chose the ending, not the
  // path.
  const reaching = moves.filter(
    (move) =>
      move.placement.coordinate === coordinate &&
      move.placement.facing === facing,
  );
  // The path sent is the one that turns least, then steps least (§5.1, §5.2),
  // as a retreat is chosen (§9.1.3); no rule asks for it here.
  // TODO(composition): choosing which path stands for an ending is a rule-shaped decision made here. The rules list every path as a `MoveResult`; settle by asking whether prevail-rules should list one move per ending, or whether any path to the ending is acceptable and so none need be chosen.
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
