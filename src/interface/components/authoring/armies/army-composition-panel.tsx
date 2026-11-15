import {
  armyCompositionNotes,
  commandCardsInInitiativeOrder,
} from '@application';
import { Check } from 'lucide-solid';
import type { ArmyBudgetProjection } from '@application';
import type {
  Army,
  CommandCard,
  UnitType,
} from '@classicalmoser/prevail-rules/domain';
import { createEffect, createMemo, For, Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';
import { ArmyCardActionButtons } from './army-card-actions';
import type { ArmyRowActions } from './army-card-actions';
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
  /** What the army costs and holds against the mode's limits. */
  budget: Accessor<ArmyBudgetProjection>;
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
      <li class="font-body font-medium text-foreground">Not legal yet</li>
    </Show>
  </ul>
);

/**
 * The army as it stands, on a sable-dyed hide folio. The name and army type live in the page bar.
 * Legality stays put. Units and command cards share one scroll.
 * Counts match the browser. The magnified card lives in the page drawer.
 */
// TODO(misleading): the header above says a "sable-dyed hide folio", but the panel below is `bg-madder`, the house red; sable is black. Settle by naming the dye the code uses.
export const ArmyCompositionPanel = (props: {
  /** The army being built. */
  army: Accessor<Army>;
  /**
   * What the army costs and holds against its mode's limits; `undefined` until
   * it is worked out.
   */
  budget: Accessor<ArmyBudgetProjection | undefined>;
  /** Whether the army meets its mode's rules. */
  isModeValid: Accessor<boolean>;
  /** The unit catalog, to name the units a command card reaches. */
  unitCatalog: Accessor<UnitType[] | undefined>;
  /** The command catalog; `undefined` while loading. */
  commandCatalog: Accessor<CommandCard[] | undefined>;
  /** The card open large, from either list. */
  pinned: Accessor<ArmyPinnedCard | undefined>;
  /** The author asked to open a row's card large. */
  onPin: (card: ArmyPinnedCard) => void;
  /** Closes the large card. */
  onClosePin: () => void;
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

  // The pin counts as this list's only while its card is still in the army.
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
  // An effect, not a memo: it writes the page's pin, which a memo may not.
  // TODO(composition): the twin of the pin-closing effect in `army-card-browser`, which carries the full note; one visible pin derived in `army-editor-form` would remove both.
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
    <ArmyCardActionButtons card={card} actions={props.actions} />
  );

  return (
    // Dyed hide: the army is a folio of its own, madder like the armies list,
    // and a dark ground sets its letters light.
    <section
      class="ground-dark texture-leather-15 flex min-h-0 min-w-0 flex-1 flex-col gap-4 overflow-hidden rounded-xl bg-madder p-3 raised"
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
              class="text-sm font-medium outline-none"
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
            {/* The same focus fallback and the same missing focus ring as */}
            {/* the units heading. */}
            <h3
              id="army-commands-heading"
              data-list-heading
              tabindex="-1"
              class="text-sm font-medium outline-none"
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
