import type {
  UnitSupport,
  UnitType,
} from '@classicalmoser/prevail-rules/domain';
import { supportTypeChoices } from '@application';
import type { Accessor, JSX } from 'solid-js';
import { FormField } from '@interface/form-field';
import { Input } from '@interface/input';
import { Select } from '@interface/select';
import { UnitSupportVariantFields } from './unit-support-variant-fields';

export const UnitSupportEditor = (props: {
  unitSupport: Accessor<UnitSupport>;
  onChange: (unitSupport: UnitSupport) => void;
  unitCatalog: Accessor<UnitType[] | undefined>;
  isUnitCatalogLoading: Accessor<boolean>;
}): JSX.Element => (
  <div class="grid gap-4">
    <Select
      label="Support type"
      id="unit-support-type"
      choices={supportTypeChoices}
      value={props.unitSupport().supportType}
      onChange={(nextType) => {
        // Switching support type resets variant-specific fields.
        if (nextType === 'generic') {
          props.onChange({ supportType: 'generic', count: 1 });
          return;
        }

        if (nextType === 'trait') {
          props.onChange({
            supportType: 'trait',
            trait: 'formation',
            count: 1,
          });
          return;
        }

        props.onChange({
          supportType: 'unitType',
          unitTypeId: '',
          count: 1,
        });
      }}
    />

    <FormField label="Count" for="unit-support-count">
      {/* TODO(wrong): UI.md wants Kobalte's number field here, not <input type="number"> with onInput; clearing the field writes Number('') = 0, below its min. Settle with a NumberField primitive. */}
      <Input
        id="unit-support-count"
        type="number"
        min={1}
        max={4}
        value={props.unitSupport().count}
        onInput={(event) => {
          props.onChange({
            ...props.unitSupport(),
            count: Number(event.currentTarget.value),
          } as UnitSupport);
        }}
      />
    </FormField>

    <UnitSupportVariantFields
      unitSupport={props.unitSupport}
      onChange={props.onChange}
      unitCatalog={props.unitCatalog}
      isUnitCatalogLoading={props.isUnitCatalogLoading}
    />
  </div>
);
