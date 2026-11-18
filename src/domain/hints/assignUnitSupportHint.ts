import type { LegalPlayerChoiceOptions } from '@classicalmoser/prevail-rules/domain';

/**
 * The support check's running total: how many units still have no place, or
 * that every unit has one. Undefined when that choice is not active.
 */
// Read by `presentSupportChoice` for the rail's detail under the support choice.
function assignUnitSupportHint(
  options: LegalPlayerChoiceOptions | undefined,
  unsupported: number,
): string | undefined {
  // Not the support check: another choice's hint speaks.
  if (options?.choiceType !== 'assignUnitSupport') {
    return undefined;
  }

  // Every unit on the board has a place (§10.4.4), so none will rout.
  if (unsupported === 0) {
    return 'Every unit supported';
  }

  // The units still without a place are the ones that rout if the check
  // ended now, so that is the number that matters.
  const noun = unsupported === 1 ? 'unit' : 'units';
  const hint = `${unsupported} ${noun} unsupported`;

  // The caller gets how many units are still exposed.
  return hint;
}

export { assignUnitSupportHint };
