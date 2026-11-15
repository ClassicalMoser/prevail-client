import type {
  Restrictions,
  Trait,
  UnitType,
} from '@classicalmoser/prevail-rules/domain';
import { For, Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';
import {
  removeChoiceName,
  restrictionFilterChoices,
  restrictionsWithFilter,
  restrictionsWithInspirationRange,
  restrictionsWithTrait,
  restrictionsWithUnitTypes,
  traitChoices,
  unitTypeChoices,
} from '@application';
// TODO(composition): `Checkbox`, `MultiCombobox`, `Fieldset`, `NumberField` and `Select` are imported by path, not through `components/index.ts`; the other form files of this folder do the same. Settle by exporting them from the barrel and importing from it.
import { Checkbox } from '../checkbox';
import { MultiCombobox } from '../combobox';
import { Fieldset } from '../fieldset';
import { NumberField } from '../number-field';
import { Select } from '../select';

/**
 * Which units an effect reaches: a range from the commander, and either some
 * traits or some unit cards. Traits are a column of checkboxes, in two
 * columns where there is room; unit cards are found by name.
 */
export const RestrictionsEditor = (props: {
  /**
   * Keeps the ids of this editor's controls apart from another editor's on the
   * same page.
   */
  idPrefix: string;
  /** Who the effect reaches, as the draft holds it. */
  restrictions: Accessor<Restrictions>;
  /**
   * Hands back the whole new restrictions; the editor hook replaces the draft
   * with them.
   */
  onChange: (restrictions: Restrictions) => void;
  /** The unit cards to choose from; `undefined` while they load. */
  unitCatalog: Accessor<UnitType[] | undefined>;
}): JSX.Element => {
  // A restriction names traits or unit cards, never both (see the hint on the
  // select), so a trait is checked only under the trait filter.
  const traitChecked = (trait: Trait): boolean => {
    const restrictions = props.restrictions();
    if (restrictions.restrictionType !== 'trait') {
      return false;
    }
    const included = restrictions.traitRestrictions.includes(trait);
    return included;
  };

  const unitRestrictions = (): readonly string[] => {
    const restrictions = props.restrictions();
    return restrictions.restrictionType === 'unitType'
      ? restrictions.unitRestrictions
      : [];
  };

  // A restriction can name a unit card the catalog no longer has. The picker
  // can't show it, so the author is told rather than left with a hidden entry.
  const hasMissingUnits = (): boolean => {
    const catalog = props.unitCatalog();
    if (catalog === undefined) {
      return false;
    }
    return unitRestrictions().some(
      (id) => !catalog.some((unit) => unit.id === id),
    );
  };

  // The rules store "no range" as -1; the field shows it blank, so the author
  // never sees the sentinel.
  const range = (): number | undefined => {
    const value = props.restrictions().inspirationRangeRestriction;
    return value === -1 ? undefined : value;
  };

  return (
    <div class="flex flex-col gap-4">
      <NumberField
        inline
        id={`${props.idPrefix}-inspiration-range`}
        label="Inspiration range"
        description="Blank for no range restriction."
        min={0}
        max={10}
        value={range()}
        onChange={(value) => {
          props.onChange(
            restrictionsWithInspirationRange(props.restrictions(), value),
          );
        }}
        onClear={() => {
          props.onChange(
            restrictionsWithInspirationRange(props.restrictions(), -1),
          );
        }}
      />

      <Select
        label="Restrict to"
        id={`${props.idPrefix}-restriction-type`}
        description="Traits or unit types: a card uses one or neither."
        choices={restrictionFilterChoices}
        value={props.restrictions().restrictionType}
        onChange={(filter) => {
          props.onChange(restrictionsWithFilter(props.restrictions(), filter));
        }}
      />

      {/* Traits are few, so they are checkboxes; unit cards are many, so */}
      {/* they are found by name (UI.md, Components). */}
      <Show when={props.restrictions().restrictionType === 'trait'}>
        <Fieldset
          legend="Traits"
          class="gap-4 @split:columns-2 [&>*]:mb-2.5 [&>*]:break-inside-avoid"
        >
          <For each={traitChoices}>
            {(choice) => (
              <Checkbox
                checked={traitChecked(choice.value)}
                onChange={(checked) => {
                  props.onChange(
                    restrictionsWithTrait(
                      props.restrictions(),
                      choice.value,
                      checked,
                    ),
                  );
                }}
                label={choice.label}
              />
            )}
          </For>
        </Fieldset>
      </Show>

      <Show when={props.restrictions().restrictionType === 'unitType'}>
        <Show when={hasMissingUnits()}>
          <p class="text-xs text-muted-foreground">
            Some chosen unit types are no longer in the catalog. Changing the
            list drops them.
          </p>
        </Show>
        <MultiCombobox
          id={`${props.idPrefix}-unit-restrictions`}
          label="Unit types"
          placeholder="Find a unit card"
          emptyText="No unit types chosen."
          removeName={removeChoiceName}
          choices={unitTypeChoices(props.unitCatalog() ?? [])}
          values={unitRestrictions()}
          onChange={(ids) => {
            props.onChange(
              restrictionsWithUnitTypes(props.restrictions(), ids),
            );
          }}
        />
      </Show>
    </div>
  );
};
