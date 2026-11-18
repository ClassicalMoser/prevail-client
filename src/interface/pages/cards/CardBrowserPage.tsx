import {
  browseCommandCards,
  commandCardBrowseFiltersCleared,
  commandCardCommandFromInput,
  commandCardCommitFromInput,
  commandCardFaceDetail,
  commandCardInitiativeFromInput,
  commandCardListMarks,
  commandCardQueries,
  commandCardSortFromInput,
  commandCardSupportFromInput,
  commandCardTraitFromInput,
  openCommandCardBrowse,
  unitCardFaceDetail,
  unitCardListMarks,
  unitCardQueries,
  useAuth,
  useCurrentCardsQuery,
} from '@application';
import type { CommandCardBrowseQuery } from '@application';
import {
  CARD_KIND_DYES,
  CardList,
  CommandCardBrowseBar,
  FolioTabs,
  buttonVariants,
  Page,
  TableTop,
  TitlePlate,
} from '@interface/components';
import type { CardListItem, FolioTab } from '@interface/components';
import type { PublishedCardKind } from '@interface/lib';
import { Link } from '@tanstack/solid-router';
import { createMemo, createSignal, Show } from 'solid-js';
import type { JSX } from 'solid-js';
import {
  CardBrowserAuthoring,
  UnpublishedCardList,
} from './CardBrowserAuthoring';

/** Command and unit cards each keep their dye, here and in the army builder. */
const cardKindTabs: readonly FolioTab<PublishedCardKind>[] = [
  { value: 'command', label: 'Command cards', dye: CARD_KIND_DYES.command },
  { value: 'unit', label: 'Unit cards', dye: CARD_KIND_DYES.unit },
];

// Unit cards are listed by name; command cards are sorted by the author's
// browse query instead.
const sortByName = <T extends { name: string }>(cards: readonly T[]): T[] =>
  [...cards].toSorted((left, right) => left.name.localeCompare(right.name));

/**
 * The card browser: anyone can look through the published command and unit
 * cards by kind, and filter and sort the command cards; a signed-in author also
 * gets edit links and the unpublished list. Mounted by `cards/route.tsx` at
 * `/cards`. It calls `useAuth` and both current-card queries, keeps the chosen
 * kind and the filter query, and hands rows to `CardList`.
 */
export function CardBrowserPage(): JSX.Element {
  const auth = useAuth();
  const [kind, setKind] = createSignal<PublishedCardKind>('command');
  const [browse, setBrowse] = createSignal<CommandCardBrowseQuery>(
    openCommandCardBrowse,
  );
  const commandCards = useCurrentCardsQuery(commandCardQueries);
  const unitCards = useCurrentCardsQuery(unitCardQueries);

  const sortedCommandCards = createMemo(() => {
    const cards = commandCards.data;
    if (cards === undefined) {
      return;
    }
    const browsed = browseCommandCards(cards, browse());
    return browsed;
  });
  const sortedUnitCards = createMemo(() =>
    unitCards.data === undefined ? undefined : sortByName(unitCards.data),
  );
  // So the empty state can say whether the filters hid the cards or none are
  // published.
  const filtersHideEveryCommandCard = createMemo(() => {
    const raw = commandCards.data;
    const shown = sortedCommandCards();
    if (raw === undefined || shown === undefined) {
      return false;
    }
    return raw.length > 0 && shown.length === 0;
  });

  // A command card's unit support names units by id; the list shows their
  // names.
  const unitNames = createMemo(() => {
    const names = new Map<string, string>();
    for (const unit of unitCards.data ?? []) {
      names.set(unit.id, unit.name);
    }
    return names;
  });

  // Both kinds are shown through one list shape, so the list does not know
  // which kind it holds.
  const galleryCards = createMemo((): CardListItem[] => {
    if (kind() === 'command') {
      const names = unitNames();
      return (sortedCommandCards() ?? []).map((card) => ({
        id: card.id,
        name: card.name,
        version: card.version,
        detail: commandCardFaceDetail(card),
        marks: commandCardListMarks(card, names),
      }));
    }
    return (sortedUnitCards() ?? []).map((card) => ({
      id: card.id,
      name: card.name,
      version: card.version,
      detail: unitCardFaceDetail(card),
      marks: unitCardListMarks(card),
    }));
  });

  // What the published set holds, so the unpublished list can show only what it
  // lacks.
  const currentIds = createMemo(() => {
    const cards = kind() === 'command' ? commandCards.data : unitCards.data;
    const ids = new Set((cards ?? []).map((card) => card.id));
    return ids;
  });

  const isLoading = (): boolean =>
    kind() === 'command' ? commandCards.isLoading : unitCards.isLoading;

  const isError = (): boolean =>
    kind() === 'command' ? commandCards.isError : unitCards.isError;

  const errorMessage = (): string | undefined =>
    kind() === 'command'
      ? commandCards.error?.message
      : unitCards.error?.message;

  /*
   * What the folio holds for the chosen kind. Everything scoped to the kind
   * is inside, the authoring tools too. The stone above carries only the
   * inscription.
   */
  const folio = (): JSX.Element => (
    <>
      <CardBrowserAuthoring kind={kind} />
      <Show when={kind() === 'command'}>
        <CommandCardBrowseBar
          idPrefix="command-card"
          query={browse}
          onClear={() => {
            setBrowse(commandCardBrowseFiltersCleared(browse()));
          }}
          // Each filter control hands back text; application reads it as a
          // filter, and an unreadable value leaves the query as it was.
          onSort={(value) => {
            const sort = commandCardSortFromInput(value);
            if (sort === undefined) {
              return;
            }
            setBrowse({ ...browse(), sort });
          }}
          onInitiative={(value) => {
            const initiative = commandCardInitiativeFromInput(value);
            if (initiative === undefined) {
              return;
            }
            setBrowse({ ...browse(), initiative });
          }}
          onCommit={(value) => {
            const commit = commandCardCommitFromInput(value);
            if (commit === undefined) {
              return;
            }
            setBrowse({ ...browse(), commit });
          }}
          onSupport={(value) => {
            const support = commandCardSupportFromInput(value);
            if (support === undefined) {
              return;
            }
            // Choosing another kind of support clears the trait and unit type
            // filters, which belong to the kind that was dropped.
            const trait = support === 'trait' ? browse().trait : 'any';
            const unitTypeId =
              support === 'unitType' ? browse().unitTypeId : 'any';
            setBrowse({ ...browse(), support, trait, unitTypeId });
          }}
          onTrait={(value) => {
            const trait = commandCardTraitFromInput(value);
            if (trait === undefined) {
              return;
            }
            setBrowse({ ...browse(), trait });
          }}
          onCommand={(value) => {
            const command = commandCardCommandFromInput(value);
            if (command === undefined) {
              return;
            }
            setBrowse({ ...browse(), command });
          }}
        />
      </Show>

      <Show
        when={!isLoading()}
        // TODO(wrong): the load wait and the error below are plain text with no live region or `role="alert"`. Settle with the live region decision in `RootLayout`.
        fallback={<p class="text-muted-foreground">Loading cards…</p>}
      >
        <Show
          when={!isError()}
          fallback={
            <p class="record rounded-sm px-3 py-4 text-sm text-destructive">
              {errorMessage() ?? 'Failed to load cards.'}
            </p>
          }
        >
          <Show
            when={galleryCards().length > 0}
            fallback={
              <p class="record rounded-sm px-3 py-4 text-sm text-muted-foreground">
                {filtersHideEveryCommandCard()
                  ? 'No command cards match these filters.'
                  : `No current ${kind()} cards published yet.`}
              </p>
            }
          >
            {/* TODO(wrong): every row's link is named "Edit"; see `CardBrowserAuthoring`. */}
            <CardList
              cards={galleryCards}
              kind={kind()}
              action={
                auth.isAuthenticated()
                  ? (card) => (
                      <Show
                        when={kind() === 'command'}
                        fallback={
                          <Link
                            to="/unit-cards/$cardId"
                            params={{ cardId: card.id }}
                            class={buttonVariants({
                              variant: 'bronze',
                              size: 'sm',
                            })}
                          >
                            Edit
                          </Link>
                        }
                      >
                        <Link
                          to="/command-cards/$cardId"
                          params={{ cardId: card.id }}
                          class={buttonVariants({
                            variant: 'bronze',
                            size: 'sm',
                          })}
                        >
                          Edit
                        </Link>
                      </Show>
                    )
                  : undefined
              }
            />
          </Show>
        </Show>
      </Show>
      <UnpublishedCardList kind={kind} currentIds={currentIds} />
    </>
  );
  return (
    <Page class="min-h-full">
      {/* The browser lies on a bounded oak table; the kind is a tab on the */}
      {/* folio, since it changes the whole panel. */}
      <TableTop head={<TitlePlate>Card Browser</TitlePlate>}>
        <FolioTabs
          label="Card kind"
          tabs={cardKindTabs}
          value={kind()}
          onChange={setKind}
        >
          {folio()}
        </FolioTabs>
      </TableTop>
    </Page>
  );
}
