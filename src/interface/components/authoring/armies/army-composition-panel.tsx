import {
  armyCompositionNotes,
  commandCardsInInitiativeOrder,
} from '@application';
import { Check } from 'lucide-solid';
import type { ArmyBudgetProjection, ArmyCardAction } from '@application';
import type {
  Army,
  CommandCard,
  UnitType,
} from '@classicalmoser/prevail-rules/domain';
import { createEffect, createMemo, For, Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';
import { ArmyCardActionButtons } from './army-card-actions';
import type { ArmyPinnedCard } from './army-card-face';
import {
  ArmyCardList,
  commandListCard,
  unitListCard,
  unitNamesById,
} from './army-card-list';
import type { ArmyListCard } from './army-card-list';

/*
 * A met rule is quiet and carries a check; an unmet one is in full ink with
 * no check, since it is what is left to do. Shape tells them apart as well as
 * ink, and each is read with its state in words. Not red: the budget cannot
 * yet tell a shortfall, which is normal while building, from an excess, which
 * is a real breach.
 */
const CompositionNotes = (props: {
  budget: Accessor<ArmyBudgetProjection>;
  isModeValid: Accessor<boolean>;
}): JSX.Element => (
  <ul class="flex flex-wrap gap-x-3 gap-y-1 text-xs">
    <For each={armyCompositionNotes(props.budget())}>
      {(note) => (
        <li
          class={`inline-flex items-center gap-0.5 ${note.met ? 'text-muted-foreground' : 'text-foreground'}`}
        >
          <Show when={note.met}>
            <Check class="size-3" aria-hidden="true" />
          </Show>
          <span aria-hidden="true">{note.text}</span>
          <span class="sr-only">{note.label}</span>
        </li>
      )}
    </For>
    <Show when={!props.isModeValid()}>
      <li class="font-medium text-foreground">Not legal yet</li>
    </Show>
  </ul>
);

/**
 * The army as it stands, on a sable-dyed hide folio. The name and army type live in the page bar.
 * Legality stays put. Units and command cards share one scroll.
 * Counts match the browser. The magnified card lives in the page drawer.
 */
export const ArmyCompositionPanel = (props: {
  army: Accessor<Army>;
  budget: Accessor<ArmyBudgetProjection | undefined>;
  isModeValid: Accessor<boolean>;
  unitCatalog: Accessor<UnitType[] | undefined>;
  commandCatalog: Accessor<CommandCard[] | undefined>;
  pinned: Accessor<ArmyPinnedCard | undefined>;
  onPin: (card: ArmyPinnedCard) => void;
  onClosePin: () => void;
  cardAction: (
    kind: 'unit' | 'command',
    id: string,
  ) => ArmyCardAction | undefined;
  onSetUnitCount: (id: string, count: number) => void;
  onAddCommandCard: (id: string) => void;
  onRemoveCommandCard: (id: string) => void;
}): JSX.Element => {
  const commandCards = createMemo(() => {
    const ordered = commandCardsInInitiativeOrder(props.army().commandCards);
    return ordered;
  });

  const unitRows = createMemo(() => {
    const rows = props.army().units.map((unit) => {
      const row = unitListCard(unit.unitType);
      return row;
    });
    return rows;
  });

  const commandRows = createMemo(() => {
    const names = unitNamesById(props.unitCatalog(), props.army().units);
    const rows = commandCards().map((card) => {
      const row = commandListCard(card, names);
      return row;
    });
    return rows;
  });

  const rosterPin = createMemo(() => {
    const pin = props.pinned();
    if (pin === undefined || pin.pane !== 'roster') {
      return;
    }
    const listed =
      pin.kind === 'unit'
        ? unitRows().some((row) => row.id === pin.id)
        : commandRows().some((row) => row.id === pin.id);
    if (!listed) {
      return;
    }
    return pin;
  });

  // Removing the last copy drops the row, so the stored pin goes with it.
  createEffect(() => {
    const pin = props.pinned();
    if (pin === undefined || pin.pane !== 'roster') {
      return;
    }
    const present =
      pin.kind === 'unit'
        ? props.army().units.some((unit) => unit.unitType.id === pin.id)
        : props.army().commandCards.some((card) => card.id === pin.id);
    if (present) {
      return;
    }
    props.onClosePin();
  });

  const pinRosterCard = (card: ArmyListCard): void => {
    const pinned: ArmyPinnedCard = {
      pane: 'roster',
      kind: card.kind,
      id: card.id,
      version: card.version,
      name: card.name,
      marks: card.marks,
    };
    props.onPin(pinned);
  };

  const rowControls = (card: Accessor<ArmyListCard>): JSX.Element => (
    <ArmyCardActionButtons
      action={() => props.cardAction(card().kind, card().id)}
      onSetUnitCount={props.onSetUnitCount}
      onAddCommandCard={props.onAddCommandCard}
      onRemoveCommandCard={props.onRemoveCommandCard}
    />
  );

  return (
    <section
      class="ground-dark texture-leather-15 flex min-h-0 min-w-0 flex-1 flex-col gap-4 overflow-hidden rounded-xl bg-sable p-3 raised"
      aria-labelledby="army-roster-heading"
    >
      <h2 id="army-roster-heading" class="sr-only">
        Roster
      </h2>
      <div class="flex shrink-0 flex-col gap-2">
        <Show when={props.budget()}>
          {(budget) => (
            <CompositionNotes budget={budget} isModeValid={props.isModeValid} />
          )}
        </Show>
      </div>

      <div class="min-h-0 flex-1 overflow-y-auto overscroll-y-contain">
        <div class="flex flex-col gap-5 pb-2">
          <section
            class="flex flex-col gap-2"
            aria-labelledby="army-units-heading"
          >
            <h3 id="army-units-heading" class="text-sm font-medium">
              Units
            </h3>
            <Show
              when={unitRows().length > 0}
              fallback={
                <p class="text-muted-foreground text-sm">No units yet.</p>
              }
            >
              <ArmyCardList
                pane="roster"
                cards={unitRows}
                pinnedId={() => rosterPin()?.id}
                pinnedKind={() => rosterPin()?.kind}
                onPin={pinRosterCard}
                action={rowControls}
              />
            </Show>
          </section>

          <section
            class="flex flex-col gap-2"
            aria-labelledby="army-commands-heading"
          >
            <h3 id="army-commands-heading" class="text-sm font-medium">
              Command cards
            </h3>
            <Show
              when={commandRows().length > 0}
              fallback={
                <p class="text-muted-foreground text-sm">
                  No command cards yet.
                </p>
              }
            >
              <ArmyCardList
                pane="roster"
                cards={commandRows}
                pinnedId={() => rosterPin()?.id}
                pinnedKind={() => rosterPin()?.kind}
                onPin={pinRosterCard}
                action={rowControls}
              />
            </Show>
          </section>
        </div>
      </div>
    </section>
  );
};
