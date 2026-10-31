import { traits } from '@classicalmoser/prevail-rules/domain';
import type { Trait, UnitType } from '@classicalmoser/prevail-rules/domain';
import { For } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@interface/card';
import { Checkbox } from '@interface/checkbox';

export const UnitCardTraitsSection = (props: {
  unit: Accessor<UnitType>;
  onChange: (unit: UnitType) => void;
}): JSX.Element => {
  const toggleTrait = (trait: Trait, checked: boolean): void => {
    const currentTraits = props.unit().traits;
    const nextTraits = checked
      ? [...currentTraits, trait]
      : currentTraits.filter((currentTrait) => currentTrait !== trait);

    props.onChange({ ...props.unit(), traits: nextTraits });
  };

  return (
    <Card class="texture-leather-30 bg-leather">
      <CardHeader>
        <CardTitle>Traits</CardTitle>
        <CardDescription>Unit capabilities and formation type.</CardDescription>
      </CardHeader>
      <CardContent>
        <div class="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          <For each={[...traits]}>
            {(trait) => (
              <label class="flex items-center gap-2 text-sm">
                <Checkbox
                  checked={props.unit().traits.includes(trait)}
                  onChange={(checked) => {
                    toggleTrait(trait, checked);
                  }}
                />
                <span class="capitalize">{trait}</span>
              </label>
            )}
          </For>
        </div>
      </CardContent>
    </Card>
  );
};
