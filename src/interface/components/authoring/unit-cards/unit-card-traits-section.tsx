import { traitChoices } from '@application';
import type { Trait, UnitType } from '@classicalmoser/prevail-rules/domain';
import { For } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';
import { Checkbox } from '@interface/checkbox';
import { FormSection } from '@interface/fieldset';

/** The unit's traits, one checkbox to a line, so the column reads as a list. */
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
    <FormSection
      title="Traits"
      id="unit-traits"
      description="Capabilities and formation type."
      class="flex flex-col gap-2.5"
    >
      <For each={traitChoices}>
        {(choice) => (
          <Checkbox
            checked={props.unit().traits.includes(choice.value)}
            onChange={(checked) => {
              toggleTrait(choice.value, checked);
            }}
            label={choice.label}
          />
        )}
      </For>
    </FormSection>
  );
};
