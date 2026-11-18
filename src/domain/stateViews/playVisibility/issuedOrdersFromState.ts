import type {
  GameState,
  IssueCommandEvent,
  ProjectedEvent,
} from '@classicalmoser/prevail-rules/domain';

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
 * The issue-command choices made this round, in the order they were made, as
 * the rules logged them. A stop is one with no order (§4.3.3); an order lists
 * every unit it commands, a line's included (§4.3.5).
 *
 * @param state - The game state, or undefined before one arrives
 * @returns The choices, empty when there is no state or none were made
 */
function issuedOrdersFromState(
  state: GameState | undefined,
): IssueCommandEvent[] {
  // No game has arrived, so no orders were given.
  if (state === undefined) {
    return [];
  }

  // The caller gets every issue-command choice of the round, oldest first.
  const issued: IssueCommandEvent[] = [];
  for (const event of state.currentRoundState.events) {
    if (isIssueCommandEvent(event)) {
      issued.push(event);
    }
  }
  return issued;
}

export { issuedOrdersFromState };
