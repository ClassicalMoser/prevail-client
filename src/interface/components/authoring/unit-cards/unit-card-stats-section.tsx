import { unitStatChoices } from '@application';
import type { UnitStats, UnitType } from '@classicalmoser/prevail-rules/domain';
import { For } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@interface/card';
import { FormField } from '@interface/form-field';
import { Input } from '@interface/input';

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
    <Card class="texture-leather-30 bg-leather">
      <CardHeader>
        <CardTitle>Stats</CardTitle>
        <CardDescription>Combat and movement values.</CardDescription>
      </CardHeader>
      <CardContent class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <For each={unitStatChoices}>
          {(choice) => (
            <FormField label={choice.label} for={`unit-stat-${choice.value}`}>
              <Input
                id={`unit-stat-${choice.value}`}
                type="number"
                value={props.unit().stats[choice.value]}
                onInput={(event) => {
                  updateStat(choice.value, Number(event.currentTarget.value));
                }}
              />
            </FormField>
          )}
        </For>
      </CardContent>
    </Card>
  );
};
