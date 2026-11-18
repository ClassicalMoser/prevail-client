import type { GameState } from '@classicalmoser/prevail-rules/domain';
import { formatCommandLabel } from '@stateViews';
import { unitKey } from '@gameState';

/**
 * Units ordered this round, keyed the same way selection keys a unit.
 * The value is the command in words (`Move 2 units`).
 * A missing game is an empty map.
 * White and black are separate keys, because the key starts with the side.
 * Never throws and has no absent answer; no game is an empty map.
 * Read by `paintBoardCells`, so the board shows who has been ordered.
 */
function commandedUnitsFromState(
  state?: GameState,
): ReadonlyMap<string, string> {
  const marks = new Map<string, string>();
  if (state === undefined) {
    return marks;
  }

  // A side's card in play carries one command, and every order the side
  // gives this round is that command (§4.3.1). So each unit the round lists
  // as commanded was commanded by its own side's card in play (§4.3.8), and
  // the player sees which units have acted and by what order.
  for (const unit of state.currentRoundState.commandedUnits) {
    const card = state.cardState[unit.playerSide].inPlay;
    // A commanded unit's side always has a card in play; none means no
    // command to name, so the unit is left unmarked.
    if (card !== null) {
      marks.set(unitKey(unit), formatCommandLabel(card.command));
    }
  }

  // The caller gets one command phrase per ordered unit this round.
  return marks;
}

export { commandedUnitsFromState };
