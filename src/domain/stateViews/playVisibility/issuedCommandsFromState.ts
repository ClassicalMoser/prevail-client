import type {
  GameState,
  PlayerSide,
} from '@classicalmoser/prevail-rules/domain';
import { playerSideLabel, unitInstanceLabel } from '@gameState';
import { formatCommandLabel } from './formatCommandLabel';
import { issuedOrdersFromState } from './issuedOrdersFromState';

/**
 * One command already issued this round, as the log shows it.
 * `player` is the rules side. The label and the unit names are words for the log.
 * `id` is stable for a list key: the order's place in this round's log.
 */
interface IssuedCommandView {
  /** A stable list key: this order's place in the round's log. */
  id: string;
  /** The side that gave the order. */
  player: PlayerSide;
  /** The side in words for the log. */
  playerLabel: string;
  /** The command given, from `formatCommandLabel`. */
  commandLabel: string;
  /** Every unit the order commands (§4.3.8: only these get the modifiers). */
  unitLabels: string[];
}

/**
 * Issued commands this round, in the order they were given.
 * An empty or missing game is an empty log.
 * Unit names come from `unitInstanceLabel`, the same words the board uses.
 * Never throws and has no absent answer: no game and no orders both give [].
 * Read by `cardTableMemo` for the issued-command log.
 */
function issuedCommandsFromState(
  state: GameState | undefined,
): IssuedCommandView[] {
  // The log lists orders as given, one row each, so the player can follow
  // what each side commanded this round (§4.3.9).
  // A stop gives no order (§4.3.3), so it is not listed.
  const issued = issuedOrdersFromState(state).flatMap(({ player, order }) =>
    order === null ? [] : [{ player, order }],
  );
  const views = issued.map(({ player, order }, index) => {
    const view: IssuedCommandView = {
      id: `issue-${index}`,
      player,
      playerLabel: playerSideLabel(player),
      commandLabel: formatCommandLabel(order.command),
      unitLabels: order.selection.units.map((unit) => {
        const label = unitInstanceLabel(unit);
        return label;
      }),
    };
    return view;
  });
  // The caller gets the round's orders, oldest first, ready to list.
  return views;
}

export { issuedCommandsFromState };
export type { IssuedCommandView };
