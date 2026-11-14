import { maxCardModifiers, statModifierChoices } from '@application';
import type {
  CommandCard,
  StatModifier,
} from '@classicalmoser/prevail-rules/domain';
import { For } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';
import { Checkbox } from '@interface/checkbox';
import { FormSection } from '@interface/fieldset';

/**
 * The stats a card boosts on commit, one checkbox to a line. A card boosts
 * at most two, so with two chosen the rest are disabled, and the description
 * says why.
 */
export const CommandCardDiscardModifiersSection = (props: {
  card: Accessor<CommandCard>;
  onChange: (card: CommandCard) => void;
}): JSX.Element => {
  const toggleModifier = (stat: StatModifier, checked: boolean): void => {
    const current = props.card().modifiers;

    if (checked) {
      if (current.length >= maxCardModifiers || current.includes(stat)) {
        return;
      }

      props.onChange({ ...props.card(), modifiers: [...current, stat] });
      return;
    }

    props.onChange({
      ...props.card(),
      modifiers: current.filter((currentStat) => currentStat !== stat),
    });
  };

  return (
    <FormSection
      title="Commit modifiers"
      id="command-card-commit-modifiers"
      description="Up to two stats this card boosts by one on commit."
      class="flex flex-col gap-2.5"
    >
      <For each={statModifierChoices}>
        {(choice) => (
          <Checkbox
            checked={props.card().modifiers.includes(choice.value)}
            disabled={
              props.card().modifiers.length >= maxCardModifiers &&
              !props.card().modifiers.includes(choice.value)
            }
            onChange={(checked) => {
              toggleModifier(choice.value, checked);
            }}
            label={choice.label}
          />
        )}
      </For>
    </FormSection>
  );
};
