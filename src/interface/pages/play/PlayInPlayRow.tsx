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
 * The plate is the seat: black or white, instead of a You / Opp caption.
 */
export function PlayInPlayRow(props: {
  you: Accessor<PlayCardSlotView>;
  opponent: Accessor<PlayCardSlotView>;
  humanSide: Accessor<PlayerSide>;
}): JSX.Element {
  const hasContent = (): boolean =>
    props.you().kind !== 'empty' || props.opponent().kind !== 'empty';

  const opponentSide = (): PlayerSide => {
    if (props.humanSide() === 'white') {
      return 'black';
    }
    return 'white';
  };

  return (
    <Show when={hasContent()}>
      <div
        class="flex shrink-0 flex-col items-center justify-center gap-2.5 bg-transparent py-2 pr-2 pl-2.5"
        aria-label="Cards in play"
      >
        <SlotView slot={props.opponent} side={opponentSide} />
        <SlotView slot={props.you} side={props.humanSide} />
      </div>
    </Show>
  );
}
