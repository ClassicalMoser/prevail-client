import { playerSideLabel } from '@application';
import type { PlayCardSlotView } from '@application';
import type { PlayerSide } from '@classicalmoser/prevail-rules/domain';
import { FaceDownCardThumb, PublishedCardThumb } from '@interface/components';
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

function cardOf(
  slot: PlayCardSlotView,
): Extract<PlayCardSlotView, { kind: 'card' }> | undefined {
  if (slot.kind === 'card') {
    return slot;
  }
  return undefined;
}

function facedownOf(
  slot: PlayCardSlotView,
): Extract<PlayCardSlotView, { kind: 'facedown' }> | undefined {
  if (slot.kind === 'facedown') {
    return slot;
  }
  return undefined;
}

function SlotView(props: {
  slot: Accessor<PlayCardSlotView>;
  side: Accessor<PlayerSide>;
}): JSX.Element {
  return (
    <div class="@container-size flex min-h-0 flex-1 items-center justify-center">
      <div
        class={`${sidePlate[props.side()]} aspect-5/7 w-[min(100%,calc(100cqh*5/7))] max-h-full`}
        data-in-play={props.side()}
      >
        <span class="sr-only">
          {playerSideLabel(props.side())}. {props.slot().label}
        </span>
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
      </div>
    </div>
  );
}

/**
 * Both in-play slabs, far seat above the near seat.
 * Each slab stays, empty or not, and the two share the rail's free height.
 * `nearSide` is the belt at the bottom of this orientation.
 */
export function PlayInPlayRow(props: {
  slots: Accessor<Record<PlayerSide, PlayCardSlotView>>;
  nearSide: Accessor<PlayerSide>;
}): JSX.Element {
  const farSide = (): PlayerSide => {
    if (props.nearSide() === 'white') {
      return 'black';
    }
    return 'white';
  };

  return (
    <div class="flex min-h-0 flex-1 flex-col gap-2" aria-label="Cards in play">
      <SlotView slot={() => props.slots()[farSide()]} side={farSide} />
      <SlotView
        slot={() => props.slots()[props.nearSide()]}
        side={props.nearSide}
      />
    </div>
  );
}
