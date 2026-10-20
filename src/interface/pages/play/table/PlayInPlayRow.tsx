import { playerSideLabel } from '@application';
import type { PlayCardSlotView } from '@application';
import type { PlayerSide } from '@classicalmoser/prevail-rules/domain';
import { FaceDownCardThumb, PublishedCardThumb } from '@interface/components';
import { Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';

/** Side plate around a card in play. White carries an ink ring so it reads on the table. */
const sidePlate: Record<PlayerSide, string> = {
  black: 'rounded-sm bg-side-black p-3',
  white: 'rounded-sm bg-side-white p-3 ring-2 ring-ink',
};

function SlotView(props: {
  slot: Accessor<PlayCardSlotView>;
  side: Accessor<PlayerSide>;
}): JSX.Element {
  return (
    <Show when={props.slot().kind !== 'empty'}>
      <div class={sidePlate[props.side()]}>
        <span class="sr-only">
          {playerSideLabel(props.side())}. {props.slot().label}
        </span>
        <Show
          when={
            props.slot().kind === 'card'
              ? (props.slot() as Extract<PlayCardSlotView, { kind: 'card' }>)
              : undefined
          }
          fallback={
            <Show
              when={
                props.slot().kind === 'facedown'
                  ? (props.slot() as Extract<
                      PlayCardSlotView,
                      { kind: 'facedown' }
                    >)
                  : undefined
              }
            >
              {(facedown) => (
                <FaceDownCardThumb
                  label={facedown().label}
                  stamp="Play"
                  size="inPlay"
                  hideCaption
                />
              )}
            </Show>
          }
        >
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
      </div>
    </Show>
  );
}

/**
 * Active command cards — vertical stack left of the board.
 * The plate is the side: black or white.
 * `nearSide` is the belt at the bottom of this orientation, drawn under the far side.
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
  const hasContent = (): boolean =>
    props.slots()[props.nearSide()].kind !== 'empty' ||
    props.slots()[farSide()].kind !== 'empty';

  return (
    <Show when={hasContent()}>
      <div
        class="flex shrink-0 flex-col items-center justify-center gap-2.5 bg-transparent py-2 pr-2 pl-2.5"
        aria-label="Cards in play"
      >
        <SlotView slot={() => props.slots()[farSide()]} side={farSide} />
        <SlotView
          slot={() => props.slots()[props.nearSide()]}
          side={props.nearSide}
        />
      </div>
    </Show>
  );
}
