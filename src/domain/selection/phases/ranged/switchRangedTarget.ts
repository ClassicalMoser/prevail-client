import { getLegalRangedAttackSupporters } from '@classicalmoser/prevail-rules/domain';
import type {
  Coordinate,
  GameState,
  LegalPlayerChoiceOptions,
} from '@classicalmoser/prevail-rules/domain';
import type { CellClickResult } from '@selection/core/types/cellClickResult';
import type { SeatSelection } from '@selection/core/types/seatSelection';

type RangedSelection = Extract<SeatSelection, { kind: 'performRangedAttack' }>;

/** Switch target if click hits another legal target; else undefined. */
export function switchRangedTarget(args: {
  coordinate: Coordinate;
  options: Extract<
    LegalPlayerChoiceOptions,
    { choiceType: 'performRangedAttack' }
  >;
  selection: RangedSelection;
  state: GameState;
}): CellClickResult | undefined {
  const { coordinate, options, selection, state } = args;
  if (selection.attacker === undefined || selection.target === undefined) {
    return { selection };
  }
  const targets = options.targets;
  const newTarget = targets.find(
    (candidate) => candidate.placement.coordinate === coordinate,
  );
  if (
    newTarget === undefined ||
    newTarget.placement.coordinate === selection.target.placement.coordinate
  ) {
    return undefined;
  }
  const nextSupporters = getLegalRangedAttackSupporters(
    selection.attacker,
    newTarget,
    state,
  );
  return {
    selection: {
      kind: 'performRangedAttack',
      attacker: selection.attacker,
      target: newTarget,
      supporters: [],
      legalUnitCoordinates: [
        ...targets.map((u) => u.placement.coordinate),
        ...nextSupporters.map((u) => u.placement.coordinate),
      ],
    },
  };
}
