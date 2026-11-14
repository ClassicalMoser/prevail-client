import type { Restrictions, Trait } from '@classicalmoser/prevail-rules/domain';
import { For, Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';
import {
  restrictionFilterChoices,
  restrictionsWithFilter,
  restrictionsWithInspirationRange,
  restrictionsWithTrait,
  restrictionsWithUnitTypes,
  unitRestrictionIdsFromInput,
  traitChoices,
} from '@application';
import { Checkbox } from '../checkbox';
import { FormField, fieldDescriptionId } from '../form-field';
import { Input } from '../input';
import { Select } from '../select';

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
        {/* TODO(wrong): UI.md wants Kobalte's number field here, not <input type="number"> with onInput; clearing the field writes Number('') = 0, below its min. Settle with a NumberField primitive. */}
        <Input
          id={`${props.idPrefix}-inspiration-range`}
          aria-describedby={fieldDescriptionId(
            `${props.idPrefix}-inspiration-range`,
          )}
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

      <Select
        label="Restriction filter"
        id={`${props.idPrefix}-restriction-type`}
        description="Traits and unit types are separate. A card uses one or neither."
        choices={restrictionFilterChoices}
        value={props.restrictions().restrictionType}
        onChange={(filter) => {
          const next = restrictionsWithFilter(props.restrictions(), filter);
          props.onChange(next);
        }}
      />

      <Show when={props.restrictions().restrictionType === 'trait'}>
        <fieldset class="flex flex-col gap-2">
          <legend class="text-sm font-medium">Trait restrictions</legend>
          <div class="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            <For each={traitChoices}>
              {(choice) => (
                <Checkbox
                  checked={traitChecked(choice.value)}
                  onChange={(checked) => {
                    const next = restrictionsWithTrait(
                      props.restrictions(),
                      choice.value,
                      checked,
                    );
                    props.onChange(next);
                  }}
                  label={choice.label}
                />
              )}
            </For>
          </div>
        </fieldset>
      </Show>

      <Show when={props.restrictions().restrictionType === 'unitType'}>
        {/* TODO(wrong): unit type restrictions are typed as comma-separated UUIDs, internal values the player should never see (UI.md Names). Settle with a picker like unit support's. */}
        <FormField
          label="Unit type restrictions"
          for={`${props.idPrefix}-unit-restrictions`}
          description="Comma-separated unit type UUIDs."
        >
          <Input
            id={`${props.idPrefix}-unit-restrictions`}
            aria-describedby={fieldDescriptionId(
              `${props.idPrefix}-unit-restrictions`,
            )}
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
