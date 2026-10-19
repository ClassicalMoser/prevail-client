import { traits } from '@classicalmoser/prevail-rules/domain';
import type { Restrictions, Trait } from '@classicalmoser/prevail-rules/domain';
import { For, Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';
import {
  isRestrictionType,
  restrictionsWithFilter,
  restrictionsWithInspirationRange,
  restrictionsWithTrait,
  restrictionsWithUnitTypes,
  unitRestrictionIdsFromInput,
} from '@application';
import { Checkbox } from '../checkbox';
import { FormField } from '../form-field';
import { Input } from '../input';
import { NativeSelect } from '../native-select';

export const RestrictionsEditor = (props: {
  idPrefix: string;
  restrictions: Accessor<Restrictions>;
  onChange: (restrictions: Restrictions) => void;
}): JSX.Element => {
  const traitChecked = (trait: Trait): boolean => {
    const restrictions = props.restrictions();
    if (restrictions.restrictionType !== 'trait') {
      return false;
    }
    const included = restrictions.traitRestrictions.includes(trait);
    return included;
  };

  const unitRestrictionText = (): string => {
    const restrictions = props.restrictions();
    if (restrictions.restrictionType !== 'unitType') {
      return '';
    }
    const text = restrictions.unitRestrictions.join(', ');
    return text;
  };

  return (
    <div class="grid gap-4">
      <FormField
        label="Inspiration range"
        for={`${props.idPrefix}-inspiration-range`}
        description="Leave blank for no range restriction."
      >
        <Input
          id={`${props.idPrefix}-inspiration-range`}
          type="number"
          min={0}
          max={10}
          value={
            props.restrictions().inspirationRangeRestriction === -1
              ? ''
              : props.restrictions().inspirationRangeRestriction
          }
          onInput={(event) => {
            const rawValue = event.currentTarget.value;
            const inspirationRangeRestriction =
              rawValue === '' ? -1 : Number(rawValue);
            const next = restrictionsWithInspirationRange(
              props.restrictions(),
              inspirationRangeRestriction,
            );
            props.onChange(next);
          }}
        />
      </FormField>

      <FormField
        label="Restriction filter"
        for={`${props.idPrefix}-restriction-type`}
        description="Traits and unit types are separate. A card uses one or neither."
      >
        <NativeSelect
          id={`${props.idPrefix}-restriction-type`}
          value={props.restrictions().restrictionType}
          onChange={(event) => {
            const value = event.currentTarget.value;
            if (!isRestrictionType(value)) {
              return;
            }
            const next = restrictionsWithFilter(props.restrictions(), value);
            props.onChange(next);
          }}
        >
          <option value="none">None</option>
          <option value="trait">Traits</option>
          <option value="unitType">Unit types</option>
        </NativeSelect>
      </FormField>

      <Show when={props.restrictions().restrictionType === 'trait'}>
        <fieldset class="flex flex-col gap-2">
          <legend class="text-sm font-medium">Trait restrictions</legend>
          <div class="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            <For each={[...traits]}>
              {(trait) => (
                <label class="flex items-center gap-2 text-sm">
                  <Checkbox
                    checked={traitChecked(trait)}
                    onChange={(checked) => {
                      const next = restrictionsWithTrait(
                        props.restrictions(),
                        trait,
                        checked,
                      );
                      props.onChange(next);
                    }}
                  />
                  <span class="capitalize">{trait}</span>
                </label>
              )}
            </For>
          </div>
        </fieldset>
      </Show>

      <Show when={props.restrictions().restrictionType === 'unitType'}>
        <FormField
          label="Unit type restrictions"
          for={`${props.idPrefix}-unit-restrictions`}
          description="Comma-separated unit type UUIDs."
        >
          <Input
            id={`${props.idPrefix}-unit-restrictions`}
            value={unitRestrictionText()}
            onInput={(event) => {
              const unitRestrictions = unitRestrictionIdsFromInput(
                event.currentTarget.value,
              );
              const next = restrictionsWithUnitTypes(
                props.restrictions(),
                unitRestrictions,
              );
              props.onChange(next);
            }}
          />
        </FormField>
      </Show>
    </div>
  );
};
