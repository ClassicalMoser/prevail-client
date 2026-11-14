import { statModifierChoices } from '@application';
import type {
  CommandCard,
  StatModifier,
} from '@classicalmoser/prevail-rules/domain';
import { For } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';
import {
  Card as UiCard,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@interface/card';
import { Checkbox } from '@interface/checkbox';

export const CommandCardDiscardModifiersSection = (props: {
  card: Accessor<CommandCard>;
  onChange: (card: CommandCard) => void;
}): JSX.Element => {
  const toggleModifier = (stat: StatModifier, checked: boolean): void => {
    const current = props.card().modifiers;

    if (checked) {
      if (current.length >= 2 || current.includes(stat)) {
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
    <UiCard surface="leather">
      <CardHeader>
        <CardTitle>Commit modifiers</CardTitle>
        <CardDescription>
          The stat or stats this card boosts by one on commit.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div class="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {/* TODO(wrong): a group of checkboxes with no fieldset or legend (UI.md Elements); its name is a CardTitle. The cap of two is enforced by disabling the rest and never stated. Settle with a fieldset whose legend is the title, and "Up to two" in the description. */}
          <For each={statModifierChoices}>
            {(choice) => (
              <label class="flex items-center gap-2 text-sm">
                <Checkbox
                  checked={props.card().modifiers.includes(choice.value)}
                  disabled={
                    props.card().modifiers.length >= 2 &&
                    !props.card().modifiers.includes(choice.value)
                  }
                  onChange={(checked) => {
                    toggleModifier(choice.value, checked);
                  }}
                />
                <span>{choice.label}</span>
              </label>
            )}
          </For>
        </div>
      </CardContent>
    </UiCard>
  );
};
