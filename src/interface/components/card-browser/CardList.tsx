import type { CardListMark } from '@application';
import type { PublishedCardKind } from '@interface/lib';
import { For } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';
import type { CardPin } from '../drawer/useCardPin';
import { CardListRow, CardRows } from './CardListRow';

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
  /** A unit card's artwork, which leads its row; null for none, or a command card. */
  imageUrl: string | null;
}

/**
 * Name and stats for each card.
 * Clicking the name pins that card at full size in the page's drawer
 * (`CardDrawer`), so the rows keep their width.
 * There is no hover preview. The pin does not add, edit, or navigate.
 * One card is pinned at a time. The pinned row is marked, including its action.
 */
// Mounted by `CardBrowserPage`, which owns the pin and its drawer.
const CardList = (props: {
  /** The cards to list, or undefined while they load. */
  cards: Accessor<readonly CardListItem[] | undefined>;
  /** Which kind of card, which decides the row's layout. */
  kind: PublishedCardKind;
  /** The page's pinned card and its drawer. */
  pin: CardPin;
  /** A control for the row's end, such as Add to army; owned by the page. */
  action?: (card: CardListItem) => JSX.Element;
}): JSX.Element => (
  <div class="@container flex w-full min-w-0 flex-col gap-4">
    <CardRows kind={props.kind}>
      <For each={props.cards()}>
        {(card) => (
          <CardListRow
            name={card.name}
            id={card.id}
            version={card.version}
            marks={card.marks}
            imageUrl={card.imageUrl}
            kind={props.kind}
            pinned={props.pin.shows(props.kind, card.id)}
            controls={props.pin.drawer.id}
            onPin={() => {
              props.pin.pin({
                kind: props.kind,
                id: card.id,
                version: card.version,
                name: card.name,
                marks: card.marks,
              });
            }}
            action={props.action?.(card)}
          />
        )}
      </For>
    </CardRows>
  </div>
);

export { CardList, type CardListItem };
