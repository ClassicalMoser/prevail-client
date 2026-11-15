import {
  armyUnitRosterFromInput,
  armyUnitBrowseFiltersCleared,
  armyUnitSortFromInput,
  browseArmyUnits,
  browseCommandCards,
  commandCardCommandFromInput,
  commandCardCommitFromInput,
  commandCardInitiativeFromInput,
  commandCardBrowseFiltersCleared,
  commandCardSortFromInput,
  commandCardSupportFromInput,
  commandCardTraitChoicesForUnits,
  commandCardTraitFromInput,
  commandCardUnitChoicesForUnits,
  commandCardUnitTypeFromInput,
  openArmyUnitBrowse,
  openCommandCardBrowse,
} from '@application';
import type { ArmyUnitBrowseQuery, CommandCardBrowseQuery } from '@application';
import type {
  CommandCard,
  UnitCount,
  UnitType,
} from '@classicalmoser/prevail-rules/domain';
import { createEffect, createMemo, createSignal, Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';
import { CommandCardBrowseBar } from '@interface/components/card-browser';
import { CARD_KIND_DYES, FolioTabs } from '@interface/components/folio-tabs';
import type { FolioTab } from '@interface/components/folio-tabs';
import type { PublishedCardKind } from '@interface/lib';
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
import { ArmyUnitBrowseBar } from './army-unit-browse-bar';

/** Units first here: an army is built from its units. Dyes match the card browser. */
const browserTabs: readonly FolioTab<PublishedCardKind>[] = [
  { value: 'unit', label: 'Units', dye: CARD_KIND_DYES.unit },
  { value: 'command', label: 'Command cards', dye: CARD_KIND_DYES.command },
];

/**
 * Catalog beside the roster, on a dyed hide folio. Its tabs choose units or command cards.
 * Active filters stay put. The catalog scrolls on its own.
 * Counts and add/remove match the army. The magnified card lives in the page drawer.
 */
export const ArmyCardBrowser = (props: {
  /**
   * The army's units, so a card already in it can be told from one that is not.
   */
  units: Accessor<UnitCount[]>;
  /** Every current unit card; `undefined` while loading. */
  unitCatalog: Accessor<UnitType[] | undefined>;
  /** The unit catalog is still loading. */
  isUnitCatalogLoading: Accessor<boolean>;
  /** The army's command cards. */
  commandCards: Accessor<CommandCard[]>;
  /** Every current command card; `undefined` while loading. */
  commandCatalog: Accessor<CommandCard[] | undefined>;
  /** The command catalog is still loading. */
  isCommandCatalogLoading: Accessor<boolean>;
  /** Which catalog the tab shows; owned by `ArmyEditorPage`. */
  kind: Accessor<PublishedCardKind>;
  /** The author chose the other tab. */
  onKind: (kind: PublishedCardKind) => void;
  /** The card open large, from either list. */
  pinned: Accessor<ArmyPinnedCard | undefined>;
  /** The author asked to open a row's card large. */
  onPin: (card: ArmyPinnedCard) => void;
  /** Closes the large card. */
  onClosePin: () => void;
  /** What the row buttons read and do. */
  actions: ArmyRowActions;
}): JSX.Element => {
  // The filters are this panel's own state: each catalog keeps its own query,
  // so switching tabs does not lose them.
  const [unitBrowse, setUnitBrowse] =
    createSignal<ArmyUnitBrowseQuery>(openArmyUnitBrowse);
  const [commandBrowse, setCommandBrowse] =
    createSignal<CommandCardBrowseQuery>(openCommandCardBrowse);

  // So the catalog can offer to show only what is, or is not, in the army.
  const armyUnitIds = createMemo(() => {
    const ids = new Set(props.units().map((unit) => unit.unitType.id));
    return ids;
  });

  const browsedUnits = createMemo(() => {
    const catalog = props.unitCatalog();
    if (catalog === undefined) {
      return;
    }
    const browsed = browseArmyUnits(catalog, armyUnitIds(), unitBrowse());
    return browsed;
  });

  const rosterUnits = createMemo(() => {
    const units = props.units().map((unit) => unit.unitType);
    return units;
  });

  // A command card is useful only if the army has units it reaches, so the
  // trait and unit filters offer what the roster has.
  const traitChoices = createMemo(() => {
    const choices = commandCardTraitChoicesForUnits(rosterUnits());
    return choices;
  });

  /** Empty roster uses the catalog so cards can be chosen before units. */
  const unitFilterUnits = createMemo(() => {
    const roster = rosterUnits();
    if (roster.length > 0) {
      return roster;
    }
    const catalog = props.unitCatalog() ?? [];
    return catalog;
  });

  const unitChoices = createMemo(() => {
    const choices = commandCardUnitChoicesForUnits(
      rosterUnits(),
      unitFilterUnits(),
    );
    return choices;
  });

  /*
   * The query in force. A trait or unit that left the army cannot stay
   * selected, so it reads as "any". Derived, not written back: the stored
   * query is only what the player chose, and every change starts from this.
   */
  const effectiveCommandBrowse = createMemo((): CommandCardBrowseQuery => {
    const query = commandBrowse();
    const traitListed = traitChoices().some(
      (choice) => choice.value === query.trait,
    );
    const unitListed = unitChoices().some(
      (choice) => choice.value === query.unitTypeId,
    );
    if (traitListed && unitListed) {
      return query;
    }
    const trait = traitListed ? query.trait : 'any';
    const unitTypeId = unitListed ? query.unitTypeId : 'any';
    const effective: CommandCardBrowseQuery = { ...query, trait, unitTypeId };
    return effective;
  });

  // TODO(composition): the pin-closing effects here and in army-composition-panel repeat what browserPin and rosterPin already decide. One visible pin derived in army-editor-form would remove both, but the browser's filters are its own state, so the form cannot see which rows are listed without the browser reporting them.
  const browsedCommands = createMemo(() => {
    const catalog = props.commandCatalog();

    // Still loading, so there is no list yet.
    if (catalog === undefined) {
      return;
    }
    const browsed = browseCommandCards(catalog, effectiveCommandBrowse());
    return browsed;
  });

  // The rows shown in each tab: the catalog after the filters, as the list
  // takes them.
  const unitRows = createMemo(() => {
    const rows = (browsedUnits() ?? []).map((unit) => {
      const row = unitListCard(unit);
      return row;
    });
    return rows;
  });

  const commandRows = createMemo(() => {
    const names = unitNamesById(props.unitCatalog(), props.units());
    const rows = (browsedCommands() ?? []).map((card) => {
      const row = commandListCard(card, names);
      return row;
    });
    return rows;
  });

  // The pin counts as this list's only while its card is still listed here; a
  // card the filters have hidden must not show its row as open.
  const browserPin = createMemo(() => {
    const pin = props.pinned();
    if (
      pin === undefined ||
      pin.pane !== 'browser' ||
      pin.kind !== props.kind()
    ) {
      return;
    }
    const rows = pin.kind === 'unit' ? unitRows() : commandRows();
    const listed = rows.some((row) => row.id === pin.id);
    if (!listed) {
      return;
    }
    return pin;
  });

  // A face for a card the filters just hid, or the other catalog, comes down.
  // An effect, not a memo: it writes the page's pin, which a memo may not.
  createEffect(() => {
    const pin = props.pinned();
    if (pin === undefined || pin.pane !== 'browser') {
      return;
    }
    if (pin.kind !== props.kind()) {
      props.onClosePin();
      return;
    }
    if (pin.kind === 'unit' && props.unitCatalog() === undefined) {
      return;
    }
    if (pin.kind === 'command' && props.commandCatalog() === undefined) {
      return;
    }
    const listed =
      pin.kind === 'unit'
        ? browsedUnits()?.some((unit) => unit.id === pin.id)
        : browsedCommands()?.some((card) => card.id === pin.id);
    if (listed === true) {
      return;
    }
    props.onClosePin();
  });

  const pinBrowserCard = (card: ArmyListCard): void => {
    const pinned: ArmyPinnedCard = {
      pane: 'browser',
      kind: card.kind,
      id: card.id,
      version: card.version,
      name: card.name,
      marks: card.marks,
    };
    props.onPin(pinned);
  };

  // Each row carries the same count or add/remove as the roster, so the author
  // can build from either list.
  const rowControls = (card: Accessor<ArmyListCard>): JSX.Element => (
    <ArmyCardActionButtons card={card} actions={props.actions} />
  );

  return (
    <section
      class="flex min-h-0 min-w-0 flex-1 flex-col"
      aria-labelledby="army-browser-heading"
    >
      {/* The heading names the region for a screen reader; the folio's tabs */}
      {/* already say what it holds, so it is hidden from the eye. */}
      <h2 id="army-browser-heading" class="sr-only">
        Card browser
      </h2>
      <FolioTabs
        label="Card kind"
        class="flex-1"
        tabs={browserTabs}
        value={props.kind()}
        onChange={props.onKind}
      >
        <Show
          when={props.kind() === 'unit'}
          fallback={
            <Show
              when={!props.isCommandCatalogLoading()}
              fallback={
                <p class="text-muted-foreground text-sm">
                  Loading command cards…
                </p>
              }
            >
              <CommandCardBrowseBar
                idPrefix="army-command"
                query={effectiveCommandBrowse}
                // Each filter hands back text; application reads it as a
                // filter, and an unreadable value leaves the query as it was.
                // Changes start from the effective query, so a trait that left
                // the army does not come back.
                onClear={() => {
                  setCommandBrowse(
                    commandCardBrowseFiltersCleared(effectiveCommandBrowse()),
                  );
                }}
                onSort={(value) => {
                  const sort = commandCardSortFromInput(value);
                  if (sort === undefined) {
                    return;
                  }
                  setCommandBrowse({ ...effectiveCommandBrowse(), sort });
                }}
                onInitiative={(value) => {
                  const initiative = commandCardInitiativeFromInput(value);
                  if (initiative === undefined) {
                    return;
                  }
                  setCommandBrowse({ ...effectiveCommandBrowse(), initiative });
                }}
                onCommit={(value) => {
                  const commit = commandCardCommitFromInput(value);
                  if (commit === undefined) {
                    return;
                  }
                  setCommandBrowse({ ...effectiveCommandBrowse(), commit });
                }}
                onSupport={(value) => {
                  const support = commandCardSupportFromInput(value);
                  if (support === undefined) {
                    return;
                  }
                  // Choosing another kind of support clears the trait and unit
                  // filters, which belong to the kind that was dropped.
                  const trait =
                    support === 'trait'
                      ? effectiveCommandBrowse().trait
                      : 'any';
                  const unitTypeId =
                    support === 'unitType'
                      ? effectiveCommandBrowse().unitTypeId
                      : 'any';
                  setCommandBrowse({
                    ...effectiveCommandBrowse(),
                    support,
                    trait,
                    unitTypeId,
                  });
                }}
                onTrait={(value) => {
                  const trait = commandCardTraitFromInput(value);
                  if (trait === undefined) {
                    return;
                  }
                  setCommandBrowse({ ...effectiveCommandBrowse(), trait });
                }}
                // Only traits and units the roster has are offered; with no
                // roster the whole catalog stands in, so cards can be chosen
                // before units.
                traitChoices={traitChoices}
                unitChoices={unitChoices}
                onUnit={(value) => {
                  const unitTypeId = commandCardUnitTypeFromInput(
                    value,
                    unitFilterUnits(),
                  );
                  if (unitTypeId === undefined) {
                    return;
                  }
                  setCommandBrowse({ ...effectiveCommandBrowse(), unitTypeId });
                }}
                onCommand={(value) => {
                  const command = commandCardCommandFromInput(value);
                  if (command === undefined) {
                    return;
                  }
                  setCommandBrowse({ ...effectiveCommandBrowse(), command });
                }}
              />
              <Show
                when={commandRows().length > 0}
                fallback={
                  <p class="text-muted-foreground text-sm">
                    {(props.commandCatalog()?.length ?? 0) > 0
                      ? 'No command cards match these filters.'
                      : 'No current command cards available.'}
                  </p>
                }
              >
                {/* The catalog scrolls on its own, so the filters above it */}
                {/* stay in view. */}
                <div class="scroll-pane">
                  <ArmyCardList
                    pane="browser"
                    cards={commandRows}
                    pinnedId={() => browserPin()?.id}
                    pinnedKind={() => browserPin()?.kind}
                    onPin={pinBrowserCard}
                    action={rowControls}
                  />
                </div>
              </Show>
            </Show>
          }
        >
          <Show
            when={!props.isUnitCatalogLoading()}
            fallback={
              <p class="text-muted-foreground text-sm">Loading unit cards…</p>
            }
          >
            <ArmyUnitBrowseBar
              query={unitBrowse}
              onClear={() => {
                setUnitBrowse(armyUnitBrowseFiltersCleared(unitBrowse()));
              }}
              onSort={(value) => {
                const sort = armyUnitSortFromInput(value);
                if (sort === undefined) {
                  return;
                }
                setUnitBrowse({ ...unitBrowse(), sort });
              }}
              onRoster={(value) => {
                const roster = armyUnitRosterFromInput(value);
                if (roster === undefined) {
                  return;
                }
                setUnitBrowse({ ...unitBrowse(), roster });
              }}
            />
            <Show
              when={unitRows().length > 0}
              fallback={
                <p class="text-muted-foreground text-sm">
                  {(props.unitCatalog()?.length ?? 0) > 0
                    ? 'No units match these filters.'
                    : 'No current unit cards available.'}
                </p>
              }
            >
              <div class="scroll-pane">
                <ArmyCardList
                  pane="browser"
                  cards={unitRows}
                  pinnedId={() => browserPin()?.id}
                  pinnedKind={() => browserPin()?.kind}
                  onPin={pinBrowserCard}
                  action={rowControls}
                />
              </div>
            </Show>
          </Show>
        </Show>
      </FolioTabs>
    </section>
  );
};
