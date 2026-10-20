import type {
  Event,
  GameState,
  IssueCommandEvent,
  PlayerSide,
} from '@classicalmoser/prevail-rules/domain';
import { playerSideLabel, unitInstanceLabel } from '@application/gameState';
import { formatCommandLabel } from './formatCommandLabel';

/**
 * One command already issued this round, as the log shows it.
 * `player` is the rules side. The label and the unit names are words for the log.
 * `id` is stable for a list key: event number plus index, because one event number
 * can appear beside another in the same folded list.
 */
interface IssuedCommandView {
  id: string;
  player: PlayerSide;
  playerLabel: string;
  commandLabel: string;
  unitLabels: string[];
}

/**
 * True for a folded event that is an issue-command choice.
 * Other player choices and engine events are not rows in the issued log.
 */
function isIssueCommandEvent(event: Event): event is IssueCommandEvent {
  const issued =
    event.eventType === 'playerChoice' && event.choiceType === 'issueCommand';
  return issued;
}

/**
 * Issued commands this round, in fold order.
 * Read from `currentRoundState.events`. An empty or missing game is an empty log.
 * Unit names come from `unitInstanceLabel`, the same words the board uses.
 */
function issuedCommandsFromState(
  state: GameState | undefined,
): IssuedCommandView[] {
  if (state === undefined) {
    const none: IssuedCommandView[] = [];
    return none;
  }
  const issued = state.currentRoundState.events
    .filter(isIssueCommandEvent)
    .map((event, index) => {
      const view: IssuedCommandView = {
        id: `issue-${event.eventNumber}-${index}`,
        player: event.player,
        playerLabel: playerSideLabel(event.player),
        commandLabel: formatCommandLabel(event.command),
        unitLabels: event.units.map((unit) => {
          const label = unitInstanceLabel(unit);
          return label;
        }),
      };
      return view;
    });
  return issued;
}

export { issuedCommandsFromState };
export type { IssuedCommandView };
