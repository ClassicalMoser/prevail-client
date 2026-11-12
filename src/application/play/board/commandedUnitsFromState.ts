import type { GameState } from '@classicalmoser/prevail-rules/domain';
import { formatCommandLabel } from '../stateViews/playVisibility/formatCommandLabel';
import { issuedOrdersFromState } from '../stateViews/playVisibility/issuedOrdersFromState';
import { unitKey } from '../selection';

/**
 * Units ordered this round, keyed the same way selection keys a unit.
 * The value is the command in words (`Move 2 units`).
 * The first order wins if a unit is named twice. A missing game is an empty map.
 * White and black are separate keys, because the key starts with the side.
 */
function commandedUnitsFromState(
  state?: GameState,
): ReadonlyMap<string, string> {
  const marks = new Map<string, string>();
  for (const { event, units } of issuedOrdersFromState(state)) {
    const label = formatCommandLabel(event.command);
    for (const unit of units) {
      const key = unitKey(unit);
      if (marks.has(key)) {
        continue;
      }
      marks.set(key, label);
    }
  }
  return marks;
}

export { commandedUnitsFromState };
