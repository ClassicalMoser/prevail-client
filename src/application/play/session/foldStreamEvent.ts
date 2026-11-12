import { plainGameState } from '@application/gameState';
import { applyEvent } from '@classicalmoser/prevail-rules/domain';
import type {
  GameEffectEvent,
  GameState,
  PlayerChoiceEvent,
  ProjectedPlayerChoiceEvent,
} from '@classicalmoser/prevail-rules/domain';
import { cardFlightsFromEvent } from '../board/cardFlight';
import type { CardFlight } from '../board/cardFlight';
import { movePlaybackFromChoice } from '../board/movePlayback';
import type { MovePlayback } from '../board/movePlayback';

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
  next: GameState;
  playback: MovePlayback | undefined;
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
  return folded;
}

export { foldStreamEvent, type FoldedStreamEvent, type StreamEvent };
