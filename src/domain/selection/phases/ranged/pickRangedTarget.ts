import { getLegalRangedAttackSupporters } from '@classicalmoser/prevail-rules/domain';
import type {
  Coordinate,
  GameState,
  LegalPlayerChoiceOptions,
} from '@classicalmoser/prevail-rules/domain';
import type { CellClickResult } from '@selection/core/types/cellClickResult';
import type { SeatSelection } from '@selection/core/types/seatSelection';

type RangedSelection = Extract<SeatSelection, { kind: 'performRangedAttack' }>;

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
  if (selection.attacker === undefined) {
    return { selection };
  }
  const targets = options.targets;
  const target = targets.find(
    (candidate) => candidate.placement.coordinate === coordinate,
  );
  if (target === undefined) {
    return { selection };
  }
  const supporters = getLegalRangedAttackSupporters(
    selection.attacker,
    target,
    state,
  );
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
