import { getLegalUnitMoves } from '@classicalmoser/prevail-rules/domain';
import type {
  GameState,
  UnitPlacement,
  UnitWithPlacement,
} from '@classicalmoser/prevail-rules/domain';
import { cloneDraft } from '@application/authoring';

/**
 * Where a unit the rules list as free to move could end its move, for the
 * hover preview of its range. The unit comes from the legal movers, so a throw
 * from the rules here is a fault, and it reaches the page.
 */
export function legalDestinationsForUnit(
  unit: UnitWithPlacement,
  state: GameState,
): UnitPlacement[] {
  // Plain clone — Solid store proxies can break engine equality checks.
  // TODO(composition): every call into the rules from a store clones on its own (here, preflight, the move and shooter clicks, setup). DESIGN.md asks for one unwrap where state leaves the store; settle where that is.
  const moves = getLegalUnitMoves(cloneDraft(unit), state);
  const destinations = Array.from(moves, (move) => move.placement);
  return destinations;
}
