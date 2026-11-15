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
// TODO(composition): the 'In play', 'Selected' and 'No card yet' labels are written here in three places; if the table's wording is meant to live in @labels, settle by moving them there.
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
  // A revealed card is in play for the round (§4.1.2) and outranks any selection.
  if (inPlay !== null) {
    const slot: PlayCardSlotView = {
      kind: 'card',
      label: 'In play',
      card: inPlay,
    };
    return slot;
  }

  // The card is chosen but not yet revealed (§4.1.1); this seat may read it.
  if (awaitingPlay !== null) {
    const slot: PlayCardSlotView = {
      kind: 'card',
      label: 'Selected',
      card: awaitingPlay,
    };
    return slot;
  }

  // Nothing chosen yet: the slot says so.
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
  // Once revealed (§4.1.2) the card is public, so it is shown even here.
  if (inPlay !== null) {
    const slot: PlayCardSlotView = {
      kind: 'card',
      label: 'In play',
      card: inPlay,
    };
    return slot;
  }

  // A card chosen face down stays secret until both are revealed (§4.1.1), so
  // the seat sees that a choice was made and not which card.
  if (awaitingPlay === 'hidden') {
    const slot: PlayCardSlotView = {
      kind: 'facedown',
      label: 'Selected (hidden)',
    };
    return slot;
  }

  // Nothing chosen yet: the slot says so.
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
 * Never throws; no game gives two empty slots. Read by `cardTableMemo` and
 * `useBotVsBotTable`.
 */
function playCardSlotsFromState(
  state: GameState | undefined,
): PlayCardSlotsView {
  const emptySlot: PlayCardSlotView = { kind: 'empty', label: 'No card yet' };
  const empty: PlayCardSlotsView = { white: emptySlot, black: emptySlot };

  // No game has arrived: both slots are empty tables.
  if (state === undefined) {
    return empty;
  }

  const { cardState } = state;

  // Everything is known (local play or after a reveal), so both slots are read.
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

  // The white seat reads its own selection and must not read black's (§4.1.1).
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

  // The black seat reads its own selection and must not read white's (§4.1.1).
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

  // A watcher reads neither selection; only revealed cards show (§4.1.2).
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

  // Every regime is handled above, so a new one is a type error here.
  const _exhaustive: never = cardState;
  return _exhaustive;
}

export { playCardSlotsFromState };
export type { PlayCardSlotView, PlayCardSlotsView };
