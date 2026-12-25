import type { CardListMark } from '@application';
import type { PublishedCardKind } from '@interface/lib';
import { createSignal } from 'solid-js';
import type { Accessor } from 'solid-js';
import { useDrawer } from './useDrawer';
import type { DrawerState } from './useDrawer';

/**
 * One card put in a list's drawer at full size. Built by a list row when it
 * is pinned; read by `CardDrawer`, and by the rows, which mark the one whose
 * card is out.
 */
interface PinnedCard {
  /** Which kind of card, for its image path. */
  kind: PublishedCardKind;
  /** The card's id. */
  id: string;
  /** The card's version, for its image path. */
  version: string;
  /** The card's name, lettered at the drawer's head. */
  name: string;
  /** The row's marks: the card's text, read beside its image. */
  marks: readonly CardListMark[];
}

/**
 * A list's pinned card and the drawer it lies in. Built by `useCardPin`;
 * read by the list's rows and by `CardDrawer`.
 */
interface CardPin {
  /**
   * The card last pinned. It stays in the drawer when the drawer is pushed
   * in, so the pull opens it again; `undefined` until a card is pinned.
   */
  card: Accessor<PinnedCard | undefined>;
  /** The drawer the card lies in. */
  drawer: DrawerState;
  /** Whether this card is the one out in the drawer, so its row is marked. */
  shows: (kind: PublishedCardKind, id: string) => boolean;
  /** A row's pin was pressed: its card goes in the drawer, or, if already out, the drawer closes. */
  pin: (card: PinnedCard) => void;
}

/**
 * The pinned card of a page's lists, one at a time, and its drawer. Owned
 * by the page that lays the lists out (`CardBrowserPage`, `ArmyEditorForm`),
 * which mounts one `CardDrawer` and hands the pin to each list. A card
 * leaving a list does not leave the drawer: it is still the card the player
 * pinned, and the drawer shows it until they pin another.
 */
function useCardPin(): CardPin {
  // The card last pinned, owned here and written only by `pin`.
  const [card, setCard] = createSignal<PinnedCard | undefined>();
  const drawer = useDrawer();

  const shows = (kind: PublishedCardKind, id: string): boolean => {
    const current = card();
    const out =
      drawer.open() &&
      current !== undefined &&
      current.kind === kind &&
      current.id === id;
    // Whether the player sees this card in the drawer now.
    return out;
  };

  const pin = (next: PinnedCard): void => {
    // Pressing the pin of the card already out pushes the drawer in.
    if (shows(next.kind, next.id)) {
      drawer.close();
      return;
    }

    // Any other card goes in the drawer, which comes out to show it.
    setCard(next);
    drawer.show();
  };

  // The pinned card, its drawer, and how a row works them.
  const cardPin: CardPin = { card, drawer, shows, pin };
  return cardPin;
}

export { type CardPin, type PinnedCard, useCardPin };
