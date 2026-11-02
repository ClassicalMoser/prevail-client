import type {
  CommandCard,
  GameState,
  PlayerSide,
} from '@classicalmoser/prevail-rules/domain';

/**
 * One card slot on the table, for one seat.
 * `card` is the rules `CommandCard` when the seat can see it.
 * A facedown slot has no card: the rules marked the awaiting card `'hidden'`.
 * Empty means nothing is selected and nothing is in play.
 */
type PlayCardSlotView =
  | { kind: 'empty'; label: string }
  | { kind: 'facedown'; label: string }
  | { kind: 'card'; label: string; card: CommandCard };

/**
 * A seat whose cards this client is allowed to read.
 * In play wins over awaiting. Both null is an empty slot.
 */
function slotFromOwned(
  awaitingPlay: CommandCard | null,
  inPlay: CommandCard | null,
): PlayCardSlotView {
  if (inPlay !== null) {
    const slot: PlayCardSlotView = {
      kind: 'card',
      label: 'In play',
      card: inPlay,
    };
    return slot;
  }
  if (awaitingPlay !== null) {
    const slot: PlayCardSlotView = {
      kind: 'card',
      label: 'Selected',
      card: awaitingPlay,
    };
    return slot;
  }
  const empty: PlayCardSlotView = { kind: 'empty', label: 'No card yet' };
  return empty;
}

/**
 * A side this snapshot must not read.
 * A revealed in-play card is still a real `CommandCard`. An unrevealed
 * selection is the rules value `'hidden'`, drawn as a face-down pile.
 */
function slotFromHidden(
  awaitingPlay: 'hidden' | null,
  inPlay: CommandCard | null,
): PlayCardSlotView {
  if (inPlay !== null) {
    const slot: PlayCardSlotView = {
      kind: 'card',
      label: 'In play',
      card: inPlay,
    };
    return slot;
  }
  if (awaitingPlay === 'hidden') {
    const slot: PlayCardSlotView = {
      kind: 'facedown',
      label: 'Selected (hidden)',
    };
    return slot;
  }
  const empty: PlayCardSlotView = { kind: 'empty', label: 'No card yet' };
  return empty;
}

/** In-play and selected cards, one slot per side. */
type PlayCardSlotsView = Record<PlayerSide, PlayCardSlotView>;

/**
 * The two table slots, keyed by side.
 * `cardState.visibility` is the rules snapshot of who can see which cards:
 * - `authoritative` — both sides are fully known (local engine, or a reveal).
 * - `whiteSeen` — white's cards are readable; black's awaiting card may be hidden.
 * - `blackSeen` — the mirror: black is readable, white's awaiting card may be hidden.
 * - `spectator` — neither seat's awaiting card is readable.
 * Every regime is named, so a regime added to the rules is a type error here
 * rather than a silent fallthrough into the wrong one.
 * The `CommandCard` objects are not copied. A hidden selection simply has none.
 * Which belt is drawn nearer the viewer is not decided here.
 */
function playCardSlotsFromState(
  state: GameState | undefined,
): PlayCardSlotsView {
  const emptySlot: PlayCardSlotView = { kind: 'empty', label: 'No card yet' };
  const empty: PlayCardSlotsView = { white: emptySlot, black: emptySlot };
  if (state === undefined) {
    return empty;
  }

  const { cardState } = state;

  if (cardState.visibility === 'authoritative') {
    const slots: PlayCardSlotsView = {
      white: slotFromOwned(
        cardState.white.awaitingPlay,
        cardState.white.inPlay,
      ),
      black: slotFromOwned(
        cardState.black.awaitingPlay,
        cardState.black.inPlay,
      ),
    };
    return slots;
  }

  if (cardState.visibility === 'whiteSeen') {
    const slots: PlayCardSlotsView = {
      white: slotFromOwned(
        cardState.white.awaitingPlay,
        cardState.white.inPlay,
      ),
      black: slotFromHidden(
        cardState.black.awaitingPlay,
        cardState.black.inPlay,
      ),
    };
    return slots;
  }

  if (cardState.visibility === 'blackSeen') {
    const slots: PlayCardSlotsView = {
      white: slotFromHidden(
        cardState.white.awaitingPlay,
        cardState.white.inPlay,
      ),
      black: slotFromOwned(
        cardState.black.awaitingPlay,
        cardState.black.inPlay,
      ),
    };
    return slots;
  }

  if (cardState.visibility === 'spectator') {
    const slots: PlayCardSlotsView = {
      white: slotFromHidden(
        cardState.white.awaitingPlay,
        cardState.white.inPlay,
      ),
      black: slotFromHidden(
        cardState.black.awaitingPlay,
        cardState.black.inPlay,
      ),
    };
    return slots;
  }

  const _exhaustive: never = cardState;
  return _exhaustive;
}

export { playCardSlotsFromState };
export type { PlayCardSlotView, PlayCardSlotsView };
