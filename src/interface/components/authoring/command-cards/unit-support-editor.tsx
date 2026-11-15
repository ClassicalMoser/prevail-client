import type {
  UnitSupport,
  UnitType,
} from '@classicalmoser/prevail-rules/domain';
import { supportTypeChoices } from '@application';
import type { Accessor, JSX } from 'solid-js';
// TODO(composition): imported by path, not through `components/index.ts`; see the note in `restrictions-editor`.
import { NumberField } from '@interface/number-field';
import { Select } from '@interface/select';
import { UnitSupportVariantFields } from './unit-support-variant-fields';

/** What the support counts and how many, on one line; then which trait or unit card. */
export const UnitSupportEditor = (props: {
  /** The card's unit support as the draft holds it. */
  unitSupport: Accessor<UnitSupport>;
  /** Hands back the whole new support. */
  onChange: (unitSupport: UnitSupport) => void;
  /** The unit cards to choose from; `undefined` while they load. */
  unitCatalog: Accessor<UnitType[] | undefined>;
  /** The unit catalog is still loading. */
  isUnitCatalogLoading: Accessor<boolean>;
}): JSX.Element => (
  <div class="flex flex-col gap-4">
    <div class="grid items-start gap-4 @split:grid-cols-[minmax(0,1fr)_auto]">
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
      {/* Places the card adds to the check (§10.4.2); one to four. */}
      <NumberField
        id="unit-support-count"
        label="Count"
        min={1}
        max={4}
        value={props.unitSupport().count}
        onChange={(count) => {
          props.onChange({ ...props.unitSupport(), count });
        }}
      />
    </div>

    <UnitSupportVariantFields
      unitSupport={props.unitSupport}
      onChange={props.onChange}
      unitCatalog={props.unitCatalog}
      isUnitCatalogLoading={props.isUnitCatalogLoading}
    />
  </div>
);
