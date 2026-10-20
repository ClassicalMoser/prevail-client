import type {
  Event,
  GameState,
  IssueCommandEvent,
} from '@classicalmoser/prevail-rules/domain';
import { formatCommandLabel } from '../stateViews/playVisibility/formatCommandLabel';
import { unitKey } from '../selection';

/**
 * True for a folded event that issued a command.
 * Other choices and engine events do not mark a unit.
 */
function isIssueCommandEvent(event: Event): event is IssueCommandEvent {
  const issued =
    event.eventType === 'playerChoice' && event.choiceType === 'issueCommand';
  return issued;
}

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
  if (state === undefined) {
    return marks;
  }
  for (const event of state.currentRoundState.events) {
    if (!isIssueCommandEvent(event)) {
      continue;
    }
    const label = formatCommandLabel(event.command);
    for (const unit of event.units) {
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
