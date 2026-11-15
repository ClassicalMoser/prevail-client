import { isSameUnitInstance } from '@classicalmoser/prevail-rules/domain';
import type {
  GameState,
  IssueCommandEvent,
  ProjectedEvent,
  UnitInstance,
} from '@classicalmoser/prevail-rules/domain';

/** One order given this round, with every unit it commands. */
interface IssuedOrder {
  /** The issue-command choice as logged: who, which command, which selection. */
  event: IssueCommandEvent;
  /** Every unit that order commands: the units named, or the whole line. */
  units: UnitInstance[];
}

/**
 * True for a logged event that is an issue-command choice.
 * Other player choices and engine events are not orders.
 * Used only by `issuedOrdersFromState` to pick the orders out of the log.
 */
function isIssueCommandEvent(
  event: ProjectedEvent,
): event is IssueCommandEvent {
  // Only a player's issueCommand choice is an order (§4.3.2, §4.3.3).
  const issued =
    event.eventType === 'playerChoice' && event.choiceType === 'issueCommand';
  // The caller learns whether the event belongs in the orders list.
  return issued;
}

/**
 * The index just past a line's last unit, read from the round's commanded units.
 * A line order names only its two ends, and the board decides who stands
 * between them. The rules append that whole line to the commanded units in
 * rank order, so it runs from `from` to whichever end comes later.
 * Returns undefined when an end is not among the units from `from` on.
 * Used only by `issuedOrdersFromState`. Absence is the rules record not
 * holding the line, which the caller answers by naming the ends alone.
 */
function lineEndIndex(
  commanded: readonly UnitInstance[],
  from: number,
  ends: readonly [UnitInstance, UnitInstance],
): number | undefined {
  // Only units at or after `from` count: earlier ones belong to earlier
  // orders, and a unit is commanded once per round (§4.3.6).
  const indexOfEnd = (end: UnitInstance): number =>
    commanded.findIndex(
      (unit, index) => index >= from && isSameUnitInstance(unit, end),
    );
  const first = indexOfEnd(ends[0]);
  const second = indexOfEnd(ends[1]);
  if (first === -1 || second === -1) {
    // The record does not hold this line, so the caller cannot name its units.
    return undefined;
  }

  // The line may be named in either order (§4.3.5), so the later end closes it.
  const last = Math.max(first, second) + 1;
  // The caller gets where the next order's units begin.
  return last;
}

/**
 * The orders given this round, in the order they were given, each with the
 * units it commands.
 *
 * A units order names its units. A line order is read back from the rules'
 * own record of commanded units, so the client never works a line out itself.
 * Should that record not hold a line's ends, the order is reported with just
 * the ends it named.
 *
 * @param state - The game state, or undefined before one arrives
 * @returns The orders, empty when there is no state or none were given
 */
function issuedOrdersFromState(state: GameState | undefined): IssuedOrder[] {
  const orders: IssuedOrder[] = [];

  // No game has arrived, so no orders were given.
  if (state === undefined) {
    return orders;
  }
  const commanded = state.currentRoundState.commandedUnits;
  // Each order's units follow the previous order's in the commanded record.
  let cursor = 0;
  for (const event of state.currentRoundState.events) {
    if (!isIssueCommandEvent(event)) {
      continue;
    }
    const { selection } = event;

    // A units order names each unit (§4.3.2), so the log needs no lookup.
    if (selection.selectionType === 'units') {
      cursor += selection.units.length;
      orders.push({ event, units: selection.units });
      continue;
    }
    // A line order names two ends (§4.3.5); the units between them are what
    // the player commanded, and the log must list them all.
    const end = lineEndIndex(commanded, cursor, selection.ends);
    if (end === undefined) {
      // The record lacks the line, so the log shows the ends the player named.
      orders.push({ event, units: [...selection.ends] });
      continue;
    }
    const units = commanded.slice(cursor, end);
    cursor = end;
    orders.push({ event, units });
  }

  // The caller gets every order of the round, oldest first, with its units.
  return orders;
}

export { issuedOrdersFromState };
export type { IssuedOrder };
