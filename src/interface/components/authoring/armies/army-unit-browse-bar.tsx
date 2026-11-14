import {
  armyUnitBrowseActiveLabels,
  armyUnitRosterChoices,
  armyUnitSortChoices,
} from '@application';
import type { ArmyUnitBrowseQuery } from '@application';
import type { JSX } from 'solid-js';
import { BrowseFilterMenu } from '@interface/components/card-browser/browse-filter-menu';
import { Select } from '@interface/select';

/** Sort and filter controls for the army builder's unit catalog: the sort on the bar, the filters in its panel. */
const ArmyUnitBrowseBar = (props: {
  query: () => ArmyUnitBrowseQuery;
  onSort: (value: string) => void;
  onRoster: (value: string) => void;
  onClear: () => void;
}): JSX.Element => (
  <BrowseFilterMenu
    labels={() => armyUnitBrowseActiveLabels(props.query())}
    onClear={props.onClear}
    sort={
      <Select
        aria-label="Sort"
        id="army-unit-sort"
        size="sm"
        choices={armyUnitSortChoices}
        value={props.query().sort}
        onChange={props.onSort}
      />
    }
  >
    <fieldset class="flex flex-col gap-3">
      <legend class="text-sm font-medium">Filter</legend>
      <Select
        label="Show"
        id="army-unit-roster"
        size="sm"
        choices={armyUnitRosterChoices}
        value={props.query().roster}
        onChange={props.onRoster}
      />
    </fieldset>
  </BrowseFilterMenu>
);

export { ArmyUnitBrowseBar };
