import {
  getBoardSpace,
  hasSingleUnit,
} from '@classicalmoser/prevail-rules/domain';
import type {
  Coordinate,
  GameState,
  PlayerSide,
  UnitInstance,
} from '@classicalmoser/prevail-rules/domain';

/**
 * The player's lone unit on a clicked space, or undefined when the space is
 * empty, engaged, or holds the other side's unit. The coordinate is a board
 * cell the player clicked, so it is on the board.
 */
export function unitAtCoordinate(
  state: GameState,
  coordinate: Coordinate,
  player: PlayerSide,
): UnitInstance | undefined {
  const presence = getBoardSpace(state.boardState, coordinate).unitPresence;
  // Only a lone unit of this player can be given a place; anything else is no answer.
  if (hasSingleUnit(presence) && presence.unit.playerSide === player) {
    const unit = presence.unit;
    return unit;
  }
  return undefined;
}
