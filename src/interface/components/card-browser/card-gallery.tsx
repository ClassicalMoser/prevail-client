import type { CardListMark } from '@application';
import { cardSvgUrl } from '@interface/lib';
import type { PublishedCardKind } from '@interface/lib';
import { For, Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';

interface CardGalleryItem {
  id: string;
  name: string;
  version: string;
  detail: string;
  marks: readonly CardListMark[];
}

const CardGallery = (props: {
  cards: Accessor<readonly CardGalleryItem[] | undefined>;
  kind: PublishedCardKind;
  action?: (card: CardGalleryItem) => JSX.Element;
}): JSX.Element => (
  <ul class="grid gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
    <For each={props.cards()}>
      {(card) => (
        <li class="flex flex-col gap-2">
          <div class="overflow-hidden rounded-lg border bg-paper shadow-sm">
            <img
              src={cardSvgUrl(props.kind, card.id, card.version)}
              alt={card.name}
              loading="lazy"
              class="aspect-5/7 w-full object-contain"
            />
          </div>
          <div class="flex flex-col gap-2 px-1">
            <div>
              <p class="text-sm font-medium leading-tight">{card.name}</p>
              <p class="text-sm leading-tight">{card.detail}</p>
              <p class="text-muted-foreground text-xs">{card.version}</p>
            </div>
            <Show when={props.action}>{(action) => action()(card)}</Show>
          </div>
        </li>
      )}
    </For>
  </ul>
);

export { type CardGalleryItem, CardGallery };
