import { isSameUnitInstance } from '@classicalmoser/prevail-rules/domain';
import type {
  Coordinate,
  GameState,
  LegalPlayerChoiceOptions,
} from '@classicalmoser/prevail-rules/domain';
import type { CellClickResult } from '@selection/core/types/cellClickResult';
import type { SeatSelection } from '@selection/core/types/seatSelection';
import { supportKind } from './supportKind';
import { toggleUnitOnActiveCategory } from './toggleUnitOnActiveCategory';
import { unitAtCoordinate } from './unitAtCoordinate';

/**
 * A click on a board cell while assigning unit support (§10.4.4): a unit that
 * fits the active place is given it, or taken out of it. Called by
 * `handleCellClick`.
 */
export function handleSupportCellClick(args: {
  coordinate: Coordinate;
  options: Extract<
    LegalPlayerChoiceOptions,
    { choiceType: 'assignUnitSupport' }
  >;
  selection: SeatSelection;
  state: GameState;
}): CellClickResult {
  const { coordinate, options, state } = args;
  const support = options.assignUnitSupport;
  // TODO(composition): a draft of another kind is replaced here by a hand-written copy of `initialSupportSelection`, a recovery `seatSelectionSync` already settles when options change. Settle by calling `initialSupportSelection`, or by throwing on a draft of another kind.
  const selection: Extract<SeatSelection, { kind: 'assignUnitSupport' }> =
    args.selection.kind === 'assignUnitSupport'
      ? args.selection
      : {
          kind: 'assignUnitSupport',
          activeSupport: support.categories[0]?.unitSupport,
          assignments: [],
        };

  // With no active place there is nothing for a unit to fill; the draft stays.
  const activeSupport = selection.activeSupport;
  if (activeSupport === undefined) {
    return { selection };
  }

  // The active place's category, as the rules listed it with its eligible
  // units.
  const category = support.categories.find(
    (entry) => supportKind(entry.unitSupport) === supportKind(activeSupport),
  );
  if (category === undefined) {
    return { selection };
  }

  // Only one of this player's units can be placed, so an empty space, an
  // engaged one or an enemy's does nothing.
  const spaceUnit = unitAtCoordinate(state, coordinate, support.player);
  if (spaceUnit === undefined) {
    return { selection };
  }

  // A unit fills only a place it matches (§10.4.4).
  const eligible = category.eligibleUnits.some((unit) =>
    isSameUnitInstance(unit, spaceUnit),
  );
  if (!eligible) {
    // The unit does not match the active place; the draft stays.
    return { selection };
  }

  // The draft with the unit given the place, or taken out of it if it already
  // held it.
  return toggleUnitOnActiveCategory({ selection, spaceUnit, category });
}
