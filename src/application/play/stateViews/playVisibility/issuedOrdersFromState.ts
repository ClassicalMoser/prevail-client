import { isSameUnitInstance } from '@classicalmoser/prevail-rules/domain';
import type {
  GameState,
  IssueCommandEvent,
  ProjectedEvent,
  UnitInstance,
} from '@classicalmoser/prevail-rules/domain';

/** One order given this round, with every unit it commands. */
interface IssuedOrder {
  event: IssueCommandEvent;
  units: UnitInstance[];
}

/**
 * True for a logged event that is an issue-command choice.
 * Other player choices and engine events are not orders.
 */
function isIssueCommandEvent(
  event: ProjectedEvent,
): event is IssueCommandEvent {
  const issued =
    event.eventType === 'playerChoice' && event.choiceType === 'issueCommand';
  return issued;
}

/**
 * The index just past a line's last unit, read from the round's commanded units.
 * A line order names only its two ends, and the board decides who stands
 * between them. The rules append that whole line to the commanded units in
 * rank order, so it runs from `from` to whichever end comes later.
 * Returns undefined when an end is not among the units from `from` on.
 */
function lineEndIndex(
  commanded: readonly UnitInstance[],
  from: number,
  ends: readonly [UnitInstance, UnitInstance],
): number | undefined {
  const indexOfEnd = (end: UnitInstance): number =>
    commanded.findIndex(
      (unit, index) => index >= from && isSameUnitInstance(unit, end),
    );
  const first = indexOfEnd(ends[0]);
  const second = indexOfEnd(ends[1]);
  if (first === -1 || second === -1) {
    return undefined;
  }
  const last = Math.max(first, second) + 1;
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
    if (selection.selectionType === 'units') {
      cursor += selection.units.length;
      orders.push({ event, units: selection.units });
      continue;
    }
    const end = lineEndIndex(commanded, cursor, selection.ends);
    if (end === undefined) {
      orders.push({ event, units: [...selection.ends] });
      continue;
    }
    const units = commanded.slice(cursor, end);
    cursor = end;
    orders.push({ event, units });
  }
  return orders;
}

export { issuedOrdersFromState };
export type { IssuedOrder };
