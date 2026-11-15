import type { UnitType } from '@classicalmoser/prevail-rules/domain';
import type { Accessor, JSX } from 'solid-js';
import { FormSection } from '@interface/fieldset';
// TODO(composition): imported by path, not through `components/index.ts`; see the note in `restrictions-editor`.
import { NumberField } from '@interface/number-field';

/** What the unit costs an army and how it routs, as a stat sheet like the stats. */
export const UnitCardArmySection = (props: {
  /** The unit card draft. */
  unit: Accessor<UnitType>;
  /**
   * Hands back the whole new unit; the editor hook replaces the draft with it.
   */
  onChange: (unit: UnitType) => void;
}): JSX.Element => {
  // One field changes; the rest of the unit is copied as it was.
  const update = (patch: Partial<UnitType>): void => {
    props.onChange({ ...props.unit(), ...patch });
  };

  return (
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
          update({ cost });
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
          update({ limit });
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
          update({ morale });
        }}
      />
    </FormSection>
  );
};
