import type { CardListMark } from '@application';
import { Dialog } from '@kobalte/core/dialog';
import { cardSvgUrl } from '@interface/lib';
import type { PublishedCardKind } from '@interface/lib';
import { For } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';
import { buttonVariants } from '@interface/components/button';

/** The drawer's id, so a row's pin button can say it opens it. */
const ARMY_PINNED_CARD_ID = 'army-pinned-card';
/**
 * One card the author has opened large. Built by a list row on pin; read by the
 * drawer and by the lists, which mark the row.
 */
interface ArmyPinnedCard {
  /** Which list the card was pinned from, so its row can take focus back. */
  pane: 'roster' | 'browser';
  /** Which kind of card, for its image path. */
  kind: PublishedCardKind;
  /** The card's id. */
  id: string;
  /** The card's version, for its image path. */
  version: string;
  /** The card's name, as the drawer's title. */
  name: string;
  /** The row's marks: the card's text equivalent, read beside its image. */
  marks: readonly CardListMark[];
}

/**
 * The id of a row's pin button, so closing the drawer can return focus to it.
 */
const rowElementId = (
  card: Pick<ArmyPinnedCard, 'pane' | 'kind' | 'id'>,
): string => {
  const id = `army-row-${card.pane}-${card.kind}-${card.id}`;
  return id;
};

/**
 * Puts focus back on the row's button. A row that is gone (its card left the
 * list) leaves focus where the list handed it.
 */
const focusRow = (card: Pick<ArmyPinnedCard, 'pane' | 'kind' | 'id'>): void => {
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
  /** The card being shown large. */
  card: Accessor<ArmyPinnedCard>;
  /** The count or add/remove controls, as the row has them. */
  controls: Accessor<JSX.Element>;
  /** Closes the drawer; mounted by `ArmyEditorForm`. */
  onClose: () => void;
}): JSX.Element => {
  // Closing returns focus to the row that opened the drawer, so the author is
  // not dropped to the page.
  const dismiss = (): void => {
    const card = props.card();
    props.onClose();
    queueMicrotask(() => {
      focusRow(card);
    });
  };

  return (
    // A non-modal dialog: the lists stay usable beside it, so the author can
    // add the card while looking at it and the page keeps scrolling. Escape and
    // the Close button end it.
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
      {/* TODO(composition): the lifted `record` surface written out by hand (`lifted ground-light texture-leather-30 bg-leather`); `browse-filter-menu` does the same. Settle by a `record` variant for a floating layer. */}
      <Dialog.Content
        id={ARMY_PINNED_CARD_ID}
        class="absolute inset-y-0 right-0 z-50 flex w-[min(20rem,100%)] flex-col gap-3 lifted ground-light texture-leather-30 bg-leather p-4"
        // A click on a list row must not close the drawer: the row's own pin
        // button decides (it swaps the card or closes it).
        onInteractOutside={(event) => {
          event.preventDefault();
        }}
        // Focus is returned by `dismiss`, to the row; the dialog's own return
        // would put it on the trigger, which is not this row.
        onCloseAutoFocus={(event) => {
          event.preventDefault();
        }}
      >
        <div class="flex shrink-0 items-center justify-between gap-3">
          <Dialog.Title class="min-w-0 truncate font-display text-sm tracking-wide">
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
        {/* Read by a screen reader as the dialog's description; the title */}
        {/* already says which card. */}
        <Dialog.Description class="sr-only">Full size card.</Dialog.Description>
        {/*
          The face is a picture of the card. Its text equivalent is the row's
          marks, each read by its label, so a screen reader hears what the
          eye reads on the row.
        */}
        <figure class="@container-size flex min-h-0 flex-1 items-center justify-center">
          <img
            src={cardSvgUrl(
              props.card().kind,
              props.card().id,
              props.card().version,
            )}
            alt=""
            class="aspect-5/7 w-[min(18rem,calc(100cqh*5/7))] max-h-full max-w-full raised bg-paper object-contain"
          />
          <figcaption class="sr-only">
            <ul>
              <For each={props.card().marks}>
                {(mark) => <li>{mark.label}</li>}
              </For>
            </ul>
          </figcaption>
        </figure>
        {/* The same count or add/remove the row has, so the author need not */}
        {/* close the drawer to act on the card. */}
        <div class="shrink-0">{props.controls()}</div>
      </Dialog.Content>
    </Dialog>
  );
};

export { type ArmyPinnedCard, ArmyCardFace, rowElementId, ARMY_PINNED_CARD_ID };
