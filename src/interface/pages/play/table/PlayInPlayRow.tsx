import { playerSideLabel } from '@application';
import type { PlayCardSlotView } from '@application';
import type {
  CommandCard,
  PlayerSide,
} from '@classicalmoser/prevail-rules/domain';
import { FaceDownCardThumb, PublishedCardThumb } from '@interface/components';
import { inspectGroup } from '@interface/lib';
import { Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';

/**
 * Seat mat under a card in play: cloth in the side's colour, laid on the
 * table. Near black and near white take the weave least, so it is at 60. Nothing more lasting than wood rests on the wood, so not stone.
 * The mat is the size. An empty seat keeps the same box.
 */
const sidePlate: Record<PlayerSide, string> = {
  black: 'raised ground-dark texture-fabric-60 bg-seat-black relative',
  white: 'raised ground-light texture-fabric-60 bg-seat-white relative',
};

// Narrows a slot to the revealed card, or `undefined` for any other kind. Find,
// not get. Only `SlotView` calls it.
function cardOf(
  slot: PlayCardSlotView,
): Extract<PlayCardSlotView, { kind: 'card' }> | undefined {
  if (slot.kind === 'card') {
    // The caller gets the face-up card.
    return slot;
  }

  // Not a revealed card.
  return undefined;
}

// Narrows a slot to a card played face down, or `undefined`. Find, not get.
function facedownOf(
  slot: PlayCardSlotView,
): Extract<PlayCardSlotView, { kind: 'facedown' }> | undefined {
  if (slot.kind === 'facedown') {
    // The caller gets the face-down card.
    return slot;
  }

  // Not a face-down card.
  return undefined;
}

// One seat's mat with the card it has chosen or revealed (§4.1: both choose
// face down, then reveal). Only `PlayInPlayRow` mounts it.
// A mat with a revealed card is a tab stop, so the keyboard can rest on it and
// hold Alt to see the card large (`CardInspectLayer`), as the pointer does.
// TODO(wrong): their hover preview is switched off (`disableHoverPreview`), so hover and focus open nothing on their own; only the inspect gesture does (UI.md Input: previews open on hover, on focus, and on an explicit action).
function SlotView(props: {
  /** What the seat has put in play: a revealed card, a face-down one, or none. */
  slot: Accessor<PlayCardSlotView>;
  /** The seat the mat belongs to; sets its cloth. */
  side: Accessor<PlayerSide>;
  /** A command card's text in words, for a reader who cannot see its face. */
  describe: (card: CommandCard) => string;
}): JSX.Element {
  return (
    <div class="@container-size flex min-h-0 flex-1 items-center justify-center">
      {/* A figure, captioned by its state, so focus on it reads the seat and */}
      {/* the card. */}
      <figure
        class={`${sidePlate[props.side()]} aspect-5/7 w-[min(100%,calc(100cqh*5/7))] max-h-full`}
        data-in-play={props.side()}
        {...inspectGroup}
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- focused only to be read and inspected (hold Alt); it does nothing on its own
        tabIndex={cardOf(props.slot()) === undefined ? undefined : 0}
      >
        {/* The mat is a picture, so its state is read here. */}
        <figcaption class="sr-only">
          {playerSideLabel(props.side())}. {props.slot().label}
        </figcaption>
        <div
          class="absolute inset-[6%] min-h-0"
          data-in-play-card={props.side()}
        >
          <Show when={cardOf(props.slot())}>
            {(revealed) => (
              <PublishedCardThumb
                kind="command"
                id={revealed().card.id}
                version={revealed().card.version}
                name={revealed().card.name}
                description={props.describe(revealed().card)}
                size="inPlay"
                hideCaption
                frame="bare"
                disableHoverPreview
              />
            )}
          </Show>
          <Show when={facedownOf(props.slot())}>
            {(facedown) => (
              <FaceDownCardThumb
                label={facedown().label}
                stamp="Play"
                size="inPlay"
                hideCaption
              />
            )}
          </Show>
        </div>
      </figure>
    </div>
  );
}

/**
 * Both in-play slabs, far seat above the near seat.
 * Each slab stays, empty or not, and the two share the rail's free height.
 * `nearSide` is the belt at the bottom of this orientation.
 */
// The player sees the card each seat has put in play, the opponent's above and
// their own below. Mounted by `PlayPage` and `BotVsBotPage` in the rail.
export function PlayInPlayRow(props: {
  /** What each seat has in play. */
  slots: Accessor<Record<PlayerSide, PlayCardSlotView>>;
  /** The side at the bottom of this orientation. */
  nearSide: Accessor<PlayerSide>;
  /** A command card's text in words, for a reader who cannot see its face. */
  describe: (card: CommandCard) => string;
}): JSX.Element {
  // The opponent is whoever is not near.
  const farSide = (): PlayerSide => {
    if (props.nearSide() === 'white') {
      // The caller gets black as the far side.
      return 'black';
    }

    // The caller gets white as the far side.
    return 'white';
  };

  return (
    <section
      class="flex min-h-0 flex-1 flex-col gap-2"
      // A named section, so its name is read; each slab says its own seat's
      // state.
      aria-label="Cards in play"
    >
      <SlotView
        slot={() => props.slots()[farSide()]}
        side={farSide}
        describe={props.describe}
      />
      <SlotView
        slot={() => props.slots()[props.nearSide()]}
        side={props.nearSide}
        describe={props.describe}
      />
    </section>
  );
}
