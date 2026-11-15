import type { LegalPlayerChoiceOptions } from '@classicalmoser/prevail-rules/domain';
import type { SeatSelection } from '@selection';

/** Copy for assign-unit-support, or undefined when that choice is not active. */
// Read by `presentSupportChoice` for the rail's detail under the support choice.
function assignUnitSupportHint(
  options: LegalPlayerChoiceOptions | undefined,
  selection: SeatSelection,
): string | undefined {
  // Not the support check: another choice's hint speaks.
  if (options?.choiceType !== 'assignUnitSupport') {
    return undefined;
  }

  // After a rally, the player's cards must account for the units on the
  // board (§10.4): this counts the units already given a card's support.
  const covered =
    selection.kind === 'assignUnitSupport'
      ? selection.assignments.reduce((n, a) => n + a.units.length, 0)
      : 0;

  // Each card offers a number of places (its support count); the sum is what
  // the player has to fill.
  const slots = options.assignUnitSupport.categories.reduce(
    (n, category) => n + category.unitSupport.count,
    0,
  );
  const hint = `Support ${covered} of ${slots}`;
  // The caller gets how far the player has got in covering their units.
  return hint;
}

export { assignUnitSupportHint };
