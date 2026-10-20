import type { Command, PlayerSide } from '@classicalmoser/prevail-rules/domain';
import type { PlayRemainingCommandsView } from '@ports';
import { createMemo } from 'solid-js';
import type { Accessor } from 'solid-js';
import { combatContextFromState } from '../stateViews/combatContextFromState';
import type { CombatContextView } from '../stateViews/combatContextFromState';
import { cardEconomyFromState } from '../stateViews/cardEconomyFromState';
import type { CardEconomyView } from '../stateViews/cardEconomyFromState';
import {
  formatCommandLabel,
  issuedCommandsFromState,
  playCardSlotsFromState,
  remainingCommandsBySide,
} from '../stateViews/playVisibility';
import type {
  IssuedCommandView,
  PlayCardSlotsView,
} from '../stateViews/playVisibility';
import type { SeatPlayViewMemoArgs } from './seatPlayViewMemoTypes';

/**
 * Table readouts that do not depend on the staged selection.
 * Economy, combat, slots, and issued commands are projections of the game.
 * Remaining commands stay keyed by side.
 * `remainingBySide` stays internal so the wait hint can name whose commands are left.
 */
interface CardTableMemo {
  cardEconomy: Accessor<CardEconomyView>;
  combatContext: Accessor<CombatContextView | undefined>;
  playCardSlots: Accessor<PlayCardSlotsView>;
  issuedCommands: Accessor<IssuedCommandView[]>;
  remainingBySide: Accessor<Partial<Record<PlayerSide, Command[]>> | undefined>;
  remainingCommandsView: Accessor<PlayRemainingCommandsView>;
}

function createCardTableMemo(args: SeatPlayViewMemoArgs): CardTableMemo {
  const cardEconomy = createMemo(() => {
    const economy = cardEconomyFromState(args.readGameState());
    return economy;
  });
  const combatContext = createMemo(() => {
    const context = combatContextFromState(args.readGameState());
    return context;
  });
  const playCardSlots = createMemo(() => {
    const slots = playCardSlotsFromState(args.readGameState());
    return slots;
  });
  const issuedCommands = createMemo(() => {
    const issued = issuedCommandsFromState(args.readGameState());
    return issued;
  });
  const remainingBySide = createMemo(() => {
    const remaining = remainingCommandsBySide(args.readGameState());
    return remaining;
  });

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
    return view;
  });

  const memo: CardTableMemo = {
    cardEconomy,
    combatContext,
    playCardSlots,
    issuedCommands,
    remainingBySide,
    remainingCommandsView,
  };
  return memo;
}

export { createCardTableMemo };
export type { CardTableMemo };
