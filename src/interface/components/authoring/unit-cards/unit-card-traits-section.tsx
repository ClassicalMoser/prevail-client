import { traitChoices } from '@application';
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
    <Card surface="leather">
      <CardHeader>
        <CardTitle>Traits</CardTitle>
        <CardDescription>Unit capabilities and formation type.</CardDescription>
      </CardHeader>
      <CardContent>
        <div class="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {/* TODO(wrong): a group of checkboxes with no fieldset or legend (UI.md Elements); its name is a CardTitle. Settle with a fieldset whose legend is the title. */}
          <For each={traitChoices}>
            {(choice) => (
              <label class="flex items-center gap-2 text-sm">
                <Checkbox
                  checked={props.unit().traits.includes(choice.value)}
                  onChange={(checked) => {
                    toggleTrait(choice.value, checked);
                  }}
                />
                <span>{choice.label}</span>
              </label>
            )}
          </For>
        </div>
      </CardContent>
    </Card>
  );
};
