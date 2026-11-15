import { getLegalUnitsForIssueCommand } from '@classicalmoser/prevail-rules/domain';
import type {
  Command,
  Coordinate,
  GameState,
  PlayerSide,
} from '@classicalmoser/prevail-rules/domain';
import { unitKey } from '@gameState';
import type { CellClickResult } from '@selection/core/types/cellClickResult';
import type { SeatSelection } from '@selection/core/types/seatSelection';

type IssueSelection = Extract<SeatSelection, { kind: 'issueCommand' }>;

/**
 * A click on a board cell for a units order (§4.3.2): it adds the unit to the
 * order, or removes it if already picked. Called by
 * `handleIssueCommandCellClick`.
 */
export function clickIssueUnits(args: {
  coordinate: Coordinate;
  command: Command;
  player: PlayerSide;
  issueSelection: IssueSelection;
  state: GameState;
}): CellClickResult {
  const { coordinate, command, player, issueSelection, state } = args;
  // Only a unit the rules say this command may reach can be ordered (§4.3.4).
  const legal = getLegalUnitsForIssueCommand(command, player, state);
  const hit = legal.find((u) => u.placement.coordinate === coordinate);
  if (hit === undefined) {
    // The cell holds no orderable unit, so the draft stays.
    return { selection: issueSelection };
  }

  // Clicking a picked unit takes it back out of the order.
  const already = issueSelection.selected.some(
    (u) => unitKey(u.unit) === unitKey(hit.unit),
  );
  if (already) {
    // The order without that unit.
    return {
      selection: {
        ...issueSelection,
        selected: issueSelection.selected.filter(
          (u) => unitKey(u.unit) !== unitKey(hit.unit),
        ),
      },
    };
  }
  // `command.number` is a selection cap — refuse going over.
  if (issueSelection.selected.length >= command.number) {
    // The order is full (§4.3.2), so another unit is refused until one is taken
    // out.
    return { selection: issueSelection };
  }

  // The order with the unit added.
  return {
    selection: {
      ...issueSelection,
      selected: [...issueSelection.selected, hit],
    },
  };
}
