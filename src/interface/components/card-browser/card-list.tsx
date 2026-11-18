import type { CardListMark } from '@application';
import type { PublishedCardKind } from '@interface/lib';
import { For, Show, createEffect, createSignal, onCleanup } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';
import { PublishedCardFace } from '../authoring/published-card-face';
import { Button } from '../button';
import { CardListRow, CardRows } from './card-list-row';

/** The pinned card's panel, which a row's name button opens and closes. */
const PINNED_CARD_ID = 'card-browser-pinned-card';

/** One card in the browser's list: what the row shows and what pinning opens. */
interface CardListItem {
  /** The card's id, which names its published face. */
  id: string;
  /** The card's name, shown on the row and over the pinned face. */
  name: string;
  /** The published version whose face is shown when pinned. */
  version: string;
  /** The quiet caption for the card, from application. */
  detail: string;
  /** The row's facts, as application built them. */
  marks: readonly CardListMark[];
}

/** Put focus back on a card's name in the list, so closing the pinned card does not drop it to the page. */
function focusCardName(
  buttons: ReadonlyMap<string, HTMLElement>,
  id: string,
): void {
  const name = buttons.get(id);

  // The row has left the list, so there is nowhere to put focus.
  if (name === undefined) {
    return;
  }

  // Focus returns to where the player started, so a keyboard user is not
  // left at the top of the page.
  name.focus();
}

/**
 * Close the pinned card on Escape. Returns the function that stops listening.
 * Escape closes only the top layer (UI.md): pressed inside an open select list
 * or the filter panel, it is theirs, so the card stays pinned.
 */
function listenForEscape(dismiss: () => void): () => void {
  const onKey = (event: KeyboardEvent): void => {
    // Only a plain Escape that nothing else handled closes the card.
    if (event.key !== 'Escape' || event.defaultPrevented) {
      return;
    }

    // A select list or panel open above is the top layer, so Escape closes
    // that and the card stays pinned.
    const inLayer =
      event.target instanceof Element &&
      event.target.closest('[role="dialog"], [role="listbox"]') !== null;
    if (inLayer) {
      return;
    }
    dismiss();
  };

  // On the window, since focus may be anywhere in the page when Escape is
  // pressed. The caller removes it when the card closes.
  globalThis.addEventListener('keydown', onKey);
  const stop = (): void => {
    globalThis.removeEventListener('keydown', onKey);
  };
  return stop;
}

/**
 * Name and stats for each card.
 * Clicking the name pins that card at full size above the rows.
 * The face is not a column, so the row list keeps its width.
 * There is no hover preview. The pin does not add, edit, or navigate.
 * One card is pinned at a time. The pinned row is marked, including its action.
 */
const CardList = (props: {
  /** The cards to list, or undefined while they load. */
  cards: Accessor<readonly CardListItem[] | undefined>;
  /** Which kind of card, which decides the row's layout. */
  kind: PublishedCardKind;
  /** A control for the row's end, such as Add to army; owned by the page. */
  action?: (card: CardListItem) => JSX.Element;
}): JSX.Element => {
  // Mounted by `CardBrowserPage` and the army card browser. The one signal
  // here is the pinned card's id, owned and written by this list alone; it
  // lives as long as the list, and the cards stay the page's.
  const [activeId, setActiveId] = createSignal<string | undefined>();
  const nameButtons = new Map<string, HTMLElement>();
  let dismissWatch: (() => void) | undefined = undefined;
  let activeFace: HTMLElement | undefined = undefined;

  const clearWatch = (): void => {
    dismissWatch?.();
    dismissWatch = undefined;
  };

  // Close from the Close button: focus goes back to the card's name, since the
  // button that held it is leaving.
  const clearActive = (): void => {
    const id = activeId();
    setActiveId(undefined);
    clearWatch();
    if (id === undefined) {
      return;
    }
    focusCardName(nameButtons, id);
  };

  // Escape closes the card. If focus was inside the card, it goes back to the
  // card's name in the list rather than falling to the page.
  const dismiss = (): void => {
    const id = activeId();
    const focusInside = activeFace?.contains(document.activeElement) === true;
    setActiveId(undefined);
    clearWatch();
    if (focusInside && id !== undefined) {
      focusCardName(nameButtons, id);
    }
  };

  const watchEscape = (): void => {
    if (dismissWatch !== undefined) {
      return;
    }
    dismissWatch = listenForEscape(dismiss);
  };

  // Drop the face when this list no longer contains it, and listen for
  // Escape only while a face is open.
  // This effect keeps two outside things in step with the pinned card: the
  // window's Escape listener, and the list itself (a filter can remove the
  // pinned row). A memo would not do, since both are things to start and stop.
  createEffect(() => {
    const id = activeId();
    if (id === undefined) {
      clearWatch();
      return;
    }
    watchEscape();
    const cards = props.cards();
    if (cards === undefined) {
      return;
    }
    const stillListed = cards.some((card) => card.id === id);
    if (stillListed) {
      return;
    }
    setActiveId(undefined);
  });

  onCleanup(() => {
    clearWatch();
  });

  const activeCard = (): CardListItem | undefined => {
    const id = activeId();
    if (id === undefined) {
      return;
    }
    const card = props.cards()?.find((item) => item.id === id);
    return card;
  };

  const pinCard = (id: string): void => {
    // Pressing the pinned card's name again closes it.
    if (activeId() === id) {
      setActiveId(undefined);
      clearWatch();
      return;
    }
    setActiveId(id);
    watchEscape();

    // The face opens above the rows, so it is scrolled into view only after
    // it exists, or a long list would leave it off screen.
    // The face mounts above the rows in this update.
    queueMicrotask(() => {
      activeFace?.scrollIntoView({ block: 'nearest' });
    });
  };

  return (
    <div class="@container flex w-full min-w-0 flex-col gap-4">
      {/*
        The face is stacked on the list, never beside it.
        A side column took width away from every row the moment a card was pinned.
      */}
      {/* An aside named "Pinned card", so a screen reader can find it; the */}
      {/* rows' name buttons say they control it. */}
      <Show when={activeCard()}>
        {(card) => (
          <aside
            id={PINNED_CARD_ID}
            ref={(element) => {
              activeFace = element;
            }}
            aria-label="Pinned card"
            class="flex w-full min-w-0 max-w-full flex-col gap-2 overflow-hidden"
          >
            {/* Close is a real button in the card's header: Escape also */}
            {/* closes, but a pointer user needs a visible way. */}
            <div class="flex items-center justify-between gap-2">
              <p class="min-w-0 truncate font-display text-sm tracking-wide">
                {card().name}
              </p>
              <Button
                type="button"
                variant="bronze"
                size="sm"
                onClick={() => {
                  clearActive();
                }}
              >
                Close
              </Button>
            </div>
            <PublishedCardFace
              kind={props.kind}
              id={card().id}
              version={card().version}
              name={card().name}
              size="full"
              class="mx-auto min-w-0 max-w-full"
            />
          </aside>
        )}
      </Show>
      <CardRows kind={props.kind}>
        <For each={props.cards()}>
          {(card) => {
            onCleanup(() => {
              nameButtons.delete(card.id);
            });
            const rememberName = (element: HTMLElement): void => {
              nameButtons.set(card.id, element);
            };
            return (
              <CardListRow
                name={card.name}
                id={card.id}
                version={card.version}
                marks={card.marks}
                kind={props.kind}
                pinned={activeId() === card.id}
                controls={PINNED_CARD_ID}
                onPin={() => {
                  pinCard(card.id);
                }}
                buttonRef={rememberName}
                action={props.action?.(card)}
              />
            );
          }}
        </For>
      </CardRows>
    </div>
  );
};

export { CardList, type CardListItem };
