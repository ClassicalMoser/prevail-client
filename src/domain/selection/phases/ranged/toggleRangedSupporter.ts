import { getLegalRangedAttackSupporters } from '@classicalmoser/prevail-rules/domain';
import type {
  Coordinate,
  GameState,
  LegalPlayerChoiceOptionsFor,
} from '@classicalmoser/prevail-rules/domain';
import { unitKey } from '@gameState';
import type { CellClickResult } from '../../core/types/cellClickResult';
import type { SeatSelection } from '../../core/types/seatSelection';
import { switchRangedTarget } from './switchRangedTarget';

type RangedSelection = Extract<SeatSelection, { kind: 'performRangedAttack' }>;

/**
 * A click once a target is chosen: another legal target moves the aim there;
 * otherwise a legal supporter is named or released (§7.3.4). Anything else
 * leaves the draft. Called by `handleRangedCellClick`.
 */
export function switchRangedTargetOrToggleSupporter(args: {
  coordinate: Coordinate;
  options: LegalPlayerChoiceOptionsFor<'performRangedAttack'>;
  selection: RangedSelection;
  state: GameState;
}): CellClickResult {
  // A click on another legal target re-aims first.
  const switched = switchRangedTarget(args);
  if (switched !== undefined) {
    return switched;
  }

  const { coordinate, selection, state } = args;
  if (selection.shooter === undefined || selection.targetUnit === undefined) {
    return { selection };
  }

  // Only a unit that could independently make this same shot may support it
  // (§7.3.4), so the rules list who.
  const supportersLegal = getLegalRangedAttackSupporters(
    selection.shooter,
    selection.targetUnit,
    state,
  );
  const supporterHit = supportersLegal.find(
    (candidate) => candidate.placement.coordinate === coordinate,
  );
  if (supporterHit === undefined) {
    // The cell is neither a target nor a legal supporter; the draft stays.
    return { selection };
  }

  // A second click on a named supporter releases it, giving back its shot.
  const already = selection.supportingUnits.some(
    (u) => unitKey(u.unit) === unitKey(supporterHit.unit),
  );
  const supporters = already
    ? selection.supportingUnits.filter(
        (u) => unitKey(u.unit) !== unitKey(supporterHit.unit),
      )
    : [...selection.supportingUnits, supporterHit];
  // The draft with the supporter named or released.
  return {
    selection: {
      ...selection,
      supportingUnits: supporters,
    },
  };
}
