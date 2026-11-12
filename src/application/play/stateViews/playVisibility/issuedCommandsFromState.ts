import type {
  GameState,
  PlayerSide,
} from '@classicalmoser/prevail-rules/domain';
import { playerSideLabel, unitInstanceLabel } from '@application/gameState';
import { formatCommandLabel } from './formatCommandLabel';
import { issuedOrdersFromState } from './issuedOrdersFromState';

/**
 * One command already issued this round, as the log shows it.
 * `player` is the rules side. The label and the unit names are words for the log.
 * `id` is stable for a list key: the order's place in this round's log.
 */
interface IssuedCommandView {
  id: string;
  player: PlayerSide;
  playerLabel: string;
  commandLabel: string;
  unitLabels: string[];
}

/**
 * Issued commands this round, in the order they were given.
 * An empty or missing game is an empty log.
 * Unit names come from `unitInstanceLabel`, the same words the board uses.
 */
function issuedCommandsFromState(
  state: GameState | undefined,
): IssuedCommandView[] {
  const issued = issuedOrdersFromState(state).map(({ event, units }, index) => {
    const view: IssuedCommandView = {
      id: `issue-${index}`,
      player: event.player,
      playerLabel: playerSideLabel(event.player),
      commandLabel: formatCommandLabel(event.command),
      unitLabels: units.map((unit) => {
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
