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
import { For, Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';
import { FormField } from '../form-field';
import { NativeSelect, NativeSelectOption } from '../native-select';
import { BrowseFilterMenu } from './browse-filter-menu';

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
}): JSX.Element => (
  <BrowseFilterMenu
    labels={() =>
      commandCardBrowseActiveLabels(props.query(), props.unitChoices?.() ?? [])
    }
  >
    <fieldset class="flex flex-col gap-3">
      <legend class="text-sm font-medium">Sort and filter</legend>
      <FormField label="Sort" for={`${props.idPrefix}-sort`}>
        <NativeSelect
          id={`${props.idPrefix}-sort`}
          size="sm"
          value={props.query().sort}
          onChange={(event) => {
            props.onSort(event.currentTarget.value);
          }}
        >
          <For each={commandCardSortChoices}>
            {(choice) => (
              <NativeSelectOption value={choice.value}>
                {choice.label}
              </NativeSelectOption>
            )}
          </For>
        </NativeSelect>
      </FormField>
      <FormField label="Initiative" for={`${props.idPrefix}-initiative`}>
        <NativeSelect
          id={`${props.idPrefix}-initiative`}
          size="sm"
          value={props.query().initiative}
          onChange={(event) => {
            props.onInitiative(event.currentTarget.value);
          }}
        >
          <For each={commandCardInitiativeChoices}>
            {(choice) => (
              <NativeSelectOption value={choice.value}>
                {choice.label}
              </NativeSelectOption>
            )}
          </For>
        </NativeSelect>
      </FormField>
      <FormField label="Commit" for={`${props.idPrefix}-commit`}>
        <NativeSelect
          id={`${props.idPrefix}-commit`}
          size="sm"
          value={props.query().commit}
          onChange={(event) => {
            props.onCommit(event.currentTarget.value);
          }}
        >
          <For each={commandCardCommitChoices}>
            {(choice) => (
              <NativeSelectOption value={choice.value}>
                {choice.label}
              </NativeSelectOption>
            )}
          </For>
        </NativeSelect>
      </FormField>
      <FormField label="Support" for={`${props.idPrefix}-support`}>
        <NativeSelect
          id={`${props.idPrefix}-support`}
          size="sm"
          value={props.query().support}
          onChange={(event) => {
            props.onSupport(event.currentTarget.value);
          }}
        >
          <For each={commandCardSupportChoices}>
            {(choice) => (
              <NativeSelectOption value={choice.value}>
                {choice.label}
              </NativeSelectOption>
            )}
          </For>
        </NativeSelect>
      </FormField>
      <Show when={props.query().support === 'trait'}>
        <FormField label="Trait" for={`${props.idPrefix}-trait`}>
          <NativeSelect
            id={`${props.idPrefix}-trait`}
            size="sm"
            value={props.query().trait}
            onChange={(event) => {
              props.onTrait(event.currentTarget.value);
            }}
          >
            <For each={props.traitChoices?.() ?? commandCardTraitChoices}>
              {(choice) => (
                <NativeSelectOption value={choice.value}>
                  {choice.label}
                </NativeSelectOption>
              )}
            </For>
          </NativeSelect>
        </FormField>
      </Show>
      <Show
        when={
          props.query().support === 'unitType' &&
          props.unitChoices !== undefined
        }
      >
        <FormField label="Unit" for={`${props.idPrefix}-unit`}>
          <NativeSelect
            id={`${props.idPrefix}-unit`}
            size="sm"
            value={props.query().unitTypeId}
            onChange={(event) => {
              props.onUnit?.(event.currentTarget.value);
            }}
          >
            <For each={props.unitChoices?.() ?? []}>
              {(choice) => (
                <NativeSelectOption value={choice.value}>
                  {choice.label}
                </NativeSelectOption>
              )}
            </For>
          </NativeSelect>
        </FormField>
      </Show>
      <FormField label="Command" for={`${props.idPrefix}-command`}>
        <NativeSelect
          id={`${props.idPrefix}-command`}
          size="sm"
          value={props.query().command}
          onChange={(event) => {
            props.onCommand(event.currentTarget.value);
          }}
        >
          <For each={commandCardCommandChoices}>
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

export { CommandCardBrowseBar };
