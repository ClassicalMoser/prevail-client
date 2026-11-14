import type { UnitType } from '@classicalmoser/prevail-rules/domain';
import type { Accessor, JSX } from 'solid-js';
import { FormSection } from '@interface/fieldset';
import { NumberField } from '@interface/number-field';

/** What the unit costs an army and how it routs, as a stat sheet like the stats. */
export const UnitCardArmySection = (props: {
  unit: Accessor<UnitType>;
  onChange: (unit: UnitType) => void;
}): JSX.Element => {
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
