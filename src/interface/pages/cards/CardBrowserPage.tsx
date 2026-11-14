import {
  browseCommandCards,
  commandCardCommandFromInput,
  commandCardCommitFromInput,
  commandCardFaceDetail,
  commandCardBrowseFiltersCleared,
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
  CARD_KIND_DYES,
  CardList,
  CommandCardBrowseBar,
  FolioTabs,
  buttonVariants,
  Page,
  PageHeader,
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
      <div class="@container">
        <div class="flex flex-col gap-3 @wide:flex-row @wide:items-start @wide:justify-between">
          <p class="max-w-prose text-sm text-muted-foreground">
            Current legal {kind()} cards. Click a name to pin that card at full
            size. Edit stays a separate action.
          </p>
          <CardBrowserAuthoring kind={kind} />
        </div>
      </div>
      <Show when={kind() === 'command'}>
        <CommandCardBrowseBar
          idPrefix="command-card"
          query={browse}
          onClear={() => {
            setBrowse(commandCardBrowseFiltersCleared(browse()));
          }}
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
      <PageHeader title="Card Browser" />

      <FolioTabs
        label="Card kind"
        tabs={cardKindTabs}
        value={kind()}
        onChange={setKind}
      >
        {folio()}
      </FolioTabs>
    </Page>
  );
}
