import type {
  Command,
  GameState,
  IssueCommandEvent,
  PlayerSide,
  ProjectedEvent,
  UnitInstance,
} from '@classicalmoser/prevail-rules/domain';

/** One order given this round, with every unit it commands. */
interface IssuedOrder {
  /** The player who gave it. */
  player: PlayerSide;
  /** The command on the card in play that the order used (§4.3.1). */
  command: Command;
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
 * The orders given this round, in the order they were given, each with the
 * units it commands.
 *
 * An order lists every unit it commands, a line's included (§4.3.5), so each
 * is read straight from its event. A player stopping is an issueCommand with
 * no order (§4.3.3); it commands nobody and is not listed.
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
  for (const event of state.currentRoundState.events) {
    if (!isIssueCommandEvent(event)) {
      continue;
    }
    const { order } = event;

    // A stop gives no order (§4.3.3).
    if (order === null) {
      continue;
    }
    orders.push({
      player: event.player,
      command: order.command,
      units: order.selection.units,
    });
  }

  // The caller gets every order of the round, oldest first, with its units.
  return orders;
}

export { issuedOrdersFromState };
export type { IssuedOrder };
