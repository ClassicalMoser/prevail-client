import {
  commandCardBrowseActiveLabels,
  commandCardCommandChoices,
  commandCardCommitChoices,
  commandCardInitiativeChoices,
  commandCardSortChoices,
  commandCardSupportChoices,
  commandCardTraitChoices,
} from '@application';
import type { CommandCardBrowseQuery } from '@application';
import { Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';
import { Select } from '../select';
import { BrowseFilterMenu } from './browse-filter-menu';

/** Sort and filter controls for command cards: the sort on the bar, the filters in its panel. The army builder passes its own traits and units. */
const CommandCardBrowseBar = (props: {
  idPrefix: string;
  query: () => CommandCardBrowseQuery;
  onSort: (value: string) => void;
  onInitiative: (value: string) => void;
  onCommit: (value: string) => void;
  onSupport: (value: string) => void;
  onTrait: (value: string) => void;
  /** Army builder passes the traits its units wear. The card browser uses every trait. */
  traitChoices?: Accessor<readonly { value: string; label: string }[]>;
  /** Army builder passes its unit types. Absent means no unit picker. */
  unitChoices?: Accessor<readonly { value: string; label: string }[]>;
  onUnit?: (value: string) => void;
  onCommand: (value: string) => void;
  onClear: () => void;
}): JSX.Element => (
  <BrowseFilterMenu
    labels={() =>
      commandCardBrowseActiveLabels(props.query(), props.unitChoices?.() ?? [])
    }
    onClear={props.onClear}
    sort={
      <Select
        aria-label="Sort"
        id={`${props.idPrefix}-sort`}
        size="sm"
        choices={commandCardSortChoices}
        value={props.query().sort}
        onChange={props.onSort}
      />
    }
  >
    <fieldset class="flex flex-col gap-3">
      <legend class="text-sm font-medium">Filter</legend>
      <Select
        label="Initiative"
        id={`${props.idPrefix}-initiative`}
        size="sm"
        choices={commandCardInitiativeChoices}
        value={props.query().initiative}
        onChange={props.onInitiative}
      />
      <Select
        label="Commit"
        id={`${props.idPrefix}-commit`}
        size="sm"
        choices={commandCardCommitChoices}
        value={props.query().commit}
        onChange={props.onCommit}
      />
      <Select
        label="Support"
        id={`${props.idPrefix}-support`}
        size="sm"
        choices={commandCardSupportChoices}
        value={props.query().support}
        onChange={props.onSupport}
      />
      <Show when={props.query().support === 'trait'}>
        <Select
          label="Trait"
          id={`${props.idPrefix}-trait`}
          size="sm"
          choices={props.traitChoices?.() ?? commandCardTraitChoices}
          value={props.query().trait}
          onChange={props.onTrait}
        />
      </Show>
      <Show
        when={
          props.query().support === 'unitType' &&
          props.unitChoices !== undefined
        }
      >
        <Select
          label="Unit"
          id={`${props.idPrefix}-unit`}
          size="sm"
          choices={props.unitChoices?.() ?? []}
          value={props.query().unitTypeId}
          onChange={(value) => {
            props.onUnit?.(value);
          }}
        />
      </Show>
      <Select
        label="Command"
        id={`${props.idPrefix}-command`}
        size="sm"
        choices={commandCardCommandChoices}
        value={props.query().command}
        onChange={props.onCommand}
      />
    </fieldset>
  </BrowseFilterMenu>
);

export { CommandCardBrowseBar };
