import {
  armyCompositionNotes,
  commandCardsInInitiativeOrder,
} from '@application';
import { Check } from 'lucide-solid';
import type {
  Army,
  ArmyCompositionStatus,
  CommandCard,
  UnitType,
} from '@classicalmoser/prevail-rules/domain';
import { createMemo, For, Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';
import { cardSurfaceClass } from '../../card';
import type { CardPin } from '../../drawer/useCardPin';
import { ArmyCardActionButtons } from './ArmyCardActions';
import type { ArmyRowActions } from './ArmyCardActions';
import {
  ArmyCardList,
  commandListCard,
  unitListCard,
  unitNamesById,
} from './ArmyCardList';
import type { ArmyListCard } from './ArmyCardList';

/*
 * A met rule is quiet and carries a check; an unmet one is in full ink with
 * no check, since it is what is left to do. Shape tells them apart as well as
 * ink, and each is read with its state in words. Not red: the budget cannot
 * yet tell a shortfall, which is normal while building, from an excess, which
 * is a real breach.
 */
const CompositionNotes = (props: {
  /** What the army costs and holds against the mode's limits. */
  budget: Accessor<ArmyCompositionStatus>;
  /**
   * Whether the army meets its mode's rules; when it does not, the list says
   * so.
   */
  isModeValid: Accessor<boolean>;
}): JSX.Element => (
  <ul class="flex flex-wrap gap-x-3 gap-y-1 text-xs">
    <For each={armyCompositionNotes(props.budget())}>
      {(note) => (
        <li
          class={`inline-flex items-center gap-0.5 ${note.met ? 'text-muted-foreground' : 'text-foreground'}`}
        >
          {/* The check is a picture of state that the screen-reader text */}
          {/* already says, so it is hidden from assistive tech. */}
          <Show when={note.met}>
            <Check class="size-3" aria-hidden="true" />
          </Show>
          {/* The short text is for the eye; the longer label, with the state */}
          {/* in words, is for a screen reader. */}
          <span aria-hidden="true">{note.text}</span>
          <span class="sr-only">{note.label}</span>
        </li>
      )}
    </For>
    <Show when={!props.isModeValid()}>
      <li class="font-body text-foreground">Not legal yet</li>
    </Show>
  </ul>
);

/**
 * The army as it stands, on a madder-dyed cloth folio. The name and army type live in the page bar.
 * Legality stays put. Units and command cards share one scroll.
 * Counts match the browser. The magnified card lives in the page drawer.
 */
export const ArmyCompositionPanel = (props: {
  /** The army being built. */
  army: Accessor<Army>;
  /**
   * What the army costs and holds against its mode's limits; `undefined` until
   * it is worked out.
   */
  budget: Accessor<ArmyCompositionStatus | undefined>;
  /** Whether the army meets its mode's rules. */
  isModeValid: Accessor<boolean>;
  /** The unit catalog, to name the units a command card reaches. */
  unitCatalog: Accessor<UnitType[] | undefined>;
  /** The command catalog; `undefined` while loading. */
  commandCatalog: Accessor<CommandCard[] | undefined>;
  /** The builder's pinned card and its drawer, shared by both lists. */
  pin: CardPin;
  /** What the row buttons read and do. */
  actions: ArmyRowActions;
}): JSX.Element => {
  // Command cards are listed in initiative order, which is the order they
  // matter in play (§4.1.3).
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

  const rowControls = (card: Accessor<ArmyListCard>): JSX.Element => (
    <ArmyCardActionButtons card={card} actions={props.actions} />
  );

  return (
    // The army is a folio of its own, madder cloth like the armies list
    // (`Card` `folio`), and a dark ground sets its letters light.
    <section
      class={`raised flex min-h-0 min-w-0 flex-1 flex-col gap-4 overflow-hidden rounded-xl p-3 ${cardSurfaceClass('folio')}`}
      aria-labelledby="army-roster-heading"
    >
      {/* Names the region for a screen reader; the panel is evident to the */}
      {/* eye. */}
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

      {/* The legality notes above stay put; the units and command cards */}
      {/* scroll together beneath them. */}
      <div class="scroll-pane">
        <div class="flex flex-col gap-5 pb-2">
          <section
            class="flex flex-col gap-2"
            aria-labelledby="army-units-heading"
          >
            {/* `data-list-heading` and `tabindex="-1"`: when the last unit */}
            {/* is removed the list is gone, and focus moves to this heading */}
            {/* (see `focusRowAt`) instead of falling to the page. */}
            {/* TODO(wrong): `outline-none` with no replacement, so the heading shows no focus when it takes it. UI.md: focus is always visible. Settle by `focus-visible:focus-ring`. */}
            <h3
              id="army-units-heading"
              data-list-heading
              tabindex="-1"
              class="text-sm outline-none"
            >
              Units
            </h3>
            <Show
              when={unitRows().length > 0}
              fallback={
                <p class="text-muted-foreground text-sm">No units yet.</p>
              }
            >
              <ArmyCardList
                cards={unitRows}
                pin={props.pin}
                action={rowControls}
              />
            </Show>
          </section>

          <section
            class="flex flex-col gap-2"
            aria-labelledby="army-commands-heading"
          >
            {/* The same focus fallback and the same missing focus ring as */}
            {/* the units heading. */}
            <h3
              id="army-commands-heading"
              data-list-heading
              tabindex="-1"
              class="text-sm outline-none"
            >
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
                cards={commandRows}
                pin={props.pin}
                action={rowControls}
              />
            </Show>
          </section>
        </div>
      </div>
    </section>
  );
};
