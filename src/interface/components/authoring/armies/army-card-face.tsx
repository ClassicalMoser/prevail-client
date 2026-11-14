import { Dialog } from '@kobalte/core/dialog';
import { cardSvgUrl } from '@interface/lib';
import type { PublishedCardKind } from '@interface/lib';
import type { Accessor, JSX } from 'solid-js';
import { buttonVariants } from '@interface/components/button';

/** The drawer's id, so a row's pin button can say it opens it. */
const ARMY_PINNED_CARD_ID = 'army-pinned-card';
interface ArmyPinnedCard {
  pane: 'roster' | 'browser';
  kind: PublishedCardKind;
  id: string;
  version: string;
  name: string;
}

const rowElementId = (card: ArmyPinnedCard): string => {
  const id = `army-row-${card.pane}-${card.kind}-${card.id}`;
  return id;
};

const focusRow = (card: ArmyPinnedCard): void => {
  const id = CSS.escape(rowElementId(card));
  const name = document.querySelector(`#${id}`);
  if (!(name instanceof HTMLElement)) {
    return;
  }
  name.focus();
};

/**
 * One magnified card, in a drawer on the right of the lists.
 * The app bar and the army bar stay clear. The face stays fully visible.
 * Cost and the same count or add/remove as the row sit under the face.
 * The drawer does not take space from either list, and the lists keep scrolling.
 */
const ArmyCardFace = (props: {
  card: Accessor<ArmyPinnedCard>;
  controls: Accessor<JSX.Element>;
  onClose: () => void;
}): JSX.Element => {
  const dismiss = (): void => {
    const card = props.card();
    props.onClose();
    queueMicrotask(() => {
      focusRow(card);
    });
  };

  // TODO(wrong): the drawer's card is an image with no text equivalent, so a screen reader hears only its title. Settle whether the card's text is given beside it.
  return (
    <Dialog
      open={true}
      modal={false}
      preventScroll={false}
      onOpenChange={(isOpen) => {
        if (isOpen) {
          return;
        }
        dismiss();
      }}
    >
      <Dialog.Content
        id={ARMY_PINNED_CARD_ID}
        class="absolute inset-y-0 right-0 z-50 flex w-[min(20rem,100%)] flex-col gap-3 ground-light texture-leather-30 bg-leather p-4 shadow-lg   "
        onInteractOutside={(event) => {
          event.preventDefault();
        }}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
        }}
      >
        <div class="flex shrink-0 items-center justify-between gap-3">
          <Dialog.Title class="min-w-0 truncate text-sm font-medium">
            {props.card().name}
          </Dialog.Title>
          <Dialog.CloseButton
            type="button"
            class={buttonVariants({ variant: 'bronze', size: 'sm' })}
            aria-label={`Close ${props.card().name}`}
          >
            Close
          </Dialog.CloseButton>
        </div>
        <Dialog.Description class="sr-only">Full size card.</Dialog.Description>
        <div class="@container-size flex min-h-0 flex-1 items-center justify-center">
          <img
            src={cardSvgUrl(
              props.card().kind,
              props.card().id,
              props.card().version,
            )}
            alt=""
            class="aspect-5/7 w-[min(18rem,calc(100cqh*5/7))] max-h-full max-w-full rounded-md bg-paper object-contain shadow-sm"
          />
        </div>
        <div class="shrink-0">{props.controls()}</div>
      </Dialog.Content>
    </Dialog>
  );
};

export { type ArmyPinnedCard, ArmyCardFace, rowElementId, ARMY_PINNED_CARD_ID };
