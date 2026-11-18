import type { GameState } from '@classicalmoser/prevail-rules/domain';
import { formatCommandLabel, issuedOrdersFromState } from '@stateViews';
import { unitKey } from '@gameState';

/**
 * Units ordered this round, keyed the same way selection keys a unit.
 * The value is the command in words (`Move 2 units`).
 * The first order wins if a unit is named twice. A missing game is an empty map.
 * White and black are separate keys, because the key starts with the side.
 * Never throws and has no absent answer; no game is an empty map.
 * Read by `boardCellsMemo` and `useBotVsBotTable`, which hand it to
 * `markCommandedBoardCells` so the board shows who has been ordered.
 */
function commandedUnitsFromState(
  state?: GameState,
): ReadonlyMap<string, string> {
  const marks = new Map<string, string>();

  // Each order's command is shown on the units it commands (§4.3.8), so the
  // player can see which units have acted and by what order.
  for (const { order } of issuedOrdersFromState(state)) {
    // A stop gives no order and commands nobody (§4.3.3).
    if (order === null) {
      continue;
    }
    const label = formatCommandLabel(order.command);
    for (const unit of order.selection.units) {
      const key = unitKey(unit);

      // A unit is commanded once per round (§4.3.6), so a second naming is
      // not an order; the first stays.
      // TODO(composition): the rules never let a unit appear twice, so this guard only covers a fault in the record; DESIGN says a fault is loud. Settle by deciding whether to throw or to keep the first as a convenience.
      if (marks.has(key)) {
        continue;
      }
      marks.set(key, label);
    }
  }

  // The caller gets one command phrase per ordered unit this round.
  return marks;
}

export { commandedUnitsFromState };
