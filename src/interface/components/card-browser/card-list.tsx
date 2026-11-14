import type { CardListMark, CardListRole } from '@application';
import { markIconSrc } from '@interface/statIcon';
import type { PublishedCardKind } from '@interface/lib';
import { For, Show, createEffect, createSignal, onCleanup } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';
import { PublishedCardFace } from '../authoring/published-card-face';
import { Button } from '../button';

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

/** How a row draws each mark: initiative is a raised cloth tag, the rest small muted figures. */
function markClass(role: CardListRole): string {
  if (role === 'initiative') {
    return 'raised ground-dark texture-fabric-7 inline-flex h-6 min-w-6 shrink-0 items-center justify-center rounded-sm bg-kermes px-1.5 font-body font-bold text-sm tabular-nums';
  }
  if (role === 'detail') {
    return 'text-muted-foreground text-xs';
  }
  return 'text-muted-foreground inline-flex shrink-0 items-center gap-0.5 text-xs tabular-nums';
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
      <ul class="flex w-full min-w-0 flex-col gap-1.5">
        <For each={props.cards()}>
          {(card) => {
            onCleanup(() => {
              nameButtons.delete(card.id);
            });
            const rememberName = (element: HTMLElement): void => {
              nameButtons.set(card.id, element);
            };
            return (
              <li
                class={`raised ground-light texture-leather-30 flex w-full min-w-0 flex-col rounded-sm hover:brightness-105 @md:flex-row @md:items-stretch ${activeId() === card.id ? 'bg-weld' : 'bg-leather'}`}
              >
                <button
                  type="button"
                  ref={rememberName}
                  class=" grid min-h-full w-full min-w-0 flex-1 grid-cols-[minmax(0,12rem)_minmax(0,1fr)_auto] items-start gap-x-3 gap-y-1 py-3 pr-3 pl-3 text-left  "
                  aria-expanded={activeId() === card.id}
                  aria-controls={PINNED_CARD_ID}
                  onClick={() => {
                    pinCard(card.id);
                  }}
                >
                  <span class="sr-only">Pin this card at full size. </span>
                  <span class="truncate text-sm font-medium">{card.name}</span>
                  <span class="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                    <For
                      each={card.marks.filter((mark) => mark.role !== 'cost')}
                    >
                      {(mark) => {
                        const src = markIconSrc(mark.icon);
                        return (
                          <span class={markClass(mark.role)}>
                            <span class="sr-only">{mark.label}</span>
                            <Show when={src !== undefined}>
                              <img
                                src={src}
                                alt=""
                                class="size-4 object-contain"
                              />
                            </Show>
                            <Show when={mark.text !== ''}>
                              <span aria-hidden="true">{mark.text}</span>
                            </Show>
                          </span>
                        );
                      }}
                    </For>
                  </span>
                  <span class="shrink-0 text-right text-sm font-medium tabular-nums whitespace-nowrap">
                    <For
                      each={card.marks.filter((mark) => mark.role === 'cost')}
                    >
                      {(mark) => (
                        <>
                          <span aria-hidden="true">{mark.text}</span>
                          <span class="sr-only">{mark.label}</span>
                        </>
                      )}
                    </For>
                  </span>
                </button>
                <Show when={props.action}>
                  {(action) => (
                    <div class="flex shrink-0 items-center px-3 pb-3 @md:py-3 @md:pl-0">
                      {action()(card)}
                    </div>
                  )}
                </Show>
              </li>
            );
          }}
        </For>
      </ul>
    </div>
  );
};

export { CardList, type CardListItem };
