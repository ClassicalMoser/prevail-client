import { cardListGroups } from '@application';
import type { CardListMark } from '@application';
import type { PublishedCardKind } from '@interface/lib';
import {
  For,
  Show,
  createEffect,
  createMemo,
  createSignal,
  onCleanup,
} from 'solid-js';
import type { Accessor, JSX } from 'solid-js';
import { PublishedCardFace } from '../authoring/published-card-face';
import { Button } from '../button';
import { CardListRow, CardRows } from './card-list-row';

/** The pinned card's panel, which a row's name button opens and closes. */
const PINNED_CARD_ID = 'card-browser-pinned-card';

/** One card in the browser's list: what the row shows and what pinning opens. */
interface CardListItem {
  id: string;
  name: string;
  version: string;
  detail: string;
  marks: readonly CardListMark[];
}

/** Put focus back on a card's name in the list, so closing the pinned card does not drop it to the page. */
function focusCardName(
  buttons: ReadonlyMap<string, HTMLElement>,
  id: string,
): void {
  const name = buttons.get(id);
  if (name === undefined) {
    return;
  }
  name.focus();
}

/**
 * Close the pinned card on Escape. Returns the function that stops listening.
 * Escape closes only the top layer (UI.md): pressed inside an open select list
 * or the filter panel, it is theirs, so the card stays pinned.
 */
function listenForEscape(dismiss: () => void): () => void {
  const onKey = (event: KeyboardEvent): void => {
    if (event.key !== 'Escape' || event.defaultPrevented) {
      return;
    }
    const inLayer =
      event.target instanceof Element &&
      event.target.closest('[role="dialog"], [role="listbox"]') !== null;
    if (inLayer) {
      return;
    }
    dismiss();
  };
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
  cards: Accessor<readonly CardListItem[] | undefined>;
  kind: PublishedCardKind;
  action?: (card: CardListItem) => JSX.Element;
}): JSX.Element => {
  const [activeId, setActiveId] = createSignal<string | undefined>();
  const nameButtons = new Map<string, HTMLElement>();
  let dismissWatch: (() => void) | undefined = undefined;
  let activeFace: HTMLElement | undefined = undefined;

  const clearWatch = (): void => {
    dismissWatch?.();
    dismissWatch = undefined;
  };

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

  // The fact columns every row of this list shares.
  const groups = createMemo(() => cardListGroups(props.cards() ?? []));

  const activeCard = (): CardListItem | undefined => {
    const id = activeId();
    if (id === undefined) {
      return;
    }
    const card = props.cards()?.find((item) => item.id === id);
    return card;
  };

  const pinCard = (id: string): void => {
    if (activeId() === id) {
      setActiveId(undefined);
      clearWatch();
      return;
    }
    setActiveId(id);
    watchEscape();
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
            <div class="flex items-center justify-between gap-2">
              <p class="min-w-0 truncate text-sm font-medium">{card().name}</p>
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
      <CardRows groups={groups()} hasAction={props.action !== undefined}>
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
                marks={card.marks}
                groups={groups()}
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
