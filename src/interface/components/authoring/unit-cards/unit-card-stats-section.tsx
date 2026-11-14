import { unitStatChoices } from '@application';
import type { UnitStats, UnitType } from '@classicalmoser/prevail-rules/domain';
import { For } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';
import { FormSection } from '@interface/fieldset';
import { NumberField } from '@interface/number-field';

/** The unit's stats as a stat sheet: one line each, the name left, the number right. */
export const UnitCardStatsSection = (props: {
  unit: Accessor<UnitType>;
  onChange: (unit: UnitType) => void;
}): JSX.Element => {
  const updateStat = (statName: keyof UnitStats, value: number): void => {
    props.onChange({
      ...props.unit(),
      stats: {
        ...props.unit().stats,
        [statName]: value,
      },
    });
  };

  return (
    <FormSection
      title="Stats"
      id="unit-stats"
      description="Combat and movement values."
      class="flex flex-col gap-1.5"
    >
      <For each={unitStatChoices}>
        {(choice) => (
          <NumberField
            inline
            id={`unit-stat-${choice.value}`}
            label={choice.label}
            value={props.unit().stats[choice.value]}
            onChange={(value) => {
              updateStat(choice.value, value);
            }}
          />
        )}
      </For>
    </FormSection>
  );
};
