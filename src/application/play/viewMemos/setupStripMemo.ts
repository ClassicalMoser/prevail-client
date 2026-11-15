import type { UnitInstance } from '@classicalmoser/prevail-rules/domain';
import type { PlaySetupUnitGroup } from '@ports';
import { createMemo } from 'solid-js';
import type { Accessor } from 'solid-js';
import { setupUnitsByType } from '@stateViews';
import type { SetupUnitTypeGroup } from '@stateViews';
import type { SeatPlayViewMemoArgs } from './seatPlayViewMemoTypes';

/**
 * Setup strip: one group per unit type still being placed.
 * `setupUnits` is the rules roster. `setupUnitPicks` is the next instance
 * the session hands to the selection when the player clicks a type.
 */
interface SetupStripMemo {
  /**
   * The units still to deploy as the rules list them; empty outside deployment.
   */
  setupUnits: Accessor<UnitInstance[]>;
  /** One group per unit type, with counts. */
  setupUnitGroups: Accessor<PlaySetupUnitGroup[]>;
  /** For each type, the next unit of it to place. */
  setupUnitPicks: Accessor<ReadonlyMap<string, UnitInstance>>;
  /** Whether deployment is on. */
  showSetupStrip: Accessor<boolean>;
}

/**
 * Builds the setup strip's views from the deployment choice and the staged
 * placements.
 */
function createSetupStripMemo(args: SeatPlayViewMemoArgs): SetupStripMemo {
  const setupUnits = createMemo((): UnitInstance[] => {
    const options = args.legalOptions();

    // Outside deployment (§3.5) there is no roster.
    if (options === undefined || options.choiceType !== 'setupUnits') {
      const none: UnitInstance[] = [];
      return none;
    }
    const units = [...options.setupUnits.units];

    // The army the seat still has to set down.
    return units;
  });

  // Instances already staged on the board. They leave the remaining count.
  const placedSetupUnits = createMemo((): UnitInstance[] => {
    const selection = args.selection();

    // No setup draft, so nothing is staged yet.
    if (selection.kind !== 'setup') {
      const none: UnitInstance[] = [];
      return none;
    }
    const placed = selection.placements.map((placement) => placement.unit);

    // Staged units count as set down, so the strip's counts fall as the player
    // places them.
    return placed;
  });

  const setupGroupsInternal = createMemo((): SetupUnitTypeGroup[] => {
    // Units are grouped by type so the strip is short; each group knows the
    // next unit to place.
    const groups = setupUnitsByType(setupUnits(), placedSetupUnits());
    return groups;
  });

  const setupUnitPicks = createMemo(() => {
    // A click on a type names the unit to place, by type id.
    const picks = new Map<string, UnitInstance>();
    for (const group of setupGroupsInternal()) {
      picks.set(group.typeId, group.pick);
    }
    return picks;
  });

  const setupUnitGroups = createMemo((): PlaySetupUnitGroup[] => {
    const selection = args.selection();
    const groups = setupGroupsInternal().map((group) => {
      // The group whose unit is in hand shows as pressed.
      const selected =
        selection.kind === 'setup' &&
        selection.selectedUnit?.unitType.id === group.typeId;
      const view: PlaySetupUnitGroup = {
        unitType: group.pick.unitType,
        remaining: group.remaining,
        total: group.total,
        countLabel: group.countLabel,
        selectLabel: group.selectLabel,
        selected,
      };
      return view;
    });
    return groups;
  });

  const showSetupStrip = createMemo(() => {
    // The strip is shown while units remain to deploy.
    const showing = setupUnitGroups().length > 0;
    return showing;
  });

  // The rail reads whether units remain; the strip reads groups; the session
  // reads picks.
  const memo: SetupStripMemo = {
    setupUnits,
    setupUnitGroups,
    setupUnitPicks,
    showSetupStrip,
  };
  return memo;
}

export { createSetupStripMemo };
export type { SetupStripMemo };
