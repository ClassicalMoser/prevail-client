import {
  getLegalLinesToOrder,
  getLegalUnitsToOrder,
} from '@classicalmoser/prevail-rules/domain';
import type {
  GameState,
  LegalLine,
  OpenChoice,
  PlayerSide,
  UnitInstance,
} from '@classicalmoser/prevail-rules/domain';
import type { IssueSelection } from './issueSelection';

/**
 * The units a units command may still take after the draft's picks, and
 * whether the player may stop there (§4.3.2). Asked of the rules each time,
 * never stored in the draft.
 */
function openUnits(
  selection: IssueSelection,
  player: PlayerSide,
  state: GameState,
): OpenChoice<UnitInstance> {
  // The rules read the picks by who they are, not where they stand.
  const chosen = selection.units.map((entry) => entry.unit);
  const open = getLegalUnitsToOrder(selection.command, player, state, chosen);
  return open;
}

/**
 * The lines a lines command may still take after the draft's lines, and
 * whether the player may stop there (§4.3.3). A line half picked is not yet
 * one of them. Asked of the rules each time, never stored in the draft.
 */
function openLines(
  selection: IssueSelection,
  player: PlayerSide,
  state: GameState,
): OpenChoice<LegalLine> {
  // The rules read each line by who is in it, not where they stand.
  const chosen = selection.lines.map((line) => line.map((entry) => entry.unit));
  const open = getLegalLinesToOrder(selection.command, player, state, chosen);
  return open;
}

export { openLines, openUnits };
