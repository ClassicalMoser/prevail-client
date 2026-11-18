import type { Command, PlayerSide } from '@classicalmoser/prevail-rules/domain';
import type { PlayRemainingCommandsView } from '@ports';
import { createMemo } from 'solid-js';
import type { Accessor } from 'solid-js';
import {
  combatContextFromState,
  formatCommandLabel,
  issuedCommandsFromState,
  remainingCommandsBySide,
} from '@stateViews';
import type { CombatContextView, IssuedCommandView } from '@stateViews';
import type { SeatPlayViewMemoArgs } from './seatPlayViewMemoTypes';

/**
 * Table readouts that do not depend on the staged selection.
 * Combat and issued commands are projections of the game; the card counts and
 * the cards in play are `core.game`'s, which every table shares.
 * Remaining commands stay keyed by side.
 * `remainingBySide` stays internal so the wait hint can name whose commands are left.
 */
interface CardTableMemo {
  /** The melee in resolution; `undefined` outside melee. */
  combatContext: Accessor<CombatContextView | undefined>;
  /** The orders issued this round. */
  issuedCommands: Accessor<IssuedCommandView[]>;
  /**
   * The commands each side may still issue, as the rules hold them (§4.3.3);
   * `undefined` outside Phase 3.
   */
  remainingBySide: Accessor<Partial<Record<PlayerSide, Command[]>> | undefined>;
  /** The same commands, worded for the page. */
  remainingCommandsView: Accessor<PlayRemainingCommandsView>;
}

function createCardTableMemo(args: SeatPlayViewMemoArgs): CardTableMemo {
  // Each readout is a view of the game alone, so a pick in the draft never
  // changes them.
  const combatContext = createMemo(() => {
    const context = combatContextFromState(args.gameState());
    return context;
  });
  const issuedCommands = createMemo(() => {
    const issued = issuedCommandsFromState(args.gameState());
    return issued;
  });
  // Commands are left to issue only in Phase 3 (§4.3), so the table asks for
  // them only while the game is in it; in any other phase it shows none.
  const remainingBySide = createMemo(() => {
    const state = args.gameState();
    const phaseState = state?.currentRoundState.currentPhaseState;
    const issuing =
      phaseState !== undefined &&
      phaseState !== 'none' &&
      phaseState.phase === 'issueCommands';
    return state !== undefined && issuing
      ? remainingCommandsBySide(state)
      : undefined;
  });

  // Both sides' remaining commands are worded here, so the page shows what an
  // opponent may still do and the seat knows what it may.
  const remainingCommandsView = createMemo((): PlayRemainingCommandsView => {
    const remaining = remainingBySide();
    const whiteCommands = remaining?.white ?? [];
    const blackCommands = remaining?.black ?? [];
    const white = whiteCommands.map((command) => {
      const entry = { command, label: formatCommandLabel(command) };
      return entry;
    });
    const black = blackCommands.map((command) => {
      const entry = { command, label: formatCommandLabel(command) };
      return entry;
    });
    const view: PlayRemainingCommandsView = { white, black };

    // Each side's remaining commands, as labels.
    return view;
  });

  // The wait hint takes `remainingBySide` from here.
  const memo: CardTableMemo = {
    combatContext,
    issuedCommands,
    remainingBySide,
    remainingCommandsView,
  };
  return memo;
}

export { createCardTableMemo };
export type { CardTableMemo };
