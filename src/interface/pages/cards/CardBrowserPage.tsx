import {
  browseCommandCards,
  commandCardCommandFromInput,
  commandCardCommitFromInput,
  commandCardFaceDetail,
  commandCardListMarks,
  commandCardInitiativeFromInput,
  commandCardSortFromInput,
  commandCardSupportFromInput,
  commandCardTraitFromInput,
  openCommandCardBrowse,
  unitCardFaceDetail,
  unitCardListMarks,
  useAuth,
  useCurrentCommandCardsQuery,
  useCurrentUnitCardsQuery,
} from '@application';
import type { CommandCardBrowseQuery } from '@application';
import {
  Card,
  CardContent,
  CardList,
  CommandCardBrowseBar,
  buttonVariants,
} from '@interface/components';
import type { CardGalleryItem } from '@interface/components';
import type { PublishedCardKind } from '@interface/lib';
import { Tabs } from '@kobalte/core/tabs';
import { Link } from '@tanstack/solid-router';
import { createMemo, createSignal, Show } from 'solid-js';
import type { JSX } from 'solid-js';
import {
  CardBrowserAuthoring,
  UnpublishedCardList,
} from './CardBrowserAuthoring';

/*
 * A fore-edge tab, in its folio's dye. The chosen tab joins the folio: no
 * lower edge, no shadow, full height. The other sits lower and in shade.
 */
const tabClass =
  'raised ground-dark texture-leather-15 rounded-t-md px-4 pt-2 pb-1.5 font-display text-sm tracking-wide outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 data-selected:pb-2.5 data-selected:shadow-none data-selected:[--edge-bottom:none] not-data-selected:brightness-75 not-data-selected:hover:brightness-90';

const sortByName = <T extends { name: string }>(cards: readonly T[]): T[] =>
  [...cards].toSorted((left, right) => left.name.localeCompare(right.name));

export function CardBrowserPage(): JSX.Element {
  const auth = useAuth();
  const [kind, setKind] = createSignal<PublishedCardKind>('command');
  const [browse, setBrowse] = createSignal<CommandCardBrowseQuery>(
    openCommandCardBrowse,
  );
  const commandCards = useCurrentCommandCardsQuery();
  const unitCards = useCurrentUnitCardsQuery();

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
  const filtersHideEveryCommandCard = createMemo(() => {
    const raw = commandCards.data;
    const shown = sortedCommandCards();
    if (raw === undefined || shown === undefined) {
      return false;
    }
    return raw.length > 0 && shown.length === 0;
  });

  const unitNames = createMemo(() => {
    const names = new Map<string, string>();
    for (const unit of unitCards.data ?? []) {
      names.set(unit.id, unit.name);
    }
    return names;
  });

  const galleryCards = createMemo((): CardGalleryItem[] => {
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
   * The folio: the leather the cards are kept on, dyed for its kind. Its
   * tab is the same dye, so choosing a kind recolours the whole book.
   */
  const folio = (): JSX.Element => (
    <div
      class={`raised ground-dark texture-leather-15 flex flex-col gap-4 rounded-md rounded-tl-none p-4 ${kind() === 'command' ? 'bg-woad' : 'bg-purple'}`}
    >
      <Show when={kind() === 'command'}>
        <CommandCardBrowseBar
          idPrefix="command-card"
          query={browse}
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
        fallback={<p class="text-muted-foreground">Loading cards…</p>}
      >
        <Show
          when={!isError()}
          fallback={
            <Card surface="notice">
              <CardContent class="py-6">
                <p class="text-destructive text-sm">
                  {errorMessage() ?? 'Failed to load cards.'}
                </p>
              </CardContent>
            </Card>
          }
        >
          <Show
            when={galleryCards().length > 0}
            fallback={
              <Card surface="notice">
                <CardContent class="py-6">
                  <p class="text-muted-foreground text-sm">
                    {filtersHideEveryCommandCard()
                      ? 'No command cards match these filters.'
                      : `No current ${kind()} cards published yet.`}
                  </p>
                </CardContent>
              </Card>
            }
          >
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
                              variant: 'iron',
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
                            variant: 'iron',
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
    </div>
  );
  return (
    <main class="container mx-auto flex min-h-full flex-col gap-6 p-4 py-8">
      <div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 class="font-display text-3xl tracking-wide">Card Browser</h1>
          <p class="record mt-2 rounded-sm px-3 py-1.5 text-sm text-muted-foreground">
            Current legal command and unit cards. Click a name to pin that card
            at full size. Edit stays a separate action.
          </p>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <CardBrowserAuthoring kind={kind} />
        </div>
      </div>

      <Tabs
        value={kind()}
        onChange={(value) => {
          setKind(value === 'unit' ? 'unit' : 'command');
        }}
      >
        <Tabs.List aria-label="Card kind" class="flex items-end gap-1">
          <Tabs.Trigger value="command" class={`${tabClass} bg-woad`}>
            Command cards
          </Tabs.Trigger>
          <Tabs.Trigger value="unit" class={`${tabClass} bg-purple`}>
            Unit cards
          </Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="command">{folio()}</Tabs.Content>
        <Tabs.Content value="unit">{folio()}</Tabs.Content>
      </Tabs>
    </main>
  );
}
