import type {
  CommandCard,
  UnitType,
} from '@classicalmoser/prevail-rules/domain';
import type { Accessor, JSX } from 'solid-js';
// TODO(composition): imported by path, not through `components/index.ts`; see the note in `restrictions-editor`.
import { FormSection } from '@interface/fieldset';
import { UnitSupportEditor } from './unit-support-editor';

/**
 * Which units the card can steady at the support check (§10.4.2), and how many.
 * Mounted by `CommandCardForm`.
 */
export const CommandCardUnitSupportSection = (props: {
  /** The command card draft. */
  card: Accessor<CommandCard>;
  /**
   * Hands back the whole new card; the editor hook replaces the draft with it.
   */
  onChange: (card: CommandCard) => void;
  /** The unit cards to choose from; `undefined` while they load. */
  unitCatalog: Accessor<UnitType[] | undefined>;
  /** The unit catalog is still loading. */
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
