import type { UnitInstance } from '@classicalmoser/prevail-rules/domain';
import type { PlaySetupUnitGroup } from '@ports';
import { createMemo } from 'solid-js';
import type { Accessor } from 'solid-js';
import { setupUnitsByType } from '../stateViews/setupUnitsByType';
import type { SetupUnitTypeGroup } from '../stateViews/setupUnitsByType';
import type { SeatPlayViewMemoArgs } from './seatPlayViewMemoTypes';

/**
 * Setup strip: one group per unit type still being placed.
 * `setupUnits` is the rules roster. `setupUnitPicks` is the next instance
 * the session hands to the selection when the player clicks a type.
 */
interface SetupStripMemo {
  setupUnits: Accessor<UnitInstance[]>;
  setupUnitGroups: Accessor<PlaySetupUnitGroup[]>;
  setupUnitPicks: Accessor<ReadonlyMap<string, UnitInstance>>;
  showSetupStrip: Accessor<boolean>;
}

function createSetupStripMemo(args: SeatPlayViewMemoArgs): SetupStripMemo {
  const setupUnits = createMemo((): UnitInstance[] => {
    const options = args.legalOptions();
    if (options === undefined || options.choiceType !== 'setupUnits') {
      const none: UnitInstance[] = [];
      return none;
    }
    const units = [...options.setupUnits.units];
    return units;
  });

  // Instances already staged on the board. They leave the remaining count.
  const placedSetupUnits = createMemo((): UnitInstance[] => {
    const selection = args.selection();
    if (selection.kind !== 'setup') {
      const none: UnitInstance[] = [];
      return none;
    }
    const placed = selection.placements.map((placement) => placement.unit);
    return placed;
  });

  const setupGroupsInternal = createMemo((): SetupUnitTypeGroup[] => {
    const groups = setupUnitsByType(setupUnits(), placedSetupUnits());
    return groups;
  });

  const setupUnitPicks = createMemo(() => {
    const picks = new Map<string, UnitInstance>();
    for (const group of setupGroupsInternal()) {
      picks.set(group.typeId, group.pick);
    }
    return picks;
  });

  const setupUnitGroups = createMemo((): PlaySetupUnitGroup[] => {
    const selection = args.selection();
    const groups = setupGroupsInternal().map((group) => {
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
    const showing = setupUnitGroups().length > 0;
    return showing;
  });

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
