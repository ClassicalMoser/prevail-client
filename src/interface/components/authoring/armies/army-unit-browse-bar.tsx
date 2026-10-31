import {
  armyUnitBrowseActiveLabels,
  armyUnitRosterChoices,
  armyUnitSortChoices,
} from '@application';
import type { ArmyUnitBrowseQuery } from '@application';
import { For } from 'solid-js';
import type { JSX } from 'solid-js';
import { BrowseFilterMenu } from '@interface/components/card-browser/browse-filter-menu';
import { FormField } from '@interface/form-field';
import { NativeSelect, NativeSelectOption } from '@interface/native-select';

const ArmyUnitBrowseBar = (props: {
  query: () => ArmyUnitBrowseQuery;
  onSort: (value: string) => void;
  onRoster: (value: string) => void;
}): JSX.Element => (
  <BrowseFilterMenu labels={() => armyUnitBrowseActiveLabels(props.query())}>
    <fieldset class="flex flex-col gap-3">
      <legend class="text-sm font-medium">Sort and filter</legend>
      <FormField label="Sort" for="army-unit-sort">
        <NativeSelect
          id="army-unit-sort"
          size="sm"
          value={props.query().sort}
          onChange={(event) => {
            props.onSort(event.currentTarget.value);
          }}
        >
          <For each={armyUnitSortChoices}>
            {(choice) => (
              <NativeSelectOption value={choice.value}>
                {choice.label}
              </NativeSelectOption>
            )}
          </For>
        </NativeSelect>
      </FormField>
      <FormField label="Show" for="army-unit-roster">
        <NativeSelect
          id="army-unit-roster"
          size="sm"
          value={props.query().roster}
          onChange={(event) => {
            props.onRoster(event.currentTarget.value);
          }}
        >
          <For each={armyUnitRosterChoices}>
            {(choice) => (
              <NativeSelectOption value={choice.value}>
                {choice.label}
              </NativeSelectOption>
            )}
          </For>
        </NativeSelect>
      </FormField>
    </fieldset>
  </BrowseFilterMenu>
);

export { ArmyUnitBrowseBar };
