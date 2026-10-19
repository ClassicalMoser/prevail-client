import {
  browseCommandCards,
  commandCardCommandFromInput,
  commandCardCommitFromInput,
  commandCardFaceDetail,
  commandCardListMarks,
  commandCardInitiativeFromInput,
  commandCardSortFromInput,
  commandCardSupportFromInput,
  openCommandCardBrowse,
} from '@application';
import type { CommandCardBrowseQuery } from '@application';
import type { CommandCard } from '@classicalmoser/prevail-rules/domain';
import { createMemo, createSignal, Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';
import { Button } from '@interface/components/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@interface/components/card';
import {
  CardList,
  CommandCardBrowseBar,
} from '@interface/components/card-browser';
import type { CardGalleryItem } from '@interface/components/card-browser';

const toGalleryItem = (
  card: CommandCard,
  unitNames: ReadonlyMap<string, string>,
): CardGalleryItem => ({
  id: card.id,
  name: card.name,
  version: card.version,
  detail: commandCardFaceDetail(card),
  marks: commandCardListMarks(card, unitNames),
});

export const ArmyCommandCardsSection = (props: {
  region: 'built' | 'available';
  unitNames: Accessor<ReadonlyMap<string, string>>;
  commandCards: Accessor<CommandCard[]>;
  catalog: Accessor<CommandCard[] | undefined>;
  isCatalogLoading: Accessor<boolean>;
  canAddCommand: (card: CommandCard) => boolean;
  onAdd: (card: CommandCard) => void;
  onRemove: (listIndex: number) => void;
}): JSX.Element => {
  const [browse, setBrowse] = createSignal<CommandCardBrowseQuery>(
    openCommandCardBrowse,
  );

  const available = createMemo(() => {
    const catalog = props.catalog();
    if (catalog === undefined) {
      return;
    }
    const browsed = browseCommandCards(catalog, browse());
    return browsed;
  });

  const rosterItems = createMemo(() =>
    props.commandCards().map((card) => toGalleryItem(card, props.unitNames())),
  );
  const availableItems = createMemo(() =>
    (available() ?? []).map((card) => toGalleryItem(card, props.unitNames())),
  );

  const cardById = (id: string): CommandCard | undefined => {
    const inArmy = props.commandCards().find((card) => card.id === id);
    if (inArmy !== undefined) {
      return inArmy;
    }
    const inCatalog = (available() ?? []).find((card) => card.id === id);
    return inCatalog;
  };

  const canAdd = (id: string): boolean => {
    const card = cardById(id);
    if (card === undefined) {
      return false;
    }
    return props.canAddCommand(card);
  };

  return (
    <Show
      when={props.region === 'built'}
      fallback={
        <Card>
          <CardHeader>
            <CardTitle>Add command cards</CardTitle>
            <CardDescription>
              No duplicate cards. When the mode sets cards-per-initiative, you
              cannot exceed that count per initiative (or the army total). Click
              a name to pin that card at full size. Add stays a separate action.
            </CardDescription>
          </CardHeader>
          <CardContent class="flex flex-col gap-4">
            <Show
              when={!props.isCatalogLoading()}
              fallback={
                <p class="text-muted-foreground text-sm">
                  Loading command cards…
                </p>
              }
            >
              <CommandCardBrowseBar
                idPrefix="army-command"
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
                  setBrowse({ ...browse(), support });
                }}
                onCommand={(value) => {
                  const command = commandCardCommandFromInput(value);
                  if (command === undefined) {
                    return;
                  }
                  setBrowse({ ...browse(), command });
                }}
              />
              <Show
                when={availableItems().length > 0}
                fallback={
                  <p class="text-muted-foreground text-sm">
                    {(props.catalog()?.length ?? 0) > 0
                      ? 'No command cards match these filters.'
                      : 'No current command cards available.'}
                  </p>
                }
              >
                <CardList
                  cards={availableItems}
                  kind="command"
                  action={(item) => (
                    <Button
                      type="button"
                      size="sm"
                      disabled={!canAdd(item.id)}
                      onClick={() => {
                        const card = cardById(item.id);
                        if (card !== undefined) {
                          props.onAdd(card);
                        }
                      }}
                    >
                      Add
                    </Button>
                  )}
                />
              </Show>
            </Show>
          </CardContent>
        </Card>
      }
    >
      <section aria-labelledby="army-commands-built-heading">
        <h3 id="army-commands-built-heading" class="font-heading mb-2 text-sm">
          Command cards
        </h3>
        <Show
          when={props.commandCards().length > 0}
          fallback={
            <p class="text-muted-foreground text-sm">
              No command cards in this army yet.
            </p>
          }
        >
          <CardList
            cards={rosterItems}
            kind="command"
            action={(item) => (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  const index = props
                    .commandCards()
                    .findIndex((card) => card.id === item.id);
                  if (index !== -1) {
                    props.onRemove(index);
                  }
                }}
              >
                Remove
              </Button>
            )}
          />
        </Show>
      </section>
    </Show>
  );
};
