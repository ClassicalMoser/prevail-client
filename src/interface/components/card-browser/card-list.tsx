import type { CardListRole } from '@application';
import { markIconSrc } from '@interface/statIcon';
import type { PublishedCardKind } from '@interface/lib';
import { For, Show, createSignal, onCleanup } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';
import { PublishedCardFace } from '../authoring/published-card-face';
import { Button } from '../button';
import type { CardGalleryItem } from './card-gallery';

function markClass(role: CardListRole): string {
  if (role === 'initiative') {
    return 'bg-muted inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-sm px-1 text-xs font-medium tabular-nums';
  }
  if (role === 'detail') {
    return 'text-muted-foreground text-xs';
  }
  return 'text-muted-foreground inline-flex shrink-0 items-center gap-0.5 text-xs tabular-nums';
}

function focusCardName(id: string): void {
  const name = document.querySelector(`[data-card-name="${CSS.escape(id)}"]`);
  if (name instanceof HTMLElement) {
    name.focus();
  }
}

function listenForEscape(dismiss: () => void): () => void {
  const onKey = (event: KeyboardEvent): void => {
    if (event.key !== 'Escape') {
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
 * Clicking the name pins that card at full size in this list's own space.
 * There is no hover preview. The pin does not add, edit, or navigate.
 * One card is pinned at a time. The whole row is marked, including its action.
 */
const CardList = (props: {
  cards: Accessor<readonly CardGalleryItem[] | undefined>;
  kind: PublishedCardKind;
  action?: (card: CardGalleryItem) => JSX.Element;
}): JSX.Element => {
  const [activeId, setActiveId] = createSignal<string | undefined>();
  let dismissWatch: (() => void) | undefined = undefined;
  let activeFace: HTMLElement | undefined = undefined;
  let listRoot: HTMLDivElement | undefined;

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
    focusCardName(id);
  };

  const dismiss = (): void => {
    setActiveId(undefined);
    clearWatch();
  };

  const rememberList = (element: HTMLDivElement): void => {
    listRoot = element;
  };

  const watchEscape = (): void => {
    if (dismissWatch !== undefined) {
      return;
    }
    dismissWatch = listenForEscape(dismiss);
  };

  onCleanup(() => {
    clearWatch();
  });

  const activeCard = (): CardGalleryItem | undefined => {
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
    const width = listRoot?.clientWidth ?? 0;
    const narrow = width > 0 && width < 1024;
    if (!narrow) {
      return;
    }
    // The face mounts in this update. Scroll after it is in the document.
    queueMicrotask(() => {
      activeFace?.scrollIntoView({ block: 'nearest' });
    });
  };

  return (
    <div ref={rememberList} class="@container min-w-0">
      {/*
        The pin column is only reserved while a card is pinned.
        An empty 18rem track squeezed every row once the list was wide.
      */}
      <div
        class="flex min-w-0 flex-col gap-4"
        classList={{
          '@lg:grid': activeCard() !== undefined,
          '@lg:grid-cols-[minmax(0,1fr)_18rem]': activeCard() !== undefined,
          '@lg:items-start': activeCard() !== undefined,
          '@lg:gap-6': activeCard() !== undefined,
        }}
      >
        <ul class="flex min-w-0 flex-col @lg:col-start-1 @lg:row-start-1">
          <For each={props.cards()}>
            {(card) => (
              <li
                class="flex min-w-0 flex-col gap-2 border-b py-3 last:border-b-0 @md:flex-row @md:items-start @md:justify-between @md:gap-3"
                classList={{ 'bg-muted': activeId() === card.id }}
              >
                <button
                  type="button"
                  data-card-name={card.id}
                  class="focus-visible:ring-ring grid w-full min-w-0 flex-1 grid-cols-[minmax(8rem,12rem)_minmax(0,1fr)_auto] items-start gap-x-3 gap-y-1 text-left outline-none focus-visible:ring-2"
                  aria-current={activeId() === card.id ? 'true' : undefined}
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
                            <Show when={mark.role === 'initiative'}>
                              <span class="sr-only">Initiative </span>
                            </Show>
                            <Show when={src !== undefined}>
                              <img
                                src={src}
                                alt={mark.text === '' ? mark.label : ''}
                                class="size-4 object-contain"
                              />
                            </Show>
                            <Show when={mark.text !== ''}>
                              <span>{mark.text}</span>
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
                          {mark.text}
                          <span class="sr-only"> cost</span>
                        </>
                      )}
                    </For>
                  </span>
                </button>
                <Show when={props.action}>{(action) => action()(card)}</Show>
              </li>
            )}
          </For>
        </ul>
        <Show when={activeCard()}>
          {(card) => (
            <aside
              ref={(element) => {
                activeFace = element;
              }}
              aria-label="Pinned card"
              class="border-border bg-card order-first flex flex-col gap-2 rounded-lg border p-3 @lg:sticky @lg:top-4 @lg:order-none @lg:col-start-2 @lg:row-start-1"
            >
              <div class="flex items-center justify-between gap-2">
                <p class="min-w-0 truncate text-sm font-medium">
                  {card().name}
                </p>
                <Button
                  type="button"
                  variant="ghost"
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
                class="mx-auto"
              />
            </aside>
          )}
        </Show>
      </div>
    </div>
  );
};

export { CardList };
