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
// Mounted by `CardBrowserPage` and the army card browser. It draws the query
// it is given and calls back with a control's raw string; application's
// `*FromInput` parses it, so this layer never builds a value.
const CommandCardBrowseBar = (props: {
  /** Makes each control's id unique where two bars share a page. */
  idPrefix: string;
  /** The filters and sort now held by the page. */
  query: () => CommandCardBrowseQuery;
  /** Called with the sort control's string. */
  onSort: (value: string) => void;
  /** Called with the initiative control's string. */
  onInitiative: (value: string) => void;
  /** Called with the commit control's string. */
  onCommit: (value: string) => void;
  /** Called with the support control's string. */
  onSupport: (value: string) => void;
  /** Called with the trait control's string. */
  onTrait: (value: string) => void;
  /** Army builder passes the traits its units wear. The card browser uses every trait. */
  traitChoices?: Accessor<readonly { value: string; label: string }[]>;
  /** Army builder passes its unit types. Absent means no unit picker. */
  unitChoices?: Accessor<readonly { value: string; label: string }[]>;
  /** Called with the unit control's string; needed with `unitChoices`. */
  onUnit?: (value: string) => void;
  /** Called with the command control's string. */
  onCommand: (value: string) => void;
  /** Opens every filter, keeping the sort. */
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
    {/* A group with a legend, since the selects are one set of filters. */}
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
      {/* The trait and unit pickers appear only for the kind of support */}
      {/* they refine, so no control offers a filter that would do nothing. */}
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
