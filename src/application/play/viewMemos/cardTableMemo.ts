import type { Command, PlayerSide } from '@classicalmoser/prevail-rules/domain';
import { createMemo } from 'solid-js';
import type { Accessor } from 'solid-js';
import { combatContextFromState, remainingCommandsBySide } from '@stateViews';
import type { CombatContextView } from '@stateViews';
import type { SeatPlayViewMemoArgs } from './seatPlayViewMemoTypes';

/**
 * Table readouts that do not depend on the staged selection.
 * Combat is a projection of the game; the card counts and
 * the cards in play are `core.game`'s, which every table shares.
 * `remainingBySide` is kept so the wait hint can name the command a seat has
 * left to issue.
 */
interface CardTableMemo {
  /** The melee in resolution; `undefined` outside melee. */
  combatContext: Accessor<CombatContextView | undefined>;
  /**
   * The command each side has yet to issue (§4.3); `undefined` outside
   * Phase 3.
   */
  remainingBySide: Accessor<Partial<Record<PlayerSide, Command[]>> | undefined>;
}

function createCardTableMemo(args: SeatPlayViewMemoArgs): CardTableMemo {
  // Each readout is a view of the game alone, so a pick in the draft never
  // changes them.
  const combatContext = createMemo(() => {
    const context = combatContextFromState(args.gameState());
    return context;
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

  // The wait hint takes `remainingBySide` from here.
  const memo: CardTableMemo = {
    combatContext,
    remainingBySide,
  };
  return memo;
}

export { createCardTableMemo };
export type { CardTableMemo };
