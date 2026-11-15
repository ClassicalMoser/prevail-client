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
// TODO(composition): the draft built here is the same as in `pickRangedTarget` (new target, no supporters, targets plus its legal supporters lit); only the guards differ. Settle by one function both call.
// TODO(misleading): the header says "else undefined", but the branch for a missing shooter or target answers a result that leaves the draft; callers cannot tell that apart from a switch. That branch cannot be reached from `switchRangedTargetOrToggleSupporter`, which has already checked both.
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
  // A switch needs a shooter and a target to leave; the draft stays.
  if (selection.attacker === undefined || selection.target === undefined) {
    return { selection };
  }

  // The click must land on another legal target (§7.4.2).
  const targets = options.targets;
  const newTarget = targets.find(
    (candidate) => candidate.placement.coordinate === coordinate,
  );
  if (
    newTarget === undefined ||
    newTarget.placement.coordinate === selection.target.placement.coordinate
  ) {
    // Not a different target, so the click is for the caller to read as a
    // supporter.
    return undefined;
  }

  // Supporters depend on the target, so the rules answer for the new one
  // (§7.3.4).
  const nextSupporters = getLegalRangedAttackSupporters(
    selection.attacker,
    newTarget,
    state,
  );

  // The draft aimed at the new target; supporters named for the old one are
  // dropped, as they may not be able to shoot this one.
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
