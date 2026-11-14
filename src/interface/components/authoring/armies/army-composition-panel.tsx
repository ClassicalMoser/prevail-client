import { commandCardsInInitiativeOrder } from '@application';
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
 * A met rule is quiet; an unmet one is in full ink, since it is what is left
 * to do. Not red: the budget cannot yet tell a shortfall, which is normal
 * while building, from an excess, which is a real breach.
 */
const noteClass = (ok: boolean): string => {
  if (ok) {
    return 'text-muted-foreground';
  }
  return 'text-foreground';
};

// TODO(wrong): met and unmet differ only by ink (muted against full), a colour-only signal with nothing for a screen reader, and the note strings are built here from budget values (UI.md: names come from application). Settle with application strings that carry the state, and a visible mark for unmet.
const CompositionNotes = (props: {
  budget: Accessor<ArmyBudgetProjection>;
  isModeValid: Accessor<boolean>;
}): JSX.Element => (
  <p class="flex flex-wrap gap-x-2 gap-y-1 text-xs">
    <Show when={props.budget().rules.maxArmyCost !== null}>
      <span class={noteClass(props.budget().satisfied.cost)}>
        Cost {props.budget().totalCost}/{props.budget().rules.maxArmyCost}
      </span>
    </Show>
    <Show when={props.budget().rules.minMoraleValue !== null}>
      <span class={noteClass(props.budget().satisfied.morale)}>
        Morale {props.budget().totalMorale}/
        {props.budget().rules.minMoraleValue}+
      </span>
    </Show>
    <span class={noteClass(props.budget().satisfied.unitTypes)}>
      Types {props.budget().unitTypeSlotsUsed}/{props.budget().unitTypeSlotsMax}
    </span>
    <Show when={props.budget().commandCardMax !== undefined}>
      <span class={noteClass(props.budget().satisfied.commandTotal)}>
        Commands {props.budget().commandCardCount}/
        {props.budget().commandCardMax}
      </span>
    </Show>
    <Show when={props.budget().rules.cardsPerInitiative !== null}>
      <For each={Object.entries(props.budget().cardsByInitiative)}>
        {([initiative, count]) => (
          <span
            class={noteClass(
              props.budget().satisfied.byInitiative[Number(initiative)] ===
                true,
            )}
          >
            Init {initiative}: {count}/{props.budget().rules.cardsPerInitiative}
          </span>
        )}
      </For>
    </Show>
    <Show when={!props.isModeValid()}>
      <span class="font-medium text-foreground">Not legal yet</span>
    </Show>
  </p>
);

/**
 // TODO(misleading): the panel is sable-dyed hide (bg-sable texture-leather-15), not wood.
 * The army as it stands, on a wood panel. The name and army type live in the page bar.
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
