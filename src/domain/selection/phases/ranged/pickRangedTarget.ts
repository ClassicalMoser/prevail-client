import { getLegalRangedAttackSupporters } from '@classicalmoser/prevail-rules/domain';
import type {
  Coordinate,
  GameState,
  LegalPlayerChoiceOptions,
} from '@classicalmoser/prevail-rules/domain';
import type { CellClickResult } from '@selection/core/types/cellClickResult';
import type { SeatSelection } from '@selection/core/types/seatSelection';

type RangedSelection = Extract<SeatSelection, { kind: 'performRangedAttack' }>;

/**
 * The first aim: a click on a legal target stages it and lights the units that
 * could join the shot as supporters (§4.3.11 steps 3 and 4). A click on any
 * other cell leaves the draft. Called by `handleRangedCellClick`.
 */
export function pickRangedTarget(args: {
  coordinate: Coordinate;
  options: Extract<
    LegalPlayerChoiceOptions,
    { choiceType: 'performRangedAttack' }
  >;
  selection: RangedSelection;
  state: GameState;
}): CellClickResult {
  const { coordinate, options, selection, state } = args;
  // There is no shot without a shooter; the draft stays.
  if (selection.attacker === undefined) {
    return { selection };
  }

  // Only an enemy the rules listed as a legal target (§7.4.2) can be aimed at.
  const targets = options.targets;
  const target = targets.find(
    (candidate) => candidate.placement.coordinate === coordinate,
  );
  if (target === undefined) {
    // The cell is no legal target; the draft stays.
    return { selection };
  }

  // Who could join this shot depends on the target, so the rules answer it now
  // (§7.3.4).
  const supporters = getLegalRangedAttackSupporters(
    selection.attacker,
    target,
    state,
  );

  // The draft with the target set and no supporters named; targets stay lit so
  // the player can aim elsewhere.
  return {
    selection: {
      kind: 'performRangedAttack',
      attacker: selection.attacker,
      target,
      supporters: [],
      legalUnitCoordinates: [
        ...targets.map((u) => u.placement.coordinate),
        ...supporters.map((u) => u.placement.coordinate),
      ],
    },
  };
}
