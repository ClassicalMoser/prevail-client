import { plainGameState } from '@application/gameState';
import { applyEvent } from '@classicalmoser/prevail-rules/domain';
import type {
  GameEffectEvent,
  GameState,
  PlayerChoiceEvent,
  ProjectedPlayerChoiceEvent,
} from '@classicalmoser/prevail-rules/domain';
import { cardFlightsFromEvent, movePlaybackFromChoice } from '@board';
import type { CardFlight, MovePlayback } from '@board';

/** An event a table's socket delivers, as the server applied it. */
type StreamEvent =
  | GameEffectEvent
  | PlayerChoiceEvent
  | ProjectedPlayerChoiceEvent;

/**
 * What one event does to a table: the state after it, the move to replay if
 * it moved a unit or a commander, and the cards it sends flying.
 */
interface FoldedStreamEvent {
  /** The state after the event. */
  next: GameState;
  /**
   * The move to slide on the board, when the event was a unit or commander
   * move.
   */
  playback: MovePlayback | undefined;
  /** The cards the event sends flying; empty when it moves none. */
  flights: CardFlight[];
}

/**
 * Fold one event the server applied onto the state the table already holds.
 *
 * A seat and a bot-vs-bot watch both keep their state by folding the same
 * events the server applied, so a move can be replayed as it happened rather
 * than jumping. Both read the replay and the flights here. This throws when
 * the rules cannot apply the event to this state; the caller decides what a
 * failed fold means for its view.
 */
function foldStreamEvent(
  current: GameState,
  event: StreamEvent,
): FoldedStreamEvent {
  // Rules must see a plain tree — store proxies break apply/fold.
  // TODO(composition): `plainGameState` unwraps here, but `current` is passed on as it is to `movePlaybackFromChoice` below, so the store's proxy still reaches code that reads the rules. See the TODO(composition) on `legalDestinationsForUnit`. Settle by one unwrap where the state leaves the store.
  const next = applyEvent(event, plainGameState(current));
  // The replay is read from the state before the move and started once the
  // move is folded in, so the board can hide the unit's resting cell the
  // moment it holds the finished move.
  const playback =
    event.eventType === 'playerChoice'
      ? movePlaybackFromChoice(current, event)
      : undefined;
  // Flights read where cards sit now, so they go out before the fold lands.
  const flights = cardFlightsFromEvent(event);
  const folded: FoldedStreamEvent = { next, playback, flights };

  // The new state to show, with the motion that tells the player how the game
  // got there.
  return folded;
}

export { foldStreamEvent, type FoldedStreamEvent, type StreamEvent };
