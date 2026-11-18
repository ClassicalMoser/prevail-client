import type { UnitType } from '@classicalmoser/prevail-rules/domain';
import type { Accessor, JSX } from 'solid-js';
import { FormSection } from '@interface/fieldset';
// TODO(composition): imported by path, not through `components/index.ts`; see the note in `restrictions-editor`.
import { NumberField } from '@interface/number-field';

/** What the unit costs an army and how it routs, as a stat sheet like the stats. */
// Each field hands back the whole unit: that one field changed, the rest
// copied as it was.
export const UnitCardArmySection = (props: {
  /** The unit card draft. */
  unit: Accessor<UnitType>;
  /**
   * Hands back the whole new unit; the editor hook replaces the draft with it.
   */
  onChange: (unit: UnitType) => void;
}): JSX.Element => (
  <FormSection
    title="Army"
    id="unit-army"
    description="Recruitment and rout behavior."
    class="flex flex-col gap-1.5"
  >
    <NumberField
      inline
      id="unit-cost"
      label="Cost"
      min={5}
      max={100}
      value={props.unit().cost}
      onChange={(cost) => {
        props.onChange({ ...props.unit(), cost });
      }}
    />
    <NumberField
      inline
      id="unit-limit"
      label="Army limit"
      min={1}
      max={20}
      value={props.unit().limit}
      onChange={(limit) => {
        props.onChange({ ...props.unit(), limit });
      }}
    />
    {/* Morale is the cards the owner discards when the unit routs */}
    {/* (§9.3.2). */}
    <NumberField
      inline
      id="unit-morale"
      label="Morale"
      min={0}
      max={5}
      value={props.unit().morale}
      onChange={(morale) => {
        props.onChange({ ...props.unit(), morale });
      }}
    />
  </FormSection>
);
