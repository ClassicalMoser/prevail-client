import type {
  CommandCard,
  UnitType,
} from '@classicalmoser/prevail-rules/domain';
import type { Accessor, JSX } from 'solid-js';
import { FormSection } from '@interface/fieldset';
import { UnitSupportEditor } from './unit-support-editor';

export const CommandCardUnitSupportSection = (props: {
  card: Accessor<CommandCard>;
  onChange: (card: CommandCard) => void;
  unitCatalog: Accessor<UnitType[] | undefined>;
  isUnitCatalogLoading: Accessor<boolean>;
}): JSX.Element => (
  <FormSection
    title="Unit support"
    id="command-card-unit-support"
    description="Units this card can support."
  >
    <UnitSupportEditor
      unitSupport={() => props.card().unitSupport}
      onChange={(unitSupport) => {
        props.onChange({ ...props.card(), unitSupport });
      }}
      unitCatalog={props.unitCatalog}
      isUnitCatalogLoading={props.isUnitCatalogLoading}
    />
  </FormSection>
);
