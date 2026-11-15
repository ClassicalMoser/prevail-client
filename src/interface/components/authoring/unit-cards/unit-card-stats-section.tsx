import { unitStatChoices } from '@application';
import type { UnitStats, UnitType } from '@classicalmoser/prevail-rules/domain';
import { For } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';
// TODO(composition): imported by path, not through `components/index.ts`; see the note in `restrictions-editor`.
import { FormSection } from '@interface/fieldset';
import { NumberField } from '@interface/number-field';

/** The unit's stats as a stat sheet: one line each, the name left, the number right. */
export const UnitCardStatsSection = (props: {
  /** The unit card draft. */
  unit: Accessor<UnitType>;
  /** Hands back the whole new unit. */
  onChange: (unit: UnitType) => void;
}): JSX.Element => {
  // One stat changes; the other stats and the rest of the unit are copied as
  // they were.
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
